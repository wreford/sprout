// The walkthrough and the ready-made models, every one a Sprout program. A part is a cell whose fields are its
// features, in order; an assembly is a cell of components and mates. Sizes are in millimetres; Y points up.

// ===================================================================== the walkthrough: a hinged bracket, step by step
// Each step is the whole program so far. The page types in what changed, explains it, and rebuilds the model.
function bracketAt(stage) {
  const at = n => stage >= n, L = [];
  L.push("-- A hinged bracket, built entirely from code.", "-- Every number drives the model: click one for a slider, or drag it sideways.");
  L.push("length : 120      -- plate length, along X", "width : 80        -- plate width, along Z", "thick : 10        -- plate thickness");
  if (at(5)) L.push("inset : 14        -- hole distance from the edges");
  if (at(7)) L.push("pin-y : 34        -- height of the pin", "gap : 22          -- space between the two lugs");
  if (at(9)) L.push("pin-d : 8");
  if (at(10)) L.push("arm-length : 70   -- pin to tip");
  if (at(2)) L.push("", "-- the plate's outline: a shape, waiting for a feature to use it", "outline : rect [length, width]");
  L.push("", "base : part \"Base Plate\"", "  colour : #b7c2cf");
  if (at(3)) L.push("  plate : extrude [outline, thick]");
  if (at(4)) L.push("  corners : fillet [\"|Y\", 10]");
  if (at(5)) L.push("  mount : hole [[inset - (length / 2), width / 2 - inset], 8, on : top + thick]");
  if (at(6)) L.push("  mounts : pattern [mount, x, 2, length - (2 * inset), direction-2 : z, count-2 : 2, spacing-2 : width - (2 * inset)]");
  if (at(7)) L.push("  lug : extrude [rect [24, pin-y - thick + 1, at : [0, pin-y + thick - 1 / 2]] + (circle [12, at : [0, pin-y]]), 10, on : side + (gap / 2)]");
  if (at(8)) L.push("  lugs : mirror [lug, across : side]");
  if (at(9)) L.push("  bore : cut [circle [pin-d / 2, at : [0, pin-y]], on : side]", "  pin : connector [[0, pin-y, 0], x]");
  if (at(10)) L.push("", "arm : part \"Arm\"", "  colour : #d6a25a",
    "  body : extrude [slot [arm-length, 20, at : [0, arm-length / 2], turn : 90], gap - 2, on : side, mid : true]",
    "  bore : cut [circle (pin-d / 2), on : side]",
    "  lighten : cut [slot [arm-length - 34, 7, at : [0, arm-length / 2 + 6], turn : 90], on : side]",
    "  edges : chamfer [\"|Y\", 1.5]",
    "  pin : connector [[0, 0, 0], x]");
  if (at(11)) L.push("", "bracket : assembly \"Hinge Assembly\"", "  b : add base", "  a : add arm", "  grounded : fixed b");
  if (at(13)) L.push("  swing : hinge [b pin, a pin, angle : 30, min : -75, max : 75]");
  else if (at(12)) L.push("  swing : hinge [b pin, a pin, angle : 30]");
  return L.join("\n") + "\n";
}

export const WALKTHROUGH = [
  { title: "Start with numbers", code: bracketAt(1), view: "iso",
    text: "A parametric model is a program, here in Sprout. These first lines name the sizes everything else is built from: length, width and thickness. Change a number later and the whole model follows. <b>part</b> starts a new part, like a new part file; the indented lines under it will be its features." },
  { title: "Sketch a rectangle", code: bracketAt(2), select: "Sketch1", view: "top",
    text: "A shape is a value: <b>rect [length, width]</b> is a rectangle, centred on the origin. Until a feature uses it, it shows as a sketch on the <b>top</b> plane. Its two dimensions are drawn in the viewport, and it is <b>fully defined</b> because nothing is left to guess." },
  { title: "Extrude it", code: bracketAt(3), select: "Boss-Extrude1", view: "iso",
    text: "<b>plate : extrude [outline, thick]</b> pulls the outline up into a solid, <b>thick</b> high. Each field of the part is one feature, built in order, and its name is what the tree shows. Click <b>thick</b> or <b>length</b> at the top for a slider, or drag it sideways: the plate regenerates as you go." },
  { title: "Fillet the corners", code: bracketAt(4), select: "Fillet1",
    text: "Fillets round edges. Edges are picked with a selector: <b>\"|Y\"</b> means every edge parallel to Y, here the four upright corners. Others: <b>\">Y\"</b> for the topmost edges, <b>\"&lt;X\"</b>, <b>\"all\"</b>, joined with <b>and</b>." },
  { title: "Drill a hole", code: bracketAt(5), select: "Hole1", view: "top",
    text: "<b>hole</b> drills square to a plane: <b>on : top + thick</b> is the top plane moved up by <b>thick</b>, the plate's top face. The point is in the plane's own coordinates, so the hole stays <b>inset</b> from the corner whatever size the plate is." },
  { title: "Pattern the hole", code: bracketAt(6), select: "LPattern1", view: "iso",
    text: "<b>pattern</b> copies a feature along a direction, and with <b>direction-2</b> into a grid. It names the feature to copy, <b>mount</b>, by its field. The spacings come from <b>length</b>, <b>width</b> and <b>inset</b>, so the four holes always sit in the corners." },
  { title: "Add a lug", code: bracketAt(7), select: "Boss-Extrude2",
    text: "The hinge needs something to hold its pin. Shapes add up with <b>+</b>: a rectangle plus a circle is one outline, a lug with a round top. It sits on the <b>side</b> plane (SolidWorks' Right) moved over by half the gap. Sprout reads strictly left to right, so the circle goes in brackets." },
  { title: "Mirror it", code: bracketAt(8), select: "Mirror1",
    text: "<b>mirror [lug, across : side]</b> makes the second lug as a mirror image. It stays linked: change the gap or the lug and both sides follow." },
  { title: "Bore the pin hole", code: bracketAt(9), select: "Cut-Extrude1", view: "right",
    text: "<b>cut</b> takes a shape's region away, through all unless given a depth. The <b>connector</b> marks the pin's axis on the part, a point and a direction, so the assembly can join to it later as <b>b pin</b>." },
  { title: "Model the arm", code: bracketAt(10), select: "Arm", view: "iso",
    text: "A second part, the arm, made the same way: a <b>slot</b> extruded both ways from its plane (<b>mid : true</b>), a bore for the pin, a lightening window, and chamfers on its long edges. It has its own <b>pin</b> connector. Until there is an assembly, parts are laid out side by side." },
  { title: "Start the assembly", code: bracketAt(11), select: "Fixed1",
    text: "An <b>assembly</b> is a cell of components and mates. <b>add</b> brings each part in as a component, and <b>fixed b</b> grounds the base plate so it can't move. The arm floats for now: the tree marks it <b>(-)</b>, under defined." },
  { title: "Join them with a hinge", code: bracketAt(12), select: "Hinge1",
    text: "<b>hinge [b pin, a pin, angle : 30]</b> is a revolute joint: it lines the arm's pin axis up with the base's and leaves one freedom, the angle. Drag the angle's slider in the tree's Mates folder, or click the <b>30</b> in the code for a slider." },
  { title: "Animate the hinge", code: bracketAt(13), select: "Hinge1", animate: "Hinge1",
    text: "<b>min</b> and <b>max</b> stop the joint before the arm hits the plate. <b>Animate</b> sweeps the hinge between them, like a motion study; the arm moves, the parts don't rebuild. That's the whole bracket: change any number above and the parts, holes, joint and motion all follow." },
];

// ===================================================================== ready-made models
const BRACKET = `-- An L-bracket from a constrained sketch: points, lines and an arc,
-- held by dimensions and relations until the sketch is fully defined.
leg : 60       -- the upright leg
foot : 80      -- the foot
thick : 8      -- wall thickness
bend : 14      -- outside bend radius
width : 40     -- extrusion width

outline : profile
  o : point [0, 0, fixed : true]          -- outside corner, at the origin
  toe : point [foot, 0]                   -- the foot's toe, outside
  toe-in : point [foot, thick]            -- the foot's toe, inside
  bend-start : point [thick + 8, thick]   -- where the inside bend starts
  centre : point [thick + 8, thick + 8]   -- the bend's centre
  bend-end : point [thick, thick + 8]     -- where the inside bend ends
  leg-in : point [thick, leg]             -- the leg's top, inside
  leg-top : point [0, leg]                -- the leg's top, outside
  bottom : line [o, toe]
  toe-edge : line [toe, toe-in]
  foot-top : line [toe-in, bend-start]
  inside : line [bend-end, leg-in]
  cap : line [leg-in, leg-top]
  back : line [leg-top, o]
  curve : arc [centre, bend-end, bend-start]
  level : [horizontal bottom, vertical toe-edge, horizontal foot-top, vertical inside, horizontal cap, vertical back]
  sizes : [length [bottom, foot], length [back, leg], length [toe-edge, thick], length [cap, thick], radius [curve, bend - thick]]
  bend-square : [vertical [centre, bend-start], horizontal [centre, bend-end]]

bracket : part "L-Bracket"
  colour : #9fb4c8
  body : extrude [outline, width, on : front, mid : true]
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

r : diameter / 2
g : r - groove
-- half the cross-section, on the front plane, to turn about the Y axis
half-section : poly [[bore / 2, 0], [r, 0], [r, 4], [g, 9], [g, wide - 9], [r, wide - 4], [r, wide], [bore / 2, wide]]
web : circle (g - 4) - (circle (hub / 2 + 3))

pulley : part "Pulley"
  colour : #a9b8c9
  body : revolve [half-section]
  front-web : cut [web, 7, on : top + wide]
  back-web : cut [web, 7, reverse : true]
  lightening : hole [[g + (hub / 2) / 2 - 1, 0], 9, on : top + wide]
  ring : circular [lightening, y, 6]
  key : cut [rect [4, 8, at : [0, bore / 2]]]
`;

const PISTON = `-- A piston in a cylinder, with all four kinds of joint: fixed,
-- coincident (fastened), slider and concentric.
bore : 30          -- cylinder bore
wall : 5
stroke : 60
barrel-length : stroke + 40
ear-x : bore / 2 + wall + 8

cylinder : part "Cylinder"
  colour : #b3bfcc
  tube : extrude [circle (bore / 2 + wall), barrel-length, on : front]
  hollow : cut [circle (bore / 2), barrel-length - 6, on : front + barrel-length]
  ears : extrude [rect [bore + (2 * wall) + 28, 12], 6, on : front]
  ear-holes : hole [[[ear-x, 0], [0 - ear-x, 0]], 5, on : front + 6]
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
  plate : extrude [circle (bore / 2 + wall) - (circle 5.5), 6, on : front]
  edge : chamfer [">Z", 1]
  seat : connector [[0, 0, 0], z]

knob : part "Knob"
  colour : #c96f5b
  body : extrude [polygon [6, 11], 12, on : front]
  round : fillet ["|Z", 2]
  socket : connector [[0, 0, 0], z]

pump : assembly "Piston Assembly"
  c : add cylinder
  p : add piston
  gl : add gland
  k : add knob
  grounded : fixed c
  travel : slider [c axis, p face, at : 20, min : 0, max : stroke]
  capped : coincident [c mouth, gl seat]
  on-the-rod : concentric [p face, k socket, offset : stroke + 46]
`;

const BLANK = `-- A new part. Shapes, then extrude, cut, revolve, fillet …
size : 40

block : part "Block"
  body : extrude [rect [size, size], size / 2]
  edges : fillet [">Y", 4]
`;

const TYSBYKE = `-- Tysbyke: an electric trail bike, an assembly of 11 parts (12 with both tires).
-- The bike stands in the front plane: X runs forward, Y up, Z across.
-- The bottom bracket is the origin; every point below is worked out
-- from the numbers in this first block, so drag one and the bike follows.
wheel-r : 350          -- wheel radius, tire included (27.5 × 2.6)
tire : 33              -- tire section radius
chainstay : 455        -- bottom bracket to rear axle
drop : 60              -- the axles sit this far above the bottom bracket
reach : 470            -- bottom bracket to the head tube, forward
head-angle : 66        -- head tube angle, degrees from level
seat-angle : 75        -- seat tube angle
fork-length : 540      -- axle to crown, along the steering axis
fork-offset : 44
seat-tube : 470
chainline : 50         -- how far right of centre the chain runs
hub-width : 96         -- the hubs sit between the dropouts
stay-z : 66            -- the rear stays sit this far either side of centre
leg-z : 70             -- and the fork legs this far

-- ---- points are [x, y]; directions are [x, y] a unit long
dir : [a | [radians a cos, radians a sin]]
along : [p d k | [p @ 1 + (d @ 1 * k), p @ 2 + (d @ 2 * k)]]
middle : [p q | [p @ 1 + (q @ 1) / 2, p @ 2 + (q @ 2) / 2]]
len : [p q |
  dx : q @ 1 - (p @ 1)
  dy : q @ 2 - (p @ 2)
  dx * dx + (dy * dy) sqrt
]
ang : [p q | degrees (q @ 2 - (p @ 2) atan2 (q @ 1 - (p @ 1)))]
flat : [p | [p @ 1, p @ 2, 0]]

head : dir (180 - head-angle)               -- up the steering axis
ahead : [head @ 2, 0 - (head @ 1)]          -- square to it, forward
seat-dir : dir (180 - seat-angle)           -- up the seat tube
bb : [0, 0]
rear-axle : [0 - (chainstay * chainstay - (drop * drop) sqrt), drop]
head-low : [reach, drop + (fork-length * (head @ 2)) - (fork-offset * (ahead @ 2))]
head-top : along [head-low, head, 135]
front-axle : along [along [head-low, head, 0 - fork-length], ahead, fork-offset]
seat-top : along [bb, seat-dir, seat-tube]
cluster : along [bb, seat-dir, seat-tube - 70]
down : [head-low @ 1 / (len [bb, head-low]), head-low @ 2 / (len [bb, head-low])]
under : [down @ 2, 0 - (down @ 1)]          -- square to the down tube, below it

-- a round-ended tube from p to q, d wide and t thick, centred on the front plane moved z across
tube : [p q d t z : 0 | extrude [slot [len [p, q], d, at : middle [p, q], turn : ang [p, q]], t, on : front + z, mid : true]]

-- a plane square to the steering axis, for the bore the fork's steerer turns in
steer-plane : plane-through [flat head-low, flat head, flat ahead]

-- ===== the frame
frame : part "Frame"
  colour : #ff5a24
  down-tube : tube [bb, head-low, 78, 62]
  head-tube : tube [along [head-low, head, -12], along [head-top, head, 8], 56, 56]
  top-tube : tube [cluster, along [head-top, head, -22], 40, 46]
  seat-tube-f : tube [bb, seat-top, 38, 40]
  yoke : extrude [circle [19, at : cluster], 2 * stay-z + 14, on : front, mid : true]
  chain-stay : tube [along [bb, dir (ang [bb, rear-axle]), 70], rear-axle, 24, 14, stay-z]
  seat-stay : tube [cluster, rear-axle, 18, 14, stay-z]
  dropout : extrude [circle [26, at : rear-axle], 16, on : front + stay-z, mid : true]
  stays : mirror [[chain-stay, seat-stay, dropout], across : front]
  axle-hole : cut [circle [6, at : rear-axle], on : front]
  head-bore : cut [circle 17, on : steer-plane]
  bb-joint : connector [[0, 0, 0], z]
  rear : connector [flat rear-axle, z]
  head-joint : connector [flat head-low, flat head]
  seat : connector [flat seat-top, flat seat-dir]
  battery-dock : connector [flat (middle [bb, head-low]), flat under]

-- ===== the motor: a mid-drive at the bottom bracket
motor : part "Motor"
  colour : #2c3038
  housing : extrude [circle 78 + (slot [150, 96, at : along [bb, down, 60], turn : ang [bb, head-low]]), 132, on : front, mid : true]
  vents : cut [slot [70, 8, at : [-10, 30]] + (slot [70, 8, at : [-10, 0]]) + (slot [70, 8, at : [-10, -30]]), 4, on : front + 66]
  bb-joint : connector [[0, 0, 0], z]

-- ===== the battery slides out of the bottom of the down tube
battery : part "Battery"
  colour : #3a414c
  pack : extrude [slot [430, 54, at : along [middle [bb, head-low], under, 22], turn : ang [bb, head-low]], 68, on : front, mid : true]
  strip : extrude [slot [120, 8, at : along [along [middle [bb, head-low], under, 22], down, 120], turn : ang [bb, head-low]], 1.5, on : front + 34]
  dock : connector [flat (middle [bb, head-low]), flat under]

-- ===== the fork
-- the crown hangs clear below the frame, whose head tube and down tube reach
-- about 40 down the steering axis; the steerer turns in a bore through them,
-- and nothing on the crown reaches back far enough to hit the down tube at full lock
crown-drop : 88                             -- head tube bottom to the crown's centre
crown-at : along [head-low, head, 0 - crown-drop]
leg-top : along [front-axle, head, fork-length - crown-drop]
fork : part "Fork"
  colour : #1f232a
  steerer : extrude [circle 16, crown-drop + 175, on : steer-plane - crown-drop]   -- round, to turn in the bore
  crown : extrude [slot [len [crown-at, leg-top], 40, at : middle [crown-at, leg-top], turn : ang [crown-at, leg-top]], 2 * leg-z + 40, on : front, mid : true]
  stanchion : tube [leg-top, along [front-axle, head, 300], 34, 34, leg-z]
  lower : tube [along [front-axle, head, wheel-r + 60], front-axle, 44, 44, leg-z]   -- up past the tire
  legs : mirror [[stanchion, lower], across : front]
  arch : extrude [slot [30, 30, at : along [front-axle, head, wheel-r + 55], turn : ang [bb, head]], 2 * leg-z, on : front, mid : true]   -- bridges over the tire
  steer : connector [flat head-low, flat head]
  crown-top : connector [flat (along [head-top, head, 40]), flat head]
  axle : connector [flat front-axle, z]

-- ===== the cockpit: stem, riser bar, grips, levers, display and light
clamp : along [head-top, head, 40]
bar-at : along [along [clamp, ahead, 55], head, 30]
cockpit : part "Cockpit"
  colour : #15181d
  stem : tube [along [clamp, head, -20], bar-at, 38, 40]
  bar : extrude [circle [16, at : bar-at], 760, on : front, mid : true]
  grip : extrude [circle [19, at : bar-at], 130, on : front + 250]
  lever : tube [along [bar-at, [1, 0], 8], along [along [bar-at, [1, 0], 80], [0, -1], 30], 12, 10, 240]
  pair : mirror [[grip, lever], across : front]
  display : extrude [rect [70, 12, at : along [bar-at, head, 28]], 46, on : front, mid : true]
  light : extrude [circle [22, at : [0, bar-at @ 2 - 52]], 50, on : side + (bar-at @ 1 + 20)]
  light-arm : tube [bar-at, [bar-at @ 1 + 30, bar-at @ 2 - 52], 12, 12]
  clamp-joint : connector [flat clamp, flat head]

-- ===== the saddle on a dropper post: a pear shape seen from above that dips
-- in the middle, lofted through rounded cross-sections, on two rails
post-top : along [seat-top, seat-dir, 160]
sx : post-top @ 1 - 10                      -- the saddle's centre, along X
sy : post-top @ 2 + 6                       -- and the bottom of its shell
span : [from to step | range (to - from / step round + 1) collect [i | i - 1 * step + from]]
half-width : [s |
  s < -95 [76 * (1 - (s + 95 / 40 * (s + 95 / 40)) max 0 sqrt)] else [         -- the round tail
    s > 150 [18 * (1 - (s - 150 / 18 * (s - 150 / 18)) max 0 sqrt)] else [      -- the round nose
      58 * ((s + 95 / 245 * pi) cos + 1 / 2) + 18]]                             -- a smooth waist between them
]
crest : [s | (s < 10 [0.0008] else [0.0003]) * (s - 10 * (s - 10)) + sy + 24]   -- dips in the middle
underside : [s | crest s - (24 - (10 * (s + 135) / 303))]                       -- thinner toward the nose
-- one cross-section every 14 mm, tail to nose: a rounded lens as wide as the outline
-- and as deep as the top and underside, then a loft skins them into one smooth shell
lens : [s |
  w : half-width s max 5
  hi : crest s
  lo : underside s
  c : hi - lo * 0.35 + lo
  section [poly (span [0, 345, 15] collect [a |
    k : radians a sin
    lift : k sign * (k abs pow 0.7)
    [w * (radians a cos), lift * (k > 0 [hi - c] else [c - lo]) + c]
  ]), side + (sx + s)]
]
saddle : part "Saddle"
  colour : #111317
  shell : loft (span [-132, 166, 14] collect [s | lens s])
  rail : tube [[sx - 80, sy + 4], [sx + 70, sy + 4], 7, 7, 24]
  rails : mirror [rail, across : front]
  post : tube [along [seat-top, seat-dir, -120], post-top, 31, 31]
  post-clamp : extrude [rect [44, 14, at : [post-top @ 1, post-top @ 2 + 4]], 58, on : front, mid : true]
  post-joint : connector [flat seat-top, flat seat-dir]

-- ===== the cranks and chainring turn about the bottom bracket
teeth : 38
ring-r : 98
cog : 34
cranks : part "Cranks"
  colour : #c9ced6
  chainring : extrude [poly (range (teeth * 2) collect [i |
    a : i - 1 * pi / teeth
    r : i - 1 % 2 = 1 [ring-r - 7] else [ring-r + 2]
    [r * (a cos), r * (a sin)]
  ]) - (circle 76), 4, on : front + chainline, mid : true]
  spider : extrude [slot [170, 16, turn : 45] + (slot [170, 16, turn : 135]), 4, on : front + chainline, mid : true]
  spindle : extrude [circle 12, 180, on : front, mid : true]
  right-arm : tube [bb, [170, 0], 30, 14, 82]
  left-arm : tube [bb, [-170, 0], 30, 14, -82]
  right-pedal : extrude [rect [100, 20, at : [170, 0]], 90, on : front + 95]
  left-pedal : extrude [rect [100, 20, at : [-170, 0]], 90, on : front - 95, reverse : true]
  bb-joint : connector [[0, 0, 0], z]

-- ===== the chain: the top and bottom runs from the chainring to the cassette
chain : part "Chain"
  colour : #7d848f
  top-run : tube [[0, ring-r - 2], along [rear-axle, [0, 1], cog], 7, 7, chainline]
  low-run : tube [[0, 2 - ring-r], along [rear-axle, [0, -1], cog], 7, 7, chainline]
  bb-joint : connector [[0, 0, 0], z]

-- ===== the wheels: one cell makes both, the rear one with a cassette
rim-in : wheel-r - (2 * tire) - 22
rim-out : wheel-r - (2 * tire) + 6
disc : -44                                  -- the brake disc, inboard of the fork leg and stays
wheel : [name rear |
  part name
    colour : #9aa3ae
    rim : revolve [rect [rim-out - rim-in, 30, at : [rim-in + rim-out / 2, 0]], on : top]
    hub : revolve [rect [26, hub-width, at : [17, 0]], on : top]
    spoke : extrude [slot [rim-in - 6, 34, at : [0, rim-in + 16 / 2], turn : 90], 22, on : front, mid : true]
    cutout : cut [slot [rim-in - 150, 12, at : [0, rim-in + 40 / 2], turn : 90], on : front]
    spokes : circular [[spoke, cutout], z, 5]
    rotor : extrude [circle 90 - (circle 62), 2, on : front + disc, reverse : true]
    carrier : extrude [polygon [5, 66], 3, on : front + disc, reverse : true]
    vent : hole [[76, 0], 7, on : front + disc]
    vents : circular [vent, z, 12]
    cassette : rear [range 7 collect [i | extrude [polygon [i - 1 * 3 + 20, cog + 18 - (i - 1 * 3)], 2.2, on : front + (i - 1 * 3 + chainline - 14), mid : true]]] else [false]
    axle-hole : cut [circle 6, on : front]
    axle : connector [[0, 0, 0], z]
]
rear-wheel : wheel ["Rear Wheel", true]
front-wheel : wheel ["Front Wheel", false]

-- ===== the tire, used twice: knobs for grip, a centre row and two shoulder rows staggered half a step
knobs : 36
half : 180 / knobs
knob-at : [r a | [r * (radians a sin), r * (radians a cos)]]
tires : part "Tire"
  colour : #17191d
  carcass : revolve [circle [tire, at : [wheel-r - tire, 0]], on : top]
  tread : revolve-cut [circle [tire - 4, at : [wheel-r - tire, 0]], on : top]
  centre-knob : extrude [slot [10, 9, at : [0, wheel-r + 0.5]], 20, on : front, mid : true]
  right-knob : extrude [slot [10, 19, at : knob-at [wheel-r - 14, half], turn : 0 - half], 12, on : front + 24, mid : true]
  left-knob : extrude [slot [10, 19, at : knob-at [wheel-r - 14, 0 - half], turn : half], 12, on : front - 24, mid : true]
  tread-pattern : circular [[centre-knob, right-knob, left-knob], z, knobs]
  axle : connector [[0, 0, 0], z]

-- ===== put it together
bike : assembly "Tysbyke"
  f : add frame
  m : add motor
  b : add battery
  k : add fork
  c : add cockpit
  s : add saddle
  r : add cranks
  n : add chain
  rw : add rear-wheel
  fw : add front-wheel
  rt : add tires
  ft : add tires
  grounded : fixed f
  motor-mount : coincident [f bb-joint, m bb-joint]
  chain-mount : coincident [f bb-joint, n bb-joint]
  battery-out : slider [f battery-dock, b dock, at : 0, min : 0, max : 120]
  steering : hinge [f head-joint, k steer, angle : 0, min : -40, max : 40]
  bars : coincident [k crown-top, c clamp-joint]
  dropper : slider [f seat, s post-joint, at : 0, min : -100, max : 0]
  pedals : hinge [f bb-joint, r bb-joint, angle : 0, min : -180, max : 180]
  rear-spin : hinge [f rear, rw axle, angle : 0, min : -180, max : 180]
  front-spin : hinge [k axle, fw axle, angle : 0, min : -180, max : 180]
  rear-tire : coincident [rw axle, rt axle]
  front-tire : coincident [fw axle, ft axle]
`;

const HOUSE = `-- A modern house: a white ground floor with a charcoal upper box that
-- cantilevers over the pool, flat roofs, timber slats, a sliding glass
-- wall and a pivoting front door: 12 parts, 17 pieces in the assembly.
-- X runs along the house, Y up, Z out to the garden; sizes in mm.
length : 14000         -- ground floor, along X
depth : 8000           -- ground floor, front to back
storey : 3200          -- floor to floor
wall : 300
slab : 250
upper-from : 4000      -- where the upper box starts, along X
cantilever : 2600      -- how far the upper box reaches past the ground floor
upper-depth : 7600
eave : 600             -- roof overhang
pool-length : 10000
pool-width : 2700
pool-depth : 1200
plinth : 1500          -- the site stands on a plinth this deep, deep enough for the pool

-- a box from corner to corner, built as a rectangle on the top plane pulled up
box : [x0 x1 y0 y1 z0 z1 | extrude [rect [x1 - x0, z1 - z0, at : [x0 + x1 / 2, 0 - (z0 + z1 / 2)]], y1 - y0, on : top + y0]]
-- a hollow box: walls round a rectangle, open top and bottom
walls : [x0 x1 y0 y1 z0 z1 t |
  outside : rect [x1 - x0, z1 - z0, at : [x0 + x1 / 2, 0 - (z0 + z1 / 2)]]
  inside : rect [x1 - x0 - (2 * t), z1 - z0 - (2 * t), at : [x0 + x1 / 2, 0 - (z0 + z1 / 2)]]
  extrude [outside - inside, y1 - y0, on : top + y0]
]
-- openings through one wall: the front (largest Z), the back (Z = z0), or the end (largest X)
opening : [x0 x1 y0 y1 | rect [x1 - x0, y1 - y0, at : [x0 + x1 / 2, y0 + y1 / 2]]]
front-opening : [z x0 x1 y0 y1 | cut [opening [x0, x1, y0, y1], wall + 20, on : front + z]]
back-opening : [z x0 x1 y0 y1 | cut [opening [x0, x1, y0, y1], wall + 20, on : front + z, reverse : true]]
end-opening : [x z0 z1 y0 y1 | cut [rect [z1 - z0, y1 - y0, at : [0 - (z0 + z1 / 2), y0 + y1 / 2]], wall + 20, on : side + x]]

-- ---- where it all stands
upper-to : length + cantilever
upper-z0 : -300
upper-z1 : upper-z0 + upper-depth
terrace : storey + slab
roof-at : terrace + storey
pool-x0 : 8000
pool-z0 : depth + 800

-- ===== the site: a concrete plinth with the pool cut into it
site : part "Site"
  colour : #d3cec5
  plinth-block : box [-4000, 21000, 0 - plinth, 0, -5000, 12000]
  pool : cut [rect [pool-length, pool-width, at : [pool-x0 + (pool-length / 2), 0 - (pool-z0 + (pool-width / 2))]], pool-depth]
  origin : connector [[0, 0, 0], y]
  lounger-1 : connector [[2600, 0, 10300], y]
  lounger-2 : connector [[4000, 0, 10300], y]
  tree-1 : connector [[-2400, 0, 2500], y]
  tree-2 : connector [[19600, 0, -1800], y]
  tree-3 : connector [[-2200, 0, 9800], y]

water : part "Water"
  colour : #49b2dc
  fill : box [pool-x0, pool-x0 + pool-length, 0 - pool-depth, -140, pool-z0, pool-z0 + pool-width]
  origin : connector [[0, 0, 0], y]

-- ===== the ground floor: white walls, a sliding glass wall, a door, windows
ground : part "Ground Floor"
  colour : #f3f1ec
  shell : walls [0, length, 0, storey, 0, depth, wall]
  slider-gap : front-opening [depth, 1000, 9000, 0, 2700]
  doorway : front-opening [depth, 10800, 12000, 0, 2400]
  slit : front-opening [depth, 12700, 13400, 500, 2700]
  side-window : end-opening [length, 1500, 6500, 900, 2700]
  clerestory : back-opening [0, 2000, 12000, 1900, 2700]
  origin : connector [[0, 0, 0], y]
  track : connector [[1000, 0, depth - 40], x]
  door-hinge : connector [[10820, 0, depth - 120], y]

-- ===== the slabs: the ground floor's roof (a terrace up top) and the main roof
slabs : part "Slabs"
  colour : #fbfaf7
  terrace-slab : box [0 - eave, length + eave, storey, terrace, 0 - eave, depth + eave]
  roof : box [upper-from - eave, upper-to + eave, roof-at, roof-at + slab, upper-z0 - eave, upper-z1 + eave]
  origin : connector [[0, 0, 0], y]

-- ===== the upper box, cantilevering past the ground floor
upper : part "Upper Floor"
  colour : #2f3338
  shell : walls [upper-from, upper-to, terrace, roof-at, upper-z0, upper-z1, 250]
  ribbon : front-opening [upper-z1, 9500, upper-to - 500, terrace + 650, roof-at - 450]
  corner : end-opening [upper-to, upper-z0 + 300, upper-z1 - 300, terrace + 150, roof-at - 150]
  study : back-opening [upper-z0, upper-from + 1000, upper-from + 6000, terrace + 850, roof-at - 550]
  origin : connector [[0, 0, 0], y]

-- ===== timber slats screening the left of the upper front
cladding : part "Timber Slats"
  colour : #b07a4a
  slat : extrude [rect [60, storey - 200, at : [upper-from + 330, storey / 2 + terrace]], 70, on : front + upper-z1]
  slats : pattern [slat, x, 36, 140]
  origin : connector [[0, 0, 0], y]

-- ===== glass in every opening but the sliding panel and the door
glazing : part "Glazing"
  colour : #9cc8da
  panes : [
    box [5000, 9000, 0, 2700, depth - 110, depth - 90]          -- the fixed half of the sliding wall
    box [12700, 13400, 500, 2700, depth - 160, depth - 140]
    box [length - 160, length - 140, 900, 2700, 1500, 6500]
    box [2000, 12000, 1900, 2700, 140, 160]
    box [9500, upper-to - 500, terrace + 650, roof-at - 450, upper-z1 - 135, upper-z1 - 115]
    box [upper-to - 135, upper-to - 115, terrace + 150, roof-at - 150, upper-z0 + 300, upper-z1 - 300]
    box [upper-from + 1000, upper-from + 6000, terrace + 850, roof-at - 550, upper-z0 + 115, upper-z0 + 135]
  ]
  -- a glass balustrade round the roof terrace, left of the upper box
  balustrade : [
    box [40 - eave, upper-from - 20, terrace, terrace + 1000, depth + eave - 60, depth + eave - 40]
    box [40 - eave, 60 - eave, terrace, terrace + 1000, 40 - eave, depth + eave - 40]
  ]
  origin : connector [[0, 0, 0], y]

-- ===== the sliding panel runs on the front track, over the fixed half
sliding : part "Sliding Door"
  colour : #a9d2e2
  panel : box [1000, 5000, 0, 2700, depth - 60, depth - 40]
  handle-edge : box [1000, 1060, 0, 2700, depth - 70, depth - 30]   -- a slim handle edge
  track : connector [[1000, 0, depth - 40], x]

-- ===== the front door pivots inward on its hinge side
door : part "Front Door"
  colour : #7d4f33
  leaf : box [10820, 11980, 0, 2390, depth - 150, depth - 90]
  pull : box [11800, 11830, 900, 1700, depth - 90, depth - 40]     -- a long pull handle
  door-hinge : connector [[10820, 0, depth - 120], y]

-- ===== loungers by the pool
lounger : part "Lounger"
  colour : #e9e3d8
  bed : extrude [poly [[1000, 250], [-400, 250], [-980, 760], [-930, 820], [-380, 330], [1000, 330]], 700, on : side, mid : true]
  feet : [[-300, -900], [300, -900], [-300, 300], [300, 300]] collect [[fx, fz] | box [fx - 30, fx + 30, 0, 250, fz - 30, fz + 30]]
  base : connector [[0, 0, 0], y]

-- ===== trees: a trunk, and a rounded crown turned about the trunk's axis
trunk : part "Trunk"
  colour : #6b5440
  stem : extrude [circle 120, 2700]
  base : connector [[0, 0, 0], y]
-- half the crown's outline, from the trunk round to the top, to turn about the trunk
crown-points : range 19 collect [i |
  a : i - 1 * 10 - 90
  [1500 * (radians a cos), 1900 * (radians a sin) + 4300]
]
leaves : part "Crown"
  colour : #6f9a55
  ball : revolve [poly ([[0, 2400]] .. crown-points .. [[0, 6200]])]
  base : connector [[0, 0, 0], y]

-- ===== put it together
home : assembly "Modern House"
  s : add site
  grounded : fixed s
  w : add water
  g : add ground
  sl : add slabs
  u : add upper
  cl : add cladding
  gl : add glazing
  placed : [w, g, sl, u, cl, gl] collect [c | coincident [s origin, c origin]]
  sd : add sliding
  slide : slider [g track, sd track, at : 0, min : 0, max : 3900]
  d : add door
  swing : hinge [g door-hinge, d door-hinge, angle : 0, min : 0, max : 100]
  l1 : add lounger
  l2 : add lounger
  by-the-pool : [coincident [s lounger-1, l1 base], coincident [s lounger-2, l2 base]]
  trunks : [add trunk, add trunk, add trunk]
  crowns : [add leaves, add leaves, add leaves]
  spots : [s tree-1, s tree-2, s tree-3]
  planted : range 3 collect [i | [coincident [spots @ i, trunks @ i base], coincident [spots @ i, crowns @ i base]]]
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

-- a solid block between two corners
block : [west east low high north south | extrude [rect [east - west, south - north, at : [west + east / 2, 0 - (north + south / 2)]], high - low, on : top + low]]
-- four walls round a rectangle, open above and below
hollow : [west east low high north south thickness |
  outside : rect [east - west, south - north, at : [west + east / 2, 0 - (north + south / 2)]]
  inside : rect [east - west - (2 * thickness), south - north - (2 * thickness), at : [west + east / 2, 0 - (north + south / 2)]]
  extrude [outside - inside, high - low, on : top + low]
]
-- an opening through the south wall, and through the north wall
south-opening : [west east low high | cut [rect [east - west, high - low, at : [west + east / 2, low + high / 2]], wall-thickness + 20, on : front + home-depth]]
north-opening : [west east low high | cut [rect [east - west, high - low, at : [west + east / 2, low + high / 2]], wall-thickness + 20, on : front, reverse : true]]

-- ---- where the openings go: big windows towards the ends, front doors meeting at the middle wall
window-places : [900, length - 900 - window-width]
door-places : [home-width - 600 - door-width, home-width + 600]
small-window-places : [1200, 4600, length - 5500, length - 2100]

-- ===== the walls: thick, with most of the glass on the sunny side
walls : part "Walls"
  colour : #efe9df
  outside-walls : hollow [0, length, 0, ridge-height, 0, home-depth, wall-thickness]
  middle-wall : block [home-width - 150, home-width + 150, 0, ridge-height, wall-thickness, home-depth - wall-thickness]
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
  ground-floor : block [0, length, 0 - floor-thickness, 0, 0, home-depth]
  -- one upper floor each side of the middle wall
  upper-floors : [[wall-thickness, home-width - 150], [home-width + 150, length - wall-thickness]] collect [[west, east] | block [west, east, storey - floor-thickness, storey, wall-thickness, home-depth - wall-thickness]]
  origin : connector [[0, 0, 0], y]

-- ===== the roof: one slope to the south, reaching out as far as the summer sun needs
roof : part "Roof"
  colour : #3a3f45
  slab : extrude [poly [[0 - (home-depth + eave-reach), roof-line (home-depth + eave-reach)], [300, roof-line -300], [300, (roof-line -300) + roof-thickness], [0 - (home-depth + eave-reach), (roof-line (home-depth + eave-reach)) + roof-thickness]], length + 600, on : side + (length / 2), mid : true]
  origin : connector [[0, 0, 0], y]

-- ===== the balcony: the way in to the upper homes, and the shade for the lower ones
balcony-edge : home-depth + balcony-depth
step-count : storey / 180 round                 -- comfortable steps, about 180 high
step-rise : storey / step-count
step-run : 270
stair-run : step-count - 1 * step-run
balcony : part "Balcony"
  colour : #b07a4a
  deck : block [0, length, storey - 200, storey, home-depth, balcony-edge]
  -- three posts carry it, and run on up to hold the rail
  posts : [0, home-width - 60, length - 120] collect [west | block [west, west + 120, 0, storey + 1000, balcony-edge - 120, balcony-edge]]
  top-rail : block [0, length, storey + 950, storey + 1000, balcony-edge - 100, balcony-edge - 20]
  middle-rail : block [0, length, storey + 480, storey + 520, balcony-edge - 80, balcony-edge - 40]
  -- one outside stair at the east end serves both upper homes, so no floor inside is spent on stairs
  treads : range (step-count - 1) collect [step | block [length + (step - 1 * step-run), length + (step * step-run), storey - (step * step-rise) - 50, storey - (step * step-rise), home-depth + 150, balcony-edge]]
  stringers : [home-depth + 150, balcony-edge - 60] collect [north | extrude [poly [[length, storey - step-rise - 50], [length + stair-run, 0], [length + stair-run - 320, 0], [length, storey - step-rise - 300]], 60, on : front + north]]
  origin : connector [[0, 0, 0], y]

-- ===== glass in every window
glazing : part "Glazing"
  colour : #9cc8da
  ground-panes : window-places collect [west | block [west, west + window-width, window-sill, window-head, home-depth - 220, home-depth - 180]]
  upper-panes : window-places collect [west | block [west, west + window-width, storey + window-sill, storey + window-head, home-depth - 220, home-depth - 180]]
  ground-north-panes : small-window-places collect [west | block [west, west + 900, 1100, 2100, 180, 220]]
  upper-north-panes : small-window-places collect [west | block [west, west + 900, storey + 1100, storey + 2100, 180, 220]]
  origin : connector [[0, 0, 0], y]

-- ===== four front doors, each home its own colour; the same door, painted four ways
front-door : [name paint | part name
  colour : paint
  leaf : block [10, door-width - 10, 0, door-height - 10, 0, 60]       -- the leaf sits outside its hinge line, so it opens inwards
  handle : block [door-width - 150, door-width - 110, 950, 1150, 60, 120]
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
  extrude [poly [on-roof [foot, 60], on-roof [foot + panel-length, 60], on-roof [foot + panel-length, 100], on-roof [foot, 100]], panel-width, on : side + middle, mid : true]
]
solar-panels : part "Solar Panels"
  colour : #1c2b4a
  panels : range (panel-rows * panel-columns) collect [number | panel number]
  origin : connector [[0, 0, 0], y]

-- ===== timber shutters: slide one across on a hot afternoon and the glass is in shade
shutter-width : window-width / 2
shutter-height : window-head - window-sill + 100
shutter : part "Shutter"
  colour : #b07a4a
  top-rail : block [0, shutter-width, shutter-height - 80, shutter-height, 0, 50]
  bottom-rail : block [0, shutter-width, 0, 80, 0, 50]
  plank : block [20, 420, 80, shutter-height - 80, 10, 40]
  planks : pattern [plank, x, shutter-width / 440 floor, 440]
  rail : connector [[0, 0, 0], x]

-- ===== the garden: a leafy tree to the south-west takes the low afternoon sun that no roof can stop, and lets it through in winter
garden : part "Garden"
  colour : #9db682
  lawn : extrude [(rect [length + 14000, home-depth + 13000, at : [length / 2 + 1500, 0 - (home-depth / 2 + 1500)]]) - (rect [length, home-depth, at : [length / 2, 0 - (home-depth / 2)]]), 250, on : top - 400]
  west-tree : connector [[-2600, -150, home-depth + 5200], y]
  east-tree : connector [[length + 6400, -150, home-depth - 2800], y]
  north-tree : connector [[length + 2600, -150, -3200], y]
  origin : connector [[0, 0, 0], y]

terrace : part "Terrace"
  colour : #d8d2c6
  paving : block [-600, length + stair-run + 600, -150, 0, home-depth, balcony-edge + 1200]
  origin : connector [[0, 0, 0], y]

trunk : part "Trunk"
  colour : #6b5440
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

-- ===== a small heat pump for each home, on the cold side, and a tank that keeps the roof's rain for the garden
heat-pumps : part "Heat Pumps"
  colour : #d9dcdf
  units : small-window-places collect [west | block [west, west + 900, -150, 650, -450, -80]]
  origin : connector [[0, 0, 0], y]

rain-tank : part "Rain Tank"
  colour : #7d8a86
  tank : extrude [circle [700, at : [-950, -900]], 2300, on : top - 150]
  origin : connector [[0, 0, 0], y]

-- ===== put it together
fourplex : assembly "Efficient Fourplex"
  building : add walls
  grounded : fixed building
  slabs : add floors
  top-cover : add roof
  walkway : add balcony
  glass : add glazing
  solar : add solar-panels
  lawn : add garden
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
`;

export const EXAMPLES = [
  { id: "walkthrough", title: "Walkthrough: hinged bracket", tour: true },
  { id: "tysbyke", title: "Tysbyke: an electric bike", code: TYSBYKE },
  { id: "house", title: "A modern house", code: HOUSE },
  { id: "fourplex", title: "An efficient fourplex", code: FOURPLEX },
  { id: "hinge", title: "Hinged bracket (finished)", code: bracketAt(13) },
  { id: "bracket", title: "Constrained L-bracket", code: BRACKET },
  { id: "pulley", title: "Flanged pulley", code: PULLEY },
  { id: "piston", title: "Piston and cylinder", code: PISTON },
  { id: "blank", title: "A blank part", code: BLANK },
];
