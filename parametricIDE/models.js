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

const TYSBYKE = `// Tysbyke: an electric trail bike, an assembly of 11 parts (12 with both tires).
// The bike stands in the Front plane: X runs forward, Y up, Z across.
// The bottom bracket is the origin; every point below is worked out
// from the numbers in this first block, so drag one and the bike follows.
const wheelR = 350       // wheel radius, tire included (27.5 × 2.6)
const tire = 33          // tire section radius
const chainstay = 455    // bottom bracket to rear axle
const drop = 60          // the axles sit this far above the bottom bracket
const reach = 470        // bottom bracket to the head tube, forward
const headAngle = 66     // head tube angle, degrees from level
const seatAngle = 75     // seat tube angle
const forkLength = 540   // axle to crown, along the steering axis
const offset = 44        // fork offset
const seatTube = 470
const chainline = 50     // how far right of centre the chain runs
const hubWidth = 96      // the hubs sit between the dropouts
const stayZ = 66         // the rear stays sit this far either side of centre
const legZ = 70          // and the fork legs this far

// ---- points and directions, all from the numbers above
const dir = a => [Math.cos(rad(a)), Math.sin(rad(a))]
const at = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k]
const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1])
const ang = (p, q) => deg(Math.atan2(q[1] - p[1], q[0] - p[0]))
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
const head = dir(180 - headAngle)          // up the steering axis
const ahead = [head[1], -head[0]]          // square to it, forward
const seatDir = dir(180 - seatAngle)       // up the seat tube
const BB = [0, 0]
const rearAxle = [-Math.sqrt(chainstay ** 2 - drop ** 2), drop]
const headLow = [reach, drop + forkLength * head[1] - offset * ahead[1]]
const headTop = at(headLow, head, 135)
const frontAxle = at(at(headLow, head, -forkLength), ahead, offset)
const seatTop = at(BB, seatDir, seatTube)
const cluster = at(BB, seatDir, seatTube - 70)
const down = [headLow[0] / len(BB, headLow), headLow[1] / len(BB, headLow)]
const under = [down[1], -down[0]]          // square to the down tube, below it
const P3 = p => [p[0], p[1], 0]

// a round-ended tube from p to q, d wide and t thick, centred on the plane z
const tube = (prt, p, q, d, t, z = 0) =>
  prt.extrude(sketch(plane("Front", z)).slot(len(p, q), d, mid(p, q), ang(p, q)), t, { mid: true })

// ===== the frame
const frame = part("Frame", { color: "#ff5a24" })
const downTube = tube(frame, BB, headLow, 78, 62)
const headTube = tube(frame, at(headLow, head, -12), at(headTop, head, 8), 56, 56)
const topTube = tube(frame, cluster, at(headTop, head, -22), 40, 46)
const seatTubeF = tube(frame, BB, seatTop, 38, 40)
const yoke = frame.extrude(sketch("Front").circle(19, cluster), 2 * stayZ + 14, { mid: true })
const chainStay = tube(frame, at(BB, dir(ang(BB, rearAxle)), 70), rearAxle, 24, 14, stayZ)
const seatStay = tube(frame, cluster, rearAxle, 18, 14, stayZ)
const dropout = frame.extrude(sketch(plane("Front", stayZ)).circle(26, rearAxle), 16, { mid: true })
const stays = frame.mirror([chainStay, seatStay, dropout], "Front")
const axleHole = frame.cut(sketch("Front").circle(6, rearAxle))
// a plane square to the steering axis, for the bore the fork's steerer turns in
const steerPlane = { u: [...ahead, 0], v: [0, 0, -1], n: [...head, 0], o: P3(headLow), label: "Steering Axis Plane" }
const headBore = frame.cut(sketch(steerPlane).circle(17))
frame.connector("bb", [0, 0, 0], "z")
frame.connector("rear", P3(rearAxle), "z")
frame.connector("head", P3(headLow), [...head, 0])
frame.connector("seat", P3(seatTop), [...seatDir, 0])
frame.connector("battery", P3(mid(BB, headLow)), [...under, 0])

// ===== the motor: a mid-drive at the bottom bracket
const motor = part("Motor", { color: "#2c3038" })
const housing = motor.extrude(sketch("Front").circle(78).slot(150, 96, at(BB, down, 60), ang(BB, headLow)), 132, { mid: true })
const vents = motor.cut(sketch(plane("Front", 66)).slot(70, 8, [-10, 30]).slot(70, 8, [-10, 0]).slot(70, 8, [-10, -30]), 4)
motor.connector("bb", [0, 0, 0], "z")

// ===== the battery slides out of the bottom of the down tube
const battery = part("Battery", { color: "#3a414c" })
const pack = battery.extrude(sketch("Front").slot(430, 54, at(mid(BB, headLow), under, 22), ang(BB, headLow)), 68, { mid: true })
const strip = battery.extrude(sketch(plane("Front", 34)).slot(120, 8, at(at(mid(BB, headLow), under, 22), down, 120), ang(BB, headLow)), 1.5)
battery.connector("dock", P3(mid(BB, headLow)), [...under, 0])

// ===== the fork
const fork = part("Fork", { color: "#1f232a" })
// the crown hangs clear below the frame, whose head tube and down tube reach
// about 40 down the steering axis; the steerer turns in a bore through them,
// and nothing on the crown reaches back far enough to hit the down tube at full lock
const crownDrop = 88                           // head tube bottom to the crown's centre
const crownAt = at(headLow, head, -crownDrop)
const legTop = at(frontAxle, head, forkLength - crownDrop)
const steerer = fork.extrude(sketch(plane(steerPlane, -crownDrop)).circle(16), crownDrop + 175)  // round, to turn in the bore
const crown = fork.extrude(sketch("Front").slot(len(crownAt, legTop), 40, mid(crownAt, legTop), ang(crownAt, legTop)), 2 * legZ + 40, { mid: true })
const stanchion = tube(fork, legTop, at(frontAxle, head, 300), 34, 34, legZ)
const lower = tube(fork, at(frontAxle, head, wheelR + 60), frontAxle, 44, 44, legZ)   // up past the tire
const legs = fork.mirror([stanchion, lower], "Front")
const arch = fork.extrude(sketch("Front").slot(30, 30, at(frontAxle, head, wheelR + 55), ang(BB, head)), 2 * legZ, { mid: true })  // bridges over the tire
fork.connector("steer", P3(headLow), [...head, 0])
fork.connector("top", P3(at(headTop, head, 40)), [...head, 0])
fork.connector("axle", P3(frontAxle), "z")

// ===== the cockpit: stem, riser bar, grips, levers, display and light
const cockpit = part("Cockpit", { color: "#15181d" })
const clamp = at(headTop, head, 40)
const barAt = at(at(clamp, ahead, 55), head, 30)
const stem = tube(cockpit, at(clamp, head, -20), barAt, 38, 40)
const bar = cockpit.extrude(sketch("Front").circle(16, barAt), 760, { mid: true })
const grip = cockpit.extrude(sketch(plane("Front", 250)).circle(19, barAt), 130)
const lever = tube(cockpit, at(barAt, [1, 0], 8), at(at(barAt, [1, 0], 80), [0, -1], 30), 12, 10, 240)
const pair = cockpit.mirror([grip, lever], "Front")
const display = cockpit.extrude(sketch("Front").rect(70, 12, at(barAt, head, 28)), 46, { mid: true })
const light = cockpit.extrude(sketch(plane("Right", barAt[0] + 20)).circle(22, [0, barAt[1] - 52]), 50)
const lightArm = tube(cockpit, barAt, [barAt[0] + 30, barAt[1] - 52], 12, 12)
cockpit.connector("clamp", P3(clamp), [...head, 0])

// ===== the saddle on a dropper post: a pear shape seen from above that dips
// in the middle, lofted through rounded cross-sections, on two rails
const saddle = part("Saddle", { color: "#111317" })
const postTop = at(seatTop, seatDir, 160)
const sx = postTop[0] - 10, sy = postTop[1] + 6   // the saddle's centre, at the bottom of its shell
const span = (a, b, step = 5) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + i * step)
const halfWidth = s =>
  s < -95 ? 76 * Math.sqrt(Math.max(0, 1 - ((s + 95) / 40) ** 2))     // the round tail
  : s > 150 ? 18 * Math.sqrt(Math.max(0, 1 - ((s - 150) / 18) ** 2))  // the round nose
  : 18 + 58 * (Math.cos((s + 95) / 245 * Math.PI) + 1) / 2            // a smooth waist between them
const top = s => sy + 24 + (s < 10 ? 0.0008 : 0.0003) * (s - 10) ** 2  // dips in the middle
const belowTop = s => top(s) - (24 - 10 * (s + 135) / 303)          // the underside: thinner toward the nose
// one cross-section every 14 mm, tail to nose: a rounded lens as wide as the outline
// and as deep as the top and underside, then a loft skins them into one smooth shell
const sections = span(-132, 166, 14).map(s => {
  const w = Math.max(5, halfWidth(s)), hi = top(s), lo = belowTop(s), c = lo + 0.35 * (hi - lo)
  const ring = span(0, 345, 15).map(a => {
    const k = Math.sin(rad(a)), lift = Math.sign(k) * Math.abs(k) ** 0.7
    return [w * Math.cos(rad(a)), c + lift * (k > 0 ? hi - c : c - lo)]
  })
  return sketch(plane("Right", sx + s)).poly(ring)
})
const shell = saddle.loft(sections)
const rail = tube(saddle, [sx - 80, sy + 4], [sx + 70, sy + 4], 7, 7, 24)
const rails = saddle.mirror(rail, "Front")
const post = tube(saddle, at(seatTop, seatDir, -120), postTop, 31, 31)
const postClamp = saddle.extrude(sketch("Front").rect(44, 14, [postTop[0], postTop[1] + 4]), 58, { mid: true })
saddle.connector("post", P3(seatTop), [...seatDir, 0])

// ===== the cranks and chainring turn about the bottom bracket
const cranks = part("Cranks", { color: "#c9ced6" })
const teeth = 38, ringR = 98
const ring = []
for (let i = 0; i < teeth * 2; i++) {
  const a = i * Math.PI / teeth, r = i % 2 ? ringR - 7 : ringR + 2
  ring.push([r * Math.cos(a), r * Math.sin(a)])
}
const chainring = cranks.extrude(sketch(plane("Front", chainline)).poly(ring).circle(76), 4, { mid: true })
const spider = cranks.extrude(sketch(plane("Front", chainline)).slot(170, 16, [0, 0], 45).slot(170, 16, [0, 0], 135), 4, { mid: true })
const spindle = cranks.extrude(sketch("Front").circle(12), 180, { mid: true })
const rightArm = tube(cranks, BB, [170, 0], 30, 14, 82)
const leftArm = tube(cranks, BB, [-170, 0], 30, 14, -82)
const rightPedal = cranks.extrude(sketch(plane("Front", 95)).rect(100, 20, [170, 0]), 90)
const leftPedal = cranks.extrude(sketch(plane("Front", -95)).rect(100, 20, [-170, 0]), 90, { reverse: true })
cranks.connector("bb", [0, 0, 0], "z")

// ===== the chain: the top and bottom runs from the chainring to the cassette
const chain = part("Chain", { color: "#7d848f" })
const cog = 34
const topRun = tube(chain, [0, ringR - 2], at(rearAxle, [0, 1], cog), 7, 7, chainline)
const lowRun = tube(chain, [0, -ringR + 2], at(rearAxle, [0, -1], cog), 7, 7, chainline)
chain.connector("bb", [0, 0, 0], "z")

// ===== the wheels: one function makes both, the rear one with a cassette
function wheel(name, rear) {
  const w = part(name, { color: "#9aa3ae" })
  const rimIn = wheelR - 2 * tire - 22, rimOut = wheelR - 2 * tire + 6
  w.revolve(sketch("Top").rect(rimOut - rimIn, 30, [(rimIn + rimOut) / 2, 0]))   // rim
  w.revolve(sketch("Top").rect(26, hubWidth, [17, 0]))                           // hub
  const spoke = w.extrude(sketch("Front").slot(rimIn - 6, 34, [0, (rimIn + 16) / 2], 90), 22, { mid: true })
  const cutout = w.cut(sketch("Front").slot(rimIn - 150, 12, [0, (rimIn + 40) / 2], 90))
  w.circularPattern([spoke, cutout], "z", 5)
  const disc = -44                                                               // the brake disc, inboard of the fork leg and stays
  const rotor = w.extrude(sketch(plane("Front", disc)).circle(90).circle(62), 2, { reverse: true })
  const carrier = w.extrude(sketch(plane("Front", disc)).polygon(5, 66), 3, { reverse: true })
  const vent = w.hole(plane("Front", disc), [76, 0], 7)
  w.circularPattern(vent, "z", 12)
  if (rear) for (let i = 0; i < 7; i++)
    w.extrude(sketch(plane("Front", chainline - 14 + i * 3)).polygon(20 + i * 3, cog + 18 - i * 3), 2.2, { mid: true })
  w.cut(sketch("Front").circle(6))
  w.connector("axle", [0, 0, 0], "z")
  return w
}
const rearWheel = wheel("Rear Wheel", true)
const frontWheel = wheel("Front Wheel", false)

const tires = part("Tire", { color: "#17191d" })
const carcass = tires.revolve(sketch("Top").circle(tire, [wheelR - tire, 0]))
const tread = tires.revolve(sketch("Top").circle(tire - 4, [wheelR - tire, 0]), 360, { cut: true })
// knobs for grip: a centre row, and two shoulder rows staggered half a step
const knobs = 36, half = 180 / knobs
const knobAt = (r, a) => [r * Math.sin(rad(a)), r * Math.cos(rad(a))]
const centreKnob = tires.extrude(sketch("Front").slot(10, 9, [0, wheelR + 0.5]), 20, { mid: true })
const rightKnob = tires.extrude(sketch(plane("Front", 24)).slot(10, 19, knobAt(wheelR - 14, half), -half), 12, { mid: true })
const leftKnob = tires.extrude(sketch(plane("Front", -24)).slot(10, 19, knobAt(wheelR - 14, -half), half), 12, { mid: true })
const treadPattern = tires.circularPattern([centreKnob, rightKnob, leftKnob], "z", knobs)
tires.connector("axle", [0, 0, 0], "z")

// ===== put it together
const bike = assembly("Tysbyke")
const F = bike.add(frame), M = bike.add(motor), B = bike.add(battery)
const K = bike.add(fork), C = bike.add(cockpit), S = bike.add(saddle)
const R = bike.add(cranks), N = bike.add(chain)
const RW = bike.add(rearWheel), FW = bike.add(frontWheel)
const RT = bike.add(tires), FT = bike.add(tires)
bike.fixed(F)
bike.coincident(F.at("bb"), M.at("bb"))
bike.coincident(F.at("bb"), N.at("bb"))
const batteryOut = bike.slider(F.at("battery"), B.at("dock"), { at: 0, min: 0, max: 120 })
const steering = bike.hinge(F.at("head"), K.at("steer"), { angle: 0, min: -40, max: 40 })
bike.coincident(K.at("top"), C.at("clamp"))
const dropper = bike.slider(F.at("seat"), S.at("post"), { at: 0, min: -100, max: 0 })
const pedals = bike.hinge(F.at("bb"), R.at("bb"), { angle: 0, min: -180, max: 180 })
const rearSpin = bike.hinge(F.at("rear"), RW.at("axle"), { angle: 0, min: -180, max: 180 })
const frontSpin = bike.hinge(K.at("axle"), FW.at("axle"), { angle: 0, min: -180, max: 180 })
bike.coincident(RW.at("axle"), RT.at("axle"))
bike.coincident(FW.at("axle"), FT.at("axle"))
`;

const HOUSE = `// A modern house: a white ground floor with a charcoal upper box that
// cantilevers over the pool, flat roofs, timber slats, a sliding glass
// wall and a pivoting front door: 12 parts, 17 pieces in the assembly.
// X runs along the house, Y up, Z out to the garden; sizes in mm.
const length = 14000     // ground floor, along X
const depth = 8000       // ground floor, front to back
const storey = 3200      // floor to floor
const wall = 300
const slab = 250
const upperFrom = 4000   // where the upper box starts, along X
const cantilever = 2600  // how far the upper box reaches past the ground floor
const upperDepth = 7600
const eave = 600         // roof overhang
const poolLength = 10000
const poolWidth = 2700
const poolDepth = 1200
const plinth = 1500      // the site stands on a plinth this deep, deep enough for the pool

// a box from corner to corner, built as a rectangle on the Top plane pulled up
const box = (p, x0, x1, y0, y1, z0, z1) =>
  p.extrude(sketch(plane("Top", y0)).rect(x1 - x0, z1 - z0, [(x0 + x1) / 2, -(z0 + z1) / 2]), y1 - y0)
// a hollow box: walls round a rectangle, open top and bottom
const shell = (p, x0, x1, y0, y1, z0, z1, t) =>
  p.extrude(sketch(plane("Top", y0)).rect(x1 - x0, z1 - z0, [(x0 + x1) / 2, -(z0 + z1) / 2])
    .rect(x1 - x0 - 2 * t, z1 - z0 - 2 * t, [(x0 + x1) / 2, -(z0 + z1) / 2]), y1 - y0)
// openings through one wall: the front (largest Z), back (Z = z0), or the end (largest X)
const front = (p, z, x0, x1, y0, y1) => p.cut(sketch(plane("Front", z)).rect(x1 - x0, y1 - y0, [(x0 + x1) / 2, (y0 + y1) / 2]), wall + 20)
const back = (p, z, x0, x1, y0, y1) => p.cut(sketch(plane("Front", z)).rect(x1 - x0, y1 - y0, [(x0 + x1) / 2, (y0 + y1) / 2]), wall + 20, { reverse: true })
const end = (p, x, z0, z1, y0, y1) => p.cut(sketch(plane("Right", x)).rect(z1 - z0, y1 - y0, [-(z0 + z1) / 2, (y0 + y1) / 2]), wall + 20)
const anchor = p => p.connector("origin", [0, 0, 0], "y")

// ---- where it all stands
const upperTo = length + cantilever, upperZ0 = -300, upperZ1 = upperZ0 + upperDepth
const top = storey + slab, roofAt = top + storey
const poolX0 = 8000, poolZ0 = depth + 800

// ===== the site: a concrete plinth with the pool cut into it
const site = part("Site", { color: "#d3cec5" })
box(site, -4000, 21000, -plinth, 0, -5000, 12000)
const pool = site.cut(sketch("Top").rect(poolLength, poolWidth, [poolX0 + poolLength / 2, -(poolZ0 + poolWidth / 2)]), poolDepth)
anchor(site)
site.connector("lounger1", [2600, 0, 10300], "y")
site.connector("lounger2", [4000, 0, 10300], "y")
site.connector("tree1", [-2400, 0, 2500], "y")
site.connector("tree2", [19600, 0, -1800], "y")
site.connector("tree3", [-2200, 0, 9800], "y")

const water = part("Water", { color: "#49b2dc" })
box(water, poolX0, poolX0 + poolLength, -poolDepth, -140, poolZ0, poolZ0 + poolWidth)
anchor(water)

// ===== the ground floor: white walls, a sliding glass wall, a door, windows
const ground = part("Ground Floor", { color: "#f3f1ec" })
shell(ground, 0, length, 0, storey, 0, depth, wall)
const slider = front(ground, depth, 1000, 9000, 0, 2700)
const doorway = front(ground, depth, 10800, 12000, 0, 2400)
const slit = front(ground, depth, 12700, 13400, 500, 2700)
const sideWindow = end(ground, length, 1500, 6500, 900, 2700)
const clerestory = back(ground, 0, 2000, 12000, 1900, 2700)
anchor(ground)
ground.connector("track", [1000, 0, depth - 40], "x")
ground.connector("door", [10820, 0, depth - 120], "y")

// ===== the slabs: the ground floor's roof (a terrace up top) and the main roof
const slabs = part("Slabs", { color: "#fbfaf7" })
box(slabs, -eave, length + eave, storey, top, -eave, depth + eave)
box(slabs, upperFrom - eave, upperTo + eave, roofAt, roofAt + slab, upperZ0 - eave, upperZ1 + eave)
anchor(slabs)

// ===== the upper box, cantilevering past the ground floor
const upper = part("Upper Floor", { color: "#2f3338" })
shell(upper, upperFrom, upperTo, top, roofAt, upperZ0, upperZ1, 250)
const ribbon = front(upper, upperZ1, 9500, upperTo - 500, top + 650, roofAt - 450)
const corner = end(upper, upperTo, upperZ0 + 300, upperZ1 - 300, top + 150, roofAt - 150)
const study = back(upper, upperZ0, upperFrom + 1000, upperFrom + 6000, top + 850, roofAt - 550)
anchor(upper)

// ===== timber slats screening the left of the upper front
const cladding = part("Timber Slats", { color: "#b07a4a" })
const slat = cladding.extrude(sketch(plane("Front", upperZ1)).rect(60, storey - 200, [upperFrom + 330, top + storey / 2]), 70)
const slats = cladding.linearPattern(slat, "x", 36, 140)
anchor(cladding)

// ===== glass in every opening but the sliding panel and the door
const glazing = part("Glazing", { color: "#9cc8da" })
box(glazing, 5000, 9000, 0, 2700, depth - 110, depth - 90)     // the fixed half of the sliding wall
box(glazing, 12700, 13400, 500, 2700, depth - 160, depth - 140)
box(glazing, length - 160, length - 140, 900, 2700, 1500, 6500)
box(glazing, 2000, 12000, 1900, 2700, 140, 160)
box(glazing, 9500, upperTo - 500, top + 650, roofAt - 450, upperZ1 - 135, upperZ1 - 115)
box(glazing, upperTo - 135, upperTo - 115, top + 150, roofAt - 150, upperZ0 + 300, upperZ1 - 300)
box(glazing, upperFrom + 1000, upperFrom + 6000, top + 850, roofAt - 550, upperZ0 + 115, upperZ0 + 135)
// a glass balustrade round the roof terrace, left of the upper box
box(glazing, -eave + 40, upperFrom - 20, top, top + 1000, depth + eave - 60, depth + eave - 40)
box(glazing, -eave + 40, -eave + 60, top, top + 1000, -eave + 40, depth + eave - 40)
anchor(glazing)

// ===== the sliding panel runs on the front track, over the fixed half
const sliding = part("Sliding Door", { color: "#a9d2e2" })
box(sliding, 1000, 5000, 0, 2700, depth - 60, depth - 40)
box(sliding, 1000, 1060, 0, 2700, depth - 70, depth - 30)     // a slim handle edge
sliding.connector("track", [1000, 0, depth - 40], "x")

// ===== the front door pivots inward on its hinge side
const door = part("Front Door", { color: "#7d4f33" })
box(door, 10820, 11980, 0, 2390, depth - 150, depth - 90)
box(door, 11800, 11830, 900, 1700, depth - 90, depth - 40)      // a long pull handle
door.connector("hinge", [10820, 0, depth - 120], "y")

// ===== loungers by the pool
const lounger = part("Lounger", { color: "#e9e3d8" })
lounger.extrude(sketch(plane("Right", 0)).poly([[1000, 250], [-400, 250], [-980, 760], [-930, 820], [-380, 330], [1000, 330]]), 700, { mid: true })
for (const [x, z] of [[-300, -900], [300, -900], [-300, 300], [300, 300]]) box(lounger, x - 30, x + 30, 0, 250, z - 30, z + 30)
lounger.connector("base", [0, 0, 0], "y")

// ===== trees: a trunk, and a rounded crown turned about the trunk's axis
const trunk = part("Trunk", { color: "#6b5440" })
trunk.extrude(sketch("Top").circle(120), 2700)
trunk.connector("base", [0, 0, 0], "y")
const leaves = part("Crown", { color: "#6f9a55" })
const outline = []
for (let a = -90; a <= 90; a += 10) outline.push([1500 * Math.cos(rad(a)), 4300 + 1900 * Math.sin(rad(a))])
leaves.revolve(sketch("Front").poly([[0, 2400], ...outline, [0, 6200]]))
leaves.connector("base", [0, 0, 0], "y")

// ===== put it together
const home = assembly("Modern House")
const S = home.add(site)
home.fixed(S)
for (const p of [water, ground, slabs, upper, cladding, glazing]) home.coincident(S.at("origin"), home.add(p).at("origin"))
const G = home.comps.find(c => c.part === ground)
const slide = home.slider(G.at("track"), home.add(sliding).at("track"), { at: 0, min: 0, max: 3900 })
const swing = home.hinge(G.at("door"), home.add(door).at("hinge"), { angle: 0, min: 0, max: 100 })
const L1 = home.add(lounger), L2 = home.add(lounger)
home.coincident(S.at("lounger1"), L1.at("base"))
home.coincident(S.at("lounger2"), L2.at("base"))
for (const k of ["tree1", "tree2", "tree3"]) for (const p of [trunk, leaves]) home.coincident(S.at(k), home.add(p).at("base"))
`;

const BLANK = `// A new part. Sketch, then extrude, cut, revolve, fillet …
const size = 40

const block = part("Block")
const body = block.extrude(sketch("Top").rect(size, size), size / 2)
const edges = block.fillet(">Y", 4)
`;

export const EXAMPLES = [
  { id: "walkthrough", title: "Walkthrough: hinged bracket", tour: true },
  { id: "tysbyke", title: "Tysbyke: an electric bike", code: TYSBYKE },
  { id: "house", title: "A modern house", code: HOUSE },
  { id: "hinge", title: "Hinged bracket (finished)", code: S.limits },
  { id: "bracket", title: "Constrained L-bracket", code: BRACKET },
  { id: "pulley", title: "Flanged pulley", code: PULLEY },
  { id: "piston", title: "Piston and cylinder", code: PISTON },
  { id: "blank", title: "A blank part", code: BLANK },
];
