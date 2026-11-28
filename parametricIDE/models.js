// The walkthrough and the ready-made models. Every model is plain JavaScript against the modeling words:
// part, sketch, plane, assembly. Sizes are in millimetres; Y points up.

// ===================================================================== the walkthrough: a hinged bracket, step by step
// Each step is the whole program so far. The page types in what changed, explains it, and rebuilds the model.
const S = {};
S.params = `// A hinged bracket, built entirely from code.
// Every number drives the model: drag one sideways to change it.
const L = 120      // plate length, along X
const W = 80       // plate width, along Z
const T = 10       // plate thickness

const base = part("Base Plate", { color: "#b7c2cf" })
`;
S.sketch = S.params + `
// Sketch the plate's outline on the Top plane
const plateSketch = sketch("Top").rect(L, W)
`;
S.extrude = S.sketch + `
// Pull the sketch up into a solid, T thick
const plate = base.extrude(plateSketch, T)
`;
S.fillet = S.extrude + `
// Round the four upright corners (edges parallel to Y)
const corners = base.fillet("|Y", 10)
`;
S.hole = S.fillet + `
// One mounting hole, drilled down from the top face
const inset = 14   // hole distance from the edges
const hole = base.hole(plane("Top", T), [inset - L / 2, W / 2 - inset], 8)
`;
S.pattern = S.hole + `
// Copy it into a 2 × 2 grid, one copy per corner
const holes = base.linearPattern(hole, "x", 2, L - 2 * inset,
  { dir2: "z", count2: 2, spacing2: W - 2 * inset })
`;
S.lug = S.pattern + `
// A lug to carry the hinge pin: a block topped with a round end,
// sketched on a plane parallel to Right, just off the centre
const pinY = 34    // height of the pin
const gap = 22     // space between the two lugs
const lugSketch = sketch(plane("Right", gap / 2))
  .rect(24, pinY - T + 1, [0, (pinY + T - 1) / 2])
  .circle(12, [0, pinY])
const lug = base.extrude(lugSketch, 10)
`;
S.mirror = S.lug + `
// The second lug is the first one's mirror image
const lugs = base.mirror(lug, "Right")
`;
S.pin = S.mirror + `
// Bore the pin hole through both lugs, and mark the pin's axis
const pinD = 8
const pinHole = base.cut(sketch("Right").circle(pinD / 2, [0, pinY]))
base.connector("pin", [0, pinY, 0], "x")
`;
S.arm = S.pin + `
// The second part: an arm that fits between the lugs
const armL = 70    // pin to tip
const arm = part("Arm", { color: "#d6a25a" })
const armSketch = sketch("Right").slot(armL, 20, [0, armL / 2], 90)
const armBody = arm.extrude(armSketch, gap - 2, { mid: true })
const bore = arm.cut(sketch("Right").circle(pinD / 2, [0, 0]))
const lighten = arm.cut(sketch("Right").slot(armL - 34, 7, [0, armL / 2 + 6], 90))
const edges = arm.chamfer("|Y", 1.5)
arm.connector("pin", [0, 0, 0], "x")
`;
S.assembly = S.arm + `
// Put the parts together. The base plate is fixed in place.
const asm = assembly("Hinge Assembly")
const b = asm.add(base)
const a = asm.add(arm)
asm.fixed(b)
`;
S.hinge = S.assembly + `
// The joint: the arm's pin axis on the base's pin axis, free to turn
const hinge = asm.hinge(b.at("pin"), a.at("pin"), { angle: 30 })
`;
S.limits = S.assembly + `
// The joint: the arm's pin axis on the base's pin axis, free to turn,
// stopped before it can hit the plate
const hinge = asm.hinge(b.at("pin"), a.at("pin"), { angle: 30, min: -75, max: 75 })
`;

export const WALKTHROUGH = [
  { title: "Start with numbers", code: S.params, view: "iso",
    text: "A parametric model is a program. These first lines name the sizes everything else is built from: length, width and thickness. Change a number later and the whole model follows. <b>part</b> starts a new part, like a new part file." },
  { title: "Sketch a rectangle", code: S.sketch, select: "Sketch1", view: "top",
    text: "Sketches are 2D drawings on a plane. This one is on the <b>Top</b> plane: a rectangle <b>L</b> by <b>W</b>, centred on the origin. Its two dimensions are drawn in the viewport, and the sketch is <b>fully defined</b> because nothing is left to guess." },
  { title: "Extrude it", code: S.extrude, select: "Boss-Extrude1", view: "iso",
    text: "<b>extrude</b> pulls the sketch's region up into a solid, <b>T</b> thick. The tree now shows Boss-Extrude1 with its sketch tucked inside it. Try dragging <b>T</b> or <b>L</b> at the top of the code: the plate regenerates as you drag." },
  { title: "Fillet the corners", code: S.fillet, select: "Fillet1",
    text: "Fillets round edges. Edges are picked with a selector: <b>\"|Y\"</b> means every edge parallel to Y, here the four upright corners. Other selectors: <b>\">Y\"</b> for the topmost edges, <b>\"&lt;X\"</b>, <b>\"all\"</b>, joined with <b>and</b>." },
  { title: "Drill a hole", code: S.hole, select: "Hole1", view: "top",
    text: "<b>hole</b> drills square to a plane, here the Top plane moved up by <b>T</b>, the top face. The point is in the sketch's own coordinates, so the hole stays <b>inset</b> from the corner whatever size the plate is." },
  { title: "Pattern the hole", code: S.pattern, select: "LPattern1", view: "iso",
    text: "A linear pattern copies a feature along a direction, and with <b>dir2</b> into a grid. The spacings are worked out from <b>L</b>, <b>W</b> and <b>inset</b>, so the four holes always sit in the four corners." },
  { title: "Add a lug", code: S.lug, select: "Boss-Extrude2",
    text: "The hinge needs something to hold its pin. This sketch sits on a plane parallel to <b>Right</b>, offset by half the gap. A rectangle and a circle overlap into one region: a lug with a round top. Extruding it adds it to the plate." },
  { title: "Mirror it", code: S.mirror, select: "Mirror1",
    text: "<b>mirror</b> makes the second lug as a mirror image across the Right plane. It stays linked: change the gap or the lug and both sides follow." },
  { title: "Bore the pin hole", code: S.pin, select: "Cut-Extrude1", view: "right",
    text: "A cut takes a sketch's region away, here through all. The <b>connector</b> marks the pin's axis on the part, a point and a direction, so the assembly can join to it later." },
  { title: "Model the arm", code: S.arm, select: "Arm", view: "iso",
    text: "A second part, the arm, made the same way: a slot sketch extruded both ways from its plane (<b>mid</b>), a bore for the pin, a lightening window, and chamfers on its long edges. It carries its own <b>pin</b> connector. Until there is an assembly, parts are laid out side by side." },
  { title: "Start the assembly", code: S.assembly, select: "Fixed1",
    text: "An assembly places parts relative to each other. <b>add</b> brings each part in as a component, and the <b>fixed</b> mate grounds the base plate so it can't move. The arm floats for now: the tree marks it <b>(-)</b>, under defined." },
  { title: "Join them with a hinge", code: S.hinge, select: "Hinge1",
    text: "<b>hinge</b> is a revolute joint: it lines the arm's pin axis up with the base's and leaves one freedom, the angle. The arm drops into the lugs at 30°. Drag the angle's slider in the tree's Mates folder, or drag the <b>30</b> in the code." },
  { title: "Animate the hinge", code: S.limits, select: "Hinge1", animate: "Hinge1",
    text: "Limits stop the joint before the arm hits the plate. <b>Animate</b> sweeps the hinge between its limits, like a motion study; the arm's mesh moves, the parts don't rebuild. That's the whole bracket: change any number above and the parts, holes, joint and motion all follow." },
];

// ===================================================================== ready-made models
const BRACKET = `// An L-bracket from a constrained sketch: points, lines and an arc,
// held by dimensions and relations until the sketch is fully defined.
const leg = 60       // the upright leg
const foot = 80      // the foot
const thick = 8      // wall thickness
const bend = 14      // outside bend radius
const width = 40     // extrusion width

const bracket = part("L-Bracket", { color: "#9fb4c8" })
const s = sketch("Front")
const o  = s.point(0, 0)                 // outside corner, at the origin
const f1 = s.point(foot, 0)              // the foot's toe, outside
const f2 = s.point(foot, thick)          // the foot's toe, inside
const i1 = s.point(thick + 8, thick)     // where the inside bend starts
const c  = s.point(thick + 8, thick + 8) // the bend's centre
const i2 = s.point(thick, thick + 8)     // where the inside bend ends
const l1 = s.point(thick, leg)           // the leg's top, inside
const l2 = s.point(0, leg)               // the leg's top, outside
s.fix(o)
const bottom = s.line(o, f1), toe = s.line(f1, f2), top = s.line(f2, i1)
const inside = s.line(i2, l1), cap = s.line(l1, l2), back = s.line(l2, o)
const arc = s.arc(c, i2, i1)
s.horizontal(bottom).vertical(toe).horizontal(top)
s.vertical(inside).horizontal(cap).vertical(back)
s.length(bottom, foot).length(back, leg).length(toe, thick).length(cap, thick)
s.radius(arc, bend - thick).vertical(c, i1).horizontal(c, i2)

const body = bracket.extrude(s, width, { mid: true })
const holes = bracket.hole(plane("Top", thick), [[foot - 18, -10], [foot - 18, 10]], 6.5)
const slot = bracket.cut(sketch("Right").slot(18, 7, [0, leg - 22]), "through")
const round = bracket.fillet("|Z and >X", 3)
const soft = bracket.chamfer("|X and >Y", 1)
`;

const PULLEY = `// A flanged pulley: a revolved profile, a hub keyway and a ring of
// lightening holes from a circular pattern.
const D = 90        // outside diameter
const hub = 26      // hub diameter
const wide = 24     // overall width
const groove = 8    // belt groove depth
const bore = 12

const pulley = part("Pulley", { color: "#a9b8c9" })
// half the cross-section, on the Front plane, to turn about the Y axis
const r = D / 2, g = r - groove
const profile = sketch("Front").poly([
  [bore / 2, 0], [r, 0], [r, 4], [g, 9], [g, wide - 9], [r, wide - 4],
  [r, wide], [bore / 2, wide],
])
const body = pulley.revolve(profile, 360)
const web = pulley.cut(sketch(plane("Top", wide)).circle(g - 4).circle(hub / 2 + 3), 7)
const back = pulley.cut(sketch("Top").circle(g - 4).circle(hub / 2 + 3), 7, { reverse: true })
const hole = pulley.hole(plane("Top", wide), [(g + hub / 2) / 2 - 1, 0], 9)
const ring = pulley.circularPattern(hole, "y", 6)
const key = pulley.cut(sketch("Top").rect(4, 8, [0, bore / 2]))
`;

const PISTON = `// A piston in a cylinder, with all four kinds of joint: fixed,
// coincident (fastened), slider and concentric.
const bore = 30      // cylinder bore
const wall = 5
const stroke = 60
const len = stroke + 40

const barrel = part("Cylinder", { color: "#b3bfcc" })
const tube = barrel.extrude(sketch("Front").circle(bore / 2 + wall), len)
const hollow = barrel.cut(sketch(plane("Front", len)).circle(bore / 2), len - 6)
const ears = barrel.extrude(sketch("Front").rect(bore + 2 * wall + 28, 12), 6)
const earHoles = barrel.hole(plane("Front", 6), [[bore / 2 + wall + 8, 0], [-bore / 2 - wall - 8, 0]], 5)
barrel.connector("axis", [0, 0, 6], "z")
barrel.connector("mouth", [0, 0, len], "z")

const piston = part("Piston", { color: "#d3a35c" })
piston.extrude(sketch("Front").circle(bore / 2 - 0.5), 16)
piston.extrude(sketch(plane("Front", 16)).circle(5), stroke + 30)
piston.cut(sketch(plane("Front", 9)).circle(bore / 2 + 1).circle(bore / 2 - 2), 2)   // a ring groove
piston.connector("face", [0, 0, 0], "z")

const cap = part("Gland", { color: "#8ea5bd" })
cap.extrude(sketch("Front").circle(bore / 2 + wall).circle(5.5), 6)
cap.chamfer(">Z", 1)
cap.connector("seat", [0, 0, 0], "z")

const knob = part("Knob", { color: "#c96f5b" })
knob.extrude(sketch("Front").polygon(6, 11), 12)
knob.fillet("|Z", 2)
knob.connector("bore", [0, 0, 0], "z")

const asm = assembly("Piston Assembly")
const C = asm.add(barrel), P = asm.add(piston), G = asm.add(cap), K = asm.add(knob)
asm.fixed(C)
const slide = asm.slider(C.at("axis"), P.at("face"), { at: 20, min: 0, max: stroke })
asm.coincident(C.at("mouth"), G.at("seat"))
asm.concentric(P.at("face"), K.at("bore"), { offset: stroke + 46 })
`;

const BLANK = `// A new part. Sketch, then extrude, cut, revolve, fillet …
const size = 40

const block = part("Block")
const body = block.extrude(sketch("Top").rect(size, size), size / 2)
const edges = block.fillet(">Y", 4)
`;

export const EXAMPLES = [
  { id: "walkthrough", title: "Walkthrough: hinged bracket", tour: true },
  { id: "hinge", title: "Hinged bracket (finished)", code: S.limits },
  { id: "bracket", title: "Constrained L-bracket", code: BRACKET },
  { id: "pulley", title: "Flanged pulley", code: PULLEY },
  { id: "piston", title: "Piston and cylinder", code: PISTON },
  { id: "blank", title: "A blank part", code: BLANK },
];
