import { currentSource, evaluateCurrent, inspectCurrent } from "./current-sprout.js";
import { RATE_LIBRARY } from "./rates.js";
import { setHolidays, earlyDates } from "./schedule.js";
// Models in Sprout. A model is a Sprout program: numbers at the top, then parts and an assembly. A part is a cell
// whose fields are its features, in order, and each field's name is what it is called; an assembly is a cell of
// components and mates. The words for shapes, planes, features and mates are written in Sprout (VOCABULARY below) and
// make plain records; this file walks those records and hands them to the geometry engine (cad.js), which stays in
// JavaScript because that is where the speed is.

const S = () => {
  if (!window.Sprout3) throw new Error("Sprout didn't load: check that ../sprout3/sprout3.js is on the page");
  return window.Sprout3;
};

// ---- the vocabulary, in Sprout
export const VOCABULARY = `-- Xtrůd's modelling words. Shapes, planes, features and mates are records; the engine builds them.

-- planes: top, front and side (SolidWorks' Right; in Sprout, right is a method's input), moved along their normal
-- with + and -
plane : [
  + : [right | left with [offset : left offset + right]]
  - : [right | left with [offset : left offset - right]]
]
top : plane with [plane : "top", offset : 0]
front : plane with [plane : "front", offset : 0]
side : plane with [plane : "right", offset : 0]
-- a plane through a point, square to a direction, with its sketch's across direction
plane-through : [origin normal across | plane with [plane : "custom", origin : origin, normal : normal, across : across, offset : 0]]

-- directions, for patterns, mirrors and connectors
x : "x"
y : "y"
z : "z"

-- shapes: outlines that add together with + and take away with -
sketch-shape : [
  + : [right | left with [pieces : left pieces .. (right pieces)]]
  - : [right | left with [pieces : left pieces .. (right pieces collect [p | p with [cut : true]])]]
]
rect : [width height at : [0, 0] | sketch-shape with [pieces : [[kind : "rect", width : width, height : height, at : at, cut : false]]]]
circle : [radius at : [0, 0] | sketch-shape with [pieces : [[kind : "circle", radius : radius, at : at, cut : false]]]]
slot : [length width at : [0, 0] turn : 0 | sketch-shape with [pieces : [[kind : "slot", length : length, width : width, at : at, turn : turn, cut : false]]]]
polygon : [sides radius at : [0, 0] turn : 0 | sketch-shape with [pieces : [[kind : "polygon", sides : sides, radius : radius, at : at, turn : turn, cut : false]]]]
poly : [points | sketch-shape with [pieces : [[kind : "poly", points : points, cut : false]]]]
-- any shape with its outside corners rounded to a radius, and a rectangle made that way
rounded : [shape corner | shape with [pieces : shape pieces collect [piece | piece with [corner : corner]]]]
round-rect : [width height corner at : [0, 0] | rounded [rect [width, height, at : at], corner]]
-- a constrained sketch: points, lines and arcs in an indented cell, with rules that a solver satisfies (SolidWorks'
-- dimensions and relations). It is a shape like any other.
profile : [drawn | sketch-shape with [pieces : [[kind : "profile", drawn : drawn, cut : false]]]]
point : [x y fixed : false | [geometry : "point", px : x, py : y, fixed : fixed]]
line : [from to | [geometry : "line", from : from, to : to]]
arc : [centre from to | [geometry : "arc", centre : centre, from : from, to : to]]
-- the rules: a line, or two points, kept level or upright; sizes; and relations between lines and arcs
horizontal : [what | [rule : "horizontal", what : what]]
vertical : [what | [rule : "vertical", what : what]]
length : [line size | [rule : "length", a : line, size : size]]
distance : [a b size | [rule : "distance", a : a, b : b, size : size]]
across : [a b size | [rule : "hdistance", a : a, b : b, size : size]]
upward : [a b size | [rule : "vdistance", a : a, b : b, size : size]]
radius : [arc size | [rule : "radius", a : arc, size : size]]
equal : [a b | [rule : "equal", a : a, b : b]]
parallel : [a b | [rule : "parallel", a : a, b : b]]
perpendicular : [a b | [rule : "perpendicular", a : a, b : b]]
tangent : [line arc | [rule : "tangent", a : line, b : arc]]
same : [a b | [rule : "coincident", a : a, b : b]]
-- a section for a loft: a shape on a plane
section : [shape on | [shape : shape, on : on]]

-- features: each makes, cuts or copies some of a part. (The last inputs of extrude, cut and pattern, mid, direction-2,
-- count-2 and spacing-2, are the old spellings of centred and the second- inputs, kept so saved models still build.)
extrude : [shape depth on : top centred : false reverse : false mid : false | [feature : "extrude", shape : shape, depth : depth, on : on, centred : centred, mid : mid, reverse : reverse]]
cut : [shape depth : "through" on : top centred : false reverse : false mid : false | [feature : "cut", shape : shape, depth : depth, on : on, centred : centred, mid : mid, reverse : reverse]]
revolve : [shape angle : 360 on : front axis : "v" | [feature : "revolve", shape : shape, angle : angle, on : on, axis : axis, cut : false]]
revolve-cut : [shape angle : 360 on : front axis : "v" | [feature : "revolve", shape : shape, angle : angle, on : on, axis : axis, cut : true]]
loft : [sections | [feature : "loft", sections : sections]]
-- shell hollows the body to a wall thickness, open on the faces named (top, bottom, front, back, left, right; [] for closed)
shell : [thickness open : ["top"] | [feature : "shell", thickness : thickness, open : open]]
-- sweep carries a shape along a path of points [x, y, z], square to it; sweep-cut takes that away
sweep : [shape path on : front | [feature : "sweep", shape : shape, path : path, on : on, cut : false]]
sweep-cut : [shape path on : front | [feature : "sweep", shape : shape, path : path, on : on, cut : true]]
-- rib: a web of a thickness under a line from one point to another on a plane, down to the body
rib : [from to thickness on : front | [feature : "rib", from : from, to : to, thickness : thickness, on : on]]
-- draft leans the side walls in by an angle in degrees, so the part draws upward out of a mould
draft : [angle neutral : false | [feature : "draft", angle : angle, neutral : neutral]]
-- thread: a modelled 60° thread cut on a round boss (or in a hole, internal : true), down from a plane at a point
thread : [at diameter pitch length on : top internal : false | [feature : "thread", at : at, diameter : diameter, pitch : pitch, length : length, on : on, internal : internal]]
fillet : [edges radius | [feature : "fillet", edges : edges, size : radius]]
chamfer : [edges size | [feature : "chamfer", edges : edges, size : size]]
hole : [at diameter on : top depth : "through" counterbore : false | [feature : "hole", at : at, diameter : diameter, on : on, depth : depth, counterbore : counterbore]]
pattern : [features direction count spacing second-direction : false second-count : 1 second-spacing : 0 direction-2 : false count-2 : 1 spacing-2 : 0 | [feature : "pattern", features : features, direction : direction, count : count, spacing : spacing, second-direction : second-direction, second-count : second-count, second-spacing : second-spacing, direction-2 : direction-2, count-2 : count-2, spacing-2 : spacing-2]]
circular : [features axis count angle : 360 centre : [0, 0, 0] | [feature : "circular", features : features, axis : axis, count : count, angle : angle, centre : centre]]
mirror : [features across : side | [feature : "mirror", features : features, across : across]]
mirror-body : [across : side | [feature : "mirror", features : "body", across : across]]
-- the body so far, as a whole: moved by [x, y, z]; turned about an axis by an angle; copied along, so many times; or
-- kept only where a shape pushed through it covers it
move-body : [by | [feature : "move-body", by : by]]
turn-body : [axis angle about : [0, 0, 0] | [feature : "turn-body", axis : axis, angle : angle, about : about]]
copy-body : [by count : 1 | [feature : "copy-body", by : by, count : count]]
intersect : [shape depth : "through" on : top centred : false reverse : false | [feature : "intersect", shape : shape, depth : depth, on : on, centred : centred, reverse : reverse]]
connector : [at axis : z spec : false | [feature : "connector", at : at, axis : axis, spec : spec]]

-- mates: how components of an assembly hold together. geared ties one joint to another: the second follows the
-- first times a ratio (two meshing gears turn opposite ways, so their ratio is negative).
fixed : [what | [mate : "fixed", a : what]]
-- set-out holds a component at [x, y, z], turned so many degrees about the vertical: the way to place many copies of
-- one part (columns on a grid, valves along a rack) without a mate for each
set-out : [what at turn : 0 | [mate : "fixed", a : what, at : at, turn : turn]]
coincident : [a b offset : 0 flip : false | [mate : "coincident", a : a, b : b, offset : offset, flip : flip]]
concentric : [a b angle : 0 offset : 0 flip : false | [mate : "concentric", a : a, b : b, angle : angle, offset : offset, flip : flip]]
hinge : [a b angle : 0 min : -180 max : 180 flip : false | [mate : "hinge", a : a, b : b, angle : angle, min : min, max : max, flip : flip]]
slider : [a b at : 0 min : -100 max : 100 flip : false | [mate : "slider", a : a, b : b, at : at, min : min, max : max, flip : flip]]
geared : [driver follower ratio | [geared : driver, follower : follower, ratio : ratio]]

-- motion: a joint driven from time. animate takes a joint and how it moves: a word of the time in seconds, such as
-- [time | 30 * (time sin)], or keyframes, a list of [time, value] the joint passes through, round and round.
-- Keyframes ease from one to the next and go round again at the end, unless animate is told smooth : false or
-- repeat : false.
animate : [joint motion smooth : true repeat : true | [animate : joint, motion : motion, smooth : smooth, repeat : repeat]]
keyframes : [frames | [keyframes : frames]]

-- ready-made fasteners, metric. Each is a part: name one (m8 : bolt [8, 30]), add it to an assembly as often as it is
-- needed, and mate its connector to a hole's. A bolt is its thread size and its length under the head; its connector,
-- under-head, sits where the head meets the work and points up out of the hole. A nut and a washer are their size;
-- their connector, seat, is the face that sits on the work.
bolt : [size length | part "Bolt M[size] × [length]"
  colour : #8d949c
  kind : "bolt"
  spec : [size : size, length : length]
  head : extrude [polygon [6, size * 0.87], size * 0.65]
  shank : extrude [circle (size / 2), length, reverse : true]
  under-head : connector [[0, 0, 0], y]
]
nut : [size | part "Nut M[size]"
  colour : #8d949c
  kind : "nut"
  spec : [size : size]
  body : extrude [polygon [6, size * 0.87] - (circle (size / 2)), size * 0.8]
  seat : connector [[0, 0, 0], y]
]
washer : [size | part "Washer M[size]"
  colour : #a4abb3
  kind : "washer"
  spec : [size : size]
  ring : extrude [circle size - (circle (size / 2 + 0.25)), size * 0.16]
  seat : connector [[0, 0, 0], y]
]

-- how the assembly comes apart for an exploded view: a component, and how far it moves when fully apart, [x, y, z].
-- Without any of these the view spreads the components out from the middle by itself.
explode : [component by | [explode : component, by : by]]

-- the schedule: work packages, the AWP way. A package is one crew's piece of work: the work area it is in (a CWA), the
-- day it is planned to start and to finish (dates are written 2027-03-01), what it installs, and what must be done
-- before it (packages and gates). started and finished are the days it really did, filled in as they happen. room
-- is how far round what it installs the crew needs to work, in mm.
package : [area start finish installs : [] after : [] started : false finished : false room : 500 fastest : false slowest : false construction-package : false crew : false crew-size : 1 cost : false not-before : false due : false hours : false owner : false committed : false not-committed : false | [package : area, start : start, finish : finish, installs : installs, after : after, started : started, finished : finished, room : room, fastest : fastest, slowest : slowest, construction-package : construction-package, crew : crew, crew-size : crew-size, cost : cost, not-before : not-before, due : due, hours : hours, owner : owner, committed : committed, not-committed : not-committed]]
-- an activity is a package whose dates the schedule works out (CPM): how many working days it takes and what it
-- follows; it starts as soon as they let it (and no earlier than not-before, or the first date the plan knows). due
-- is the day it must finish by: later than that is negative float, and said. Everything a package takes, it takes.
activity : [area days installs : [] after : [] started : false finished : false room : 500 fastest : false slowest : false construction-package : false crew : false crew-size : 1 cost : false not-before : false due : false hours : false owner : false committed : false not-committed : false | [package : area, start : false, finish : false, days : days, installs : installs, after : after, started : started, finished : finished, room : room, fastest : fastest, slowest : slowest, construction-package : construction-package, crew : crew, crew-size : crew-size, cost : cost, not-before : not-before, due : due, hours : hours, owner : owner, committed : committed, not-committed : not-committed]]
-- what a crew costs an hour, each person (HardDollar's and Cleopatra's labour rates): a package whose crew has a rate
-- and no cost of its own is costed from its crew, crew size, hours a day and working days, so the schedule and the
-- estimate are one: a package that takes longer costs more, in the plan and in every forecast run
crew-rate : [crew rate low : false high : false source : false limit : false | [crew-rate : crew, rate : rate, low : low, high : high, source : source, limit : limit]]
-- a clash reviewed and accepted (Navisworks' Approved), with why: approve-clash [valve, frame, "it sits in a cut-out"]
approve-clash : [a b why | [clash-ok : a, b : b, why : why]]
-- a saved viewpoint with a note (Navisworks' viewpoints and comments): where the eye is, what it looks at, how much
-- it takes in (the height of the view, in mm)
viewpoint : [name look from size : 1000 note : false | [viewpoint : name, look : look, from : from, size : size, note : note]]
-- a label: words that float in the view and always face you (a chart's title, a room's name, a note on site). at is
-- where it stands, [x, y, z] in mm, y up; size is the height of its letters in mm; colour, left out, is the view's
-- ink (dark on a light backdrop, light on a dark one, as is a colour that would vanish into the backdrop). anchor
-- says which part of the words sits on the point:
-- "centre", "left" (they start there), "right" (they end there), "bottom" (they stand on it) or "top" (they hang
-- under it). It is written at the top level or in an assembly, and it can't be picked: it says, it isn't built.
label : [text at size : 300 colour : false anchor : "centre" | [label : text, at : at, size : size, colour : colour, anchor : anchor]]
-- a milestone: a moment the plan reaches (roof on, energized), its day worked out from what it follows; a diamond
milestone : [area after : [] due : false not-before : false owner : false committed : false not-committed : false | [package : area, start : false, finish : false, days : 1, after : after, due : due, not-before : not-before, milestone : true, installs : [], started : false, finished : false, room : 500, fastest : false, slowest : false, construction-package : false, crew : false, crew-size : 1, cost : false, hours : false, owner : owner, committed : committed, not-committed : not-committed]]
-- the working calendar: Monday to Friday, less the holidays listed: calendar [[2027-07-01, 2027-08-02]]; week : 6
-- works Saturdays too, week : 7 every day (a shutdown, round the clock)
calendar : [holidays week : 5 | [calendar : "work", holidays : holidays, week : week]]
-- cost: what the work itself costs (crews, equipment, materials by the day), beside the parts it installs: a number,
-- or [low, likely, high]
-- crew names the trade that does it ("framers") and crew-size how many are on site each working day; the Gantt then
-- shows the people on site day by day, crew by crew
-- In AWP terms a package is an installation work package (IWP): one crew's week or two of work. Its area is the
-- construction work area (CWA) it is in, and construction-package names the construction work package (CWP), one
-- discipline's scope in that area, that it belongs to: construction-package : "CWP-2.1 structure".
-- fastest and slowest: how few and how many working days it could take (the plan's own length is the likely one).
-- Left out, the forecast assumes a little faster and rather slower than planned, and says so.
-- what a package waits for. In after : [groundworks] it starts once groundworks has finished. starts-with lets two run
-- together (it starts once the other has started); finishes-with ties their ends (it finishes once the other has);
-- days-after waits that many working days more after the other finishes (concrete curing, paint drying). starts-with
-- and finishes-with take a wait too: starts-with [walls, 2].
starts-with : [work | [link : "start to start", work : work]]
finishes-with : [work | [link : "finish to finish", work : work]]
-- finishes-after-start: it can't finish until the other has started (start to finish, as P6 has it)
finishes-after-start : [work | [link : "start to finish", work : work]]
days-after : [work days | [link : "finish to start", work : work, lag : days]]
-- a gate: something that must be true before work can go on (drawings issued, steel on site), and the day it is due
gate : [what by passed : false | [gate : what, by : by, passed : passed, kind : "constraint"]]
-- the constraints of Advanced Work Packaging, each a gate of its own kind: an engineering package (EWP: the drawings and
-- specifications a crew needs, issued for construction), a procurement package (PWP: the materials, on site), a permit,
-- and access (scaffold, cranes, the area handed over). A package that waits on one cannot be released to the field
-- until it is cleared.
engineering-package : [what by passed : false | [gate : what, by : by, passed : passed, kind : "engineering"]]
procurement-package : [what by passed : false | [gate : what, by : by, passed : passed, kind : "procurement"]]
permit : [what by passed : false | [gate : what, by : by, passed : passed, kind : "permit"]]
access : [what by passed : false | [gate : what, by : by, passed : passed, kind : "access"]]

-- events: what the model does while it is played (the Play button). on-click takes a component and an action; on-key
-- takes a key ("ArrowLeft", "a", "Space") and an action; when takes a test, a word of how things stand now, and an
-- action to do each time the test becomes true. An action is one of the words below, or a list of them.
on-click : [component action | [event : "click", component : component, action : action]]
on-key : [key action | [event : "key", key : key, action : action]]
when : [test action | [event : "when", test : test, action : action]]
-- actions: move a joint to a value over some seconds; nudge it on by an amount from wherever it is, as far as its
-- limits; toggle it between two values; release it back to the motion animate gives it; play a tone (its pitch in hertz)
-- or a ready-made sound ("click", "bell", "beep", "thud"); increase or decrease a number the model keeps by one, or
-- put a value in it
move : [joint to over : 0.5 | [action : "move", joint : joint, to : to, over : over]]
toggle : [joint one other over : 0.5 | [action : "toggle", joint : joint, one : one, other : other, over : over]]
nudge : [joint by over : 0.2 | [action : "nudge", joint : joint, by : by, over : over]]
release : [joint | [action : "release", joint : joint]]
tone : [pitch length : 0.15 | [action : "tone", pitch : pitch, length : length]]
sound : [name | [action : "sound", name : name]]
increase : [counter | [action : "increase", counter : counter, by : 1]]
decrease : [counter | [action : "increase", counter : counter, by : -1]]
put : [counter value | [action : "put", counter : counter, value : value]]
-- a number the model keeps while it plays: in an assembly, opened : counter 0. A test reads it as now opened.
counter : [start | [kept : start]]

-- checks: each says where it stands, and one that has not been run has not passed. Give it what it checks and whether
-- that holds (true or false), or leave the second out (not checked), or say not-applicable, analysis-needed,
-- analysis-done or inconclusive.
check : [what passed : "not checked" | [check : what, passed : passed]]
-- the model's own record of what changed, newest first, kept in the code like everything else: what, the day, who,
-- why, and the estimate and the finish as they stood after it (Record a change, in the code menu, writes these)
change : [what on : false by : false why : false estimate : false finish : false | [change : what, on : on, by : by, why : why, estimate : estimate, finish : finish]]
not-applicable : "not applicable"
analysis-needed : "analysis needed"
analysis-done : "analysis done"
inconclusive : "analysis inconclusive"
-- requirements, the systems engineer's way: one thing that must hold, where it comes from (an act, a code and its
-- clause, the owner's standard), how it is verified (analysis, inspection, test or demonstration), and the model's own
-- numbers against it. have must be at least need, or with at-most : true no more than it. need can be a rule worked
-- out from what the model measures (basis): need : [workers | toilets-for workers], basis : peak-workers. applies names
-- the components it is about, so one not met lights them in the view; from traces it to the need it serves. A
-- requirement is never met by the model changing itself: it is flagged, and a person decides.
requirement : [id what source : false need : false have : false basis : false at-most : false unit : false verify : "analysis" applies : [] from : false passed : "not checked" note : false | [requirement : id, what : what, source : source, need : need, have : have, basis : basis, at-most : at-most, unit : unit, verify : verify, applies : applies, from : from, passed : passed, note : note]]
-- what the model measures for a requirement, once it is built and its plan laid out: the most people on site on any
-- day (from the crews of the schedule), how many components, their footprint in square metres, the clear gap between
-- two sets of components in mm (as they stand now, joints and all), and how high the highest reaches in mm
peak-workers : [measure : "peak workers"]
count-of : [things | [measure : "count", of : things]]
plan-area : [things | [measure : "plan area", of : things]]
gap-between : [a b | [measure : "gap", of : a, to : b]]
top-of : [things | [measure : "top", of : things]]

-- estimating: what a part costs, by how much of it there is. Give a part a price, and the quantity is measured off the
-- model each time it is built: its volume; its area as one face (of a wall, a slab, a roof or a pane: half its surface,
-- or exactly the volume over a thickness you give, per-square-metre [85, thickness : 400]); its length (the longest
-- side); its mass; or one for each placed.
-- A part with no price is listed as not priced, never as costing nothing. allowance adds a sum for what is not drawn
-- (design fees, a crane); markup adds a percentage of all that comes above it (contingency, overheads).
per-cubic-metre : [cost low : false high : false source : false | [rate : cost, unit : "m³", low : low, high : high, source : source]]
per-square-metre : [cost thickness : false low : false high : false source : false | [rate : cost, unit : "m²", thickness : thickness, low : low, high : high, source : source]]
per-metre : [cost low : false high : false source : false | [rate : cost, unit : "m", low : low, high : high, source : source]]
per-kilogram : [cost density : 7850 low : false high : false source : false | [rate : cost, unit : "kg", density : density, low : low, high : high, source : source]]
per-piece : [cost count : 1 low : false high : false source : false | [rate : cost, unit : "piece", count : count, low : low, high : high, source : source]]   -- count: pieces in one part (52 panels drawn as one)
-- risks and opportunities: what might happen, how likely (0 to 1), and what it would cost (a number, or [low, high])
-- and how many working days it would add; on names the package it would hit. An opportunity saves.
-- the risk register (Active Risk Manager's): who owns it, whether it is open, what causes it and what it does, and how
-- it is being dealt with. A mitigation is what the risk becomes once the plan to treat it is in hand (its chance, cost
-- and days then), and what that costs to do; the forecast uses the risk as mitigated and counts the spend.
risk : [what chance cost : 0 days : 0 on : false owner : false status : "open" cause : false effect : false mitigation : false | [risk : what, chance : chance, cost : cost, days : days, on : on, owner : owner, status : status, cause : cause, effect : effect, mitigation : mitigation]]
opportunity : [what chance cost : 0 days : 0 on : false owner : false status : "open" cause : false effect : false mitigation : false | [risk : what, chance : chance, cost : cost, days : days, on : on, saves : true, owner : owner, status : status, cause : cause, effect : effect, mitigation : mitigation]]
mitigate : [action chance cost : 0 days : 0 spend : 0 by : false | [mitigate : action, chance : chance, cost : cost, days : days, spend : spend, by : by]]
-- accountability: who may approve how much without asking (an authority limit), and who signs for anything above it
authority : [role limit above : false | [authority : role, limit : limit, above : above]]
-- a stage decision on the record: the stage, go, hold or recycle, who decided, the day, and why
decision : [stage verdict by : false on : false why : false | [decision : stage, verdict : verdict, by : by, on : on, why : why]]
-- an action: one owner, a day it is due, done or not
action-item : [what owner : false due : false done : false | [action-item : what, owner : owner, due : due, done : done]]
-- a planning session on the record: the room, the day, how many took part, the changes it made, the work committed,
-- and the percent of last session's commitments done (written by TaskIAP Interactive Planning when its changes go back)
planning-session : [room day people : 0 changes : 0 committed : 0 ppc : false | [planning-session : room, day : day, people : people, changes : changes, committed : committed, ppc : ppc]]
allowance : [what amount low : false high : false source : false | [allowance : what, amount : amount, low : low, high : high, source : source]]
-- any rate or allowance can be a range: low and high, the given amount being the likely one (a plain number is low and
-- high at once). source says what the number rests on: "vendor quote", "historical", "published", "judgment".
markup : [what percent low : false high : false | [markup : what, percent : percent, low : low, high : high]]
-- a driver: something that acts on many packages at once, the same way in any one run (a wet summer slows all the
-- work on the water, and every vessel stays on hire longer). stretch is [low, likely, high] times as long and as
-- costly; on lists the packages it acts on (all of them when left out).
driver : [what stretch on : false chance : 1 | [driver : what, stretch : stretch, on : on, chance : chance]]
-- chance: how likely it is to act at all in a run (a risk that, if it comes, slows everything it touches)
currency : [symbol | [currency : symbol]]

-- the model's own light: the sun, this high above the ground and this far around from the front (Z) towards X, in
-- degrees. While the model is open the view is lit from there, and parts shade each other.
-- the model's one place on Earth (GIS, light): latitude and longitude in degrees, and the compass bearing its plan's
-- north (-Z, up the page in plan) points to. Everything else stays in local millimetres; the map and the sun come from it
anchor : [latitude longitude turn : 0 | [anchor : "geo", latitude : latitude, longitude : longitude, turn : turn]]
-- a storey (BIM): its name and the height of its floor above the origin, in millimetres. Each component belongs to
-- the storey its bottom sits on; the IFC export and the BIM screen group by them
storey : [title elevation | [storey : title, elevation : elevation]]
-- the lot (GIS): its corners as [latitude, longitude], in order round, and how far in from its edges the building must
-- keep, in millimetres. The Site screen draws it and checks each component's footprint against it
site-boundary : [corners setback : 0 | [boundary : "site", corners : corners, setback : setback]]
light : [height : 60 around : 40 colour : false strength : false shadows : true | [light : "sun", height : height, around : around, colour : colour, strength : strength, shadows : shadows]]

-- angles
radians : [degrees | degrees * pi / 180]
degrees : [radians | radians * 180 / pi]

-- points on a sketch are [x, y]. A direction is a step one long, at an angle in degrees round from x.
direction : [angle | [radians angle cos, radians angle sin]]
-- from a point, this far in a direction
along : [from direction distance | [from @ 1 + (direction @ 1 * distance), from @ 2 + (direction @ 2 * distance)]]
-- halfway between two points
middle : [a b | [a @ 1 + (b @ 1) / 2, a @ 2 + (b @ 2) / 2]]
-- how far it is from one point to another
span : [a b |
  wide : b @ 1 - (a @ 1)
  high : b @ 2 - (a @ 2)
  wide * wide + (high * high) sqrt
]
-- the angle of the line from one point to another, in degrees round from x
angle : [a b | degrees (b @ 2 - (a @ 2) atan2 (b @ 1 - (a @ 1)))]

-- two more shapes, worked out point by point
-- a star: this many points, out to one radius and in to another
star : [points outer inner at : [0, 0] turn : 0 | poly (range (points * 2) collect [corner |
  reach : corner % 2 = 1 [outer] else [inner]
  around : corner - 1 * 180 / points + 90 + turn
  [at @ 1 + (reach * (radians around cos)), at @ 2 + (reach * (radians around sin))]
])]
-- an ellipse, this wide and this high
ellipse : [width height at : [0, 0] turn : 0 | poly (range 48 collect [step |
  around : step - 1 * 7.5
  along : width / 2 * (radians around cos)
  across : height / 2 * (radians around sin)
  [at @ 1 + (along * (radians turn cos)) - (across * (radians turn sin)), at @ 2 + (along * (radians turn sin)) + (across * (radians turn cos))]
])]

-- places for holes and copies: lists of sketch points
-- a grid of points, this many across and up and this far apart, centred on a point
grid : [columns rows across up at : [0, 0] |
  range (columns * rows) collect [number |
    column : number - 1 % columns
    row : number - 1 / columns floor
    [at @ 1 + (column - (columns - 1 / 2) * across), at @ 2 + (row - (rows - 1 / 2) * up)]
  ]
]
-- points spaced evenly round a circle, the first at an angle round from x
ring : [count radius at : [0, 0] start : 0 |
  range count collect [number |
    turn : number - 1 * 360 / count + start
    [at @ 1 + (radius * (radians turn cos)), at @ 2 + (radius * (radians turn sin))]
  ]
]

-- ready-made solids. Corners are [x, y, z].
-- a solid block between two opposite corners
block : [from to | extrude [rect [to @ 1 - (from @ 1), to @ 3 - (from @ 3), at : [from @ 1 + (to @ 1) / 2, 0 - (from @ 3 + (to @ 3) / 2)]], to @ 2 - (from @ 2), on : top + (from @ 2)]]
-- four walls round the box between two corners, open above and below
walls : [from to thickness |
  outside : rect [to @ 1 - (from @ 1), to @ 3 - (from @ 3), at : [from @ 1 + (to @ 1) / 2, 0 - (from @ 3 + (to @ 3) / 2)]]
  inside : rect [to @ 1 - (from @ 1) - (2 * thickness), to @ 3 - (from @ 3) - (2 * thickness), at : [from @ 1 + (to @ 1) / 2, 0 - (from @ 3 + (to @ 3) / 2)]]
  extrude [outside - inside, to @ 2 - (from @ 2), on : top + (from @ 2)]
]
-- a flat bar with round ends from one sketch point to another, this wide and this thick, centred on its plane
bar : [from to width thickness on : front | extrude [slot [span [from, to], width, at : middle [from, to], turn : angle [from, to]], thickness, on : on, centred : true]]
`;

// every word the vocabulary defines (and the three host words), for completion in the editor; the internal records
// (plane, sketch-shape) are left out
export const VOCABULARY_WORDS = [...VOCABULARY.matchAll(/^([a-z][\w-]*)\s*:/gm)].map(m => m[1]).filter(w => w !== "plane" && w !== "sketch-shape").concat(["part", "assembly", "add", "reference"]);

// each word's inputs, with their defaults, as the vocabulary writes them: extrude → "shape, depth, on : top, ..."
export const SIGNATURES = Object.fromEntries([...VOCABULARY.matchAll(/^([a-z][\w-]*)\s*:\s*\[([^|\]]*(?:\[[^\]]*\][^|\]]*)*)\|/gm)]
  .map(m => [m[1], (m[2].trim().match(/[a-z][\w-]*(?:\s*:\s*(?:\[[^\]]*\]|"[^"]*"|[^\s\]]+))?/g) || []).filter(i => !/^(mid|direction-2|count-2|spacing-2)\b/.test(i)).join(", ")]));

// where a check can stand, in the order they are counted: the words are never merged, and not checked is never passed
// the measures a requirement can take of the built model, and the ways one is verified (the systems engineer's four,
// and review for a need that is met when everything beneath it is)
const REQ_MEASURES = ["peak workers", "count", "plan area", "gap", "top"], REQ_VERIFY = ["analysis", "inspection", "test", "demonstration", "review"];
// the nearest of some words to one written, if it is near enough to be a slip (at most a third of it changed)
function nearestWord(w, words) {
  const d = (a, b) => { const m = a.length, n = b.length, row = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { let prev = row[0]; row[0] = i; for (let j = 1; j <= n; j++) { const t = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } } return row[n]; };
  let best = null, bd = Infinity; for (const x of words) { const k = d(String(w).toLowerCase(), String(x).toLowerCase()); if (k < bd) { bd = k; best = x; } }
  return best != null && bd > 0 && bd <= Math.max(1, Math.floor(String(w).length / 3)) ? best : null;
}
export const CHECK_STATUSES = ["checked, failed", "analysis inconclusive", "analysis needed", "not checked", "checked, passed", "analysis done", "not applicable"];

// ---- reading Sprout values from JavaScript
const UNSET_CHECK = v => v === undefined || (window.Sprout3 && v === window.Sprout3.UNSET);
function field(v, name) {
  if (!v || typeof v !== "object" || typeof v.field !== "function") return undefined;
  const x = v.field(name); return UNSET_CHECK(x) ? undefined : x;
}
// a list: a cell of parts with no named fields (a record, such as a line or a feature, has fields)
const isList = v => v && typeof v === "object" && window.Sprout3.isCell(v) && window.Sprout3.fieldsOf(v).size === 0 && window.Sprout3.partsOf(v).length > 0;
const parts = v => window.Sprout3.partsOf(v);
// a number an input needs. An input left out arrives as false (the word's default), so that is said as missing; a
// number written in quotes is text, and said so; a sum that went wrong (0 / 0) is not a number either
function num(v, what) {
  if (typeof v === "number" && isFinite(v)) return v;
  if (v === false || v === undefined) throw Object.assign(new Error(`${what} is missing (a number)`), { missing: true });
  if (typeof v === "number") throw new Error(`${what} should be a number, not ${v} (a division by 0?)`);
  throw new Error(`${what} should be a number, not ${describe(v)}${typeof v === "string" && v.trim() && !isNaN(+v) ? ": take the quotes off" : ""}`);
}
function point(v, n, what) {
  if (v && typeof v === "object" && "x" in v && "y" in v && !window.Sprout3.isCell(v)) return [v.x, v.y].concat(n === 3 ? [v.z || 0] : []);   // an AxB pair
  // a point is a list of numbers; anything else (a word, text, one number on its own) is said plainly, not as a crash
  if (!(v && typeof v === "object" && window.Sprout3.isCell(v))) throw Object.assign(new Error(`${what} should be a point, ${n === 3 ? "[x, y, z]" : "[x, y]"}, not ${v === false || v === undefined ? "nothing" : describe(v)}`), { missing: v === false || v === undefined });
  const p = parts(v).map((x, i) => num(x, `${what}'s ${"xyz"[i]}`));
  while (p.length < n) p.push(0);
  return p.slice(0, n);
}
// a value as a message shows it: text in its quotes, so "5" and 5, or "top" and top, are not mistaken for each other
// (Print it and Inspect show values as Sprout prints them: formatted)
function describe(v) { return typeof v === "string" ? JSON.stringify(v) : formatted(v); }
function formatted(v) { try { return window.Sprout3.format(v); } catch (e) { return String(v); } }
function colour(v) {
  if (typeof v === "string") return v;
  if (v && typeof v === "object" && "r" in v && "g" in v && "b" in v) return "#" + [v.r, v.g, v.b].map(c => Math.round(c).toString(16).padStart(2, "0")).join("");
  return null;
}
function direction(v) { return typeof v === "string" ? v : point(v, 3, "a direction"); }
// keyframes as a motion: the value at a time, eased between the frames either side of it, going round again at the end
function keyframed(frames, smooth, repeat) {
  const end = frames[frames.length - 1][0], start = frames[0][0];
  return time => {
    let t = repeat && end > start ? start + ((time - start) % (end - start) + (end - start)) % (end - start) : Math.max(start, Math.min(end, time)), i = 1;
    while (i < frames.length - 1 && frames[i][0] < t) i++;
    const [t0, v0] = frames[i - 1], [t1, v1] = frames[i]; let u = t1 > t0 ? Math.max(0, Math.min(1, (t - t0) / (t1 - t0))) : 1;
    if (smooth) u = u * u * (3 - 2 * u);
    return v0 + (v1 - v0) * u;
  };
}
// a Sprout record as a plain object of numbers, text and true or false (a specification); null for anything else
function plain(v) {
  if (!v || typeof v !== "object" || typeof v.field !== "function") return null;
  const o = {}; let any = false;
  for (const [k, x] of window.Sprout3.fieldsOf(v)) { o[k] = typeof x === "number" || typeof x === "string" || typeof x === "boolean" ? x : colour(x) || describe(x); any = true; }
  return any ? o : null;
}

// ---- where each field is defined: running cells don't carry lines, but the parse tree does. Each cell literal is
// indexed by its field names; a running cell is matched to its literal by the same names, in order (a cell made by a
// function, such as both wheels from one wheel cell, matches the one literal they share).
// the index of a source's cells (which field is on which line) depends on the text alone: kept for the last text, so
// a rebuild of the same code doesn't parse it a second time
let lastIndex = { src: null, index: null };
function lineIndex(src) {
  if (lastIndex.src === src) return linesFrom(lastIndex.index);
  const index = new Map();
  const walk = (node, ownerLine) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { let line = ownerLine; for (const n of node) { if (n && n.line) line = n.line; walk(n, line); } return; }
    if (node.type === "cell") {
      const binds = (node.items || []).filter(i => i && i.type === "bind");
      if (binds.length) { const key = binds.map(b => b.name).join("|"); if (!index.has(key)) index.set(key, []); index.get(key).push({ owner: ownerLine, lines: new Map(binds.map(b => [b.name, b.line])) }); }
    }
    for (const k in node) if (k !== "line") walk(node[k], node.line || ownerLine);
  };
  try { walk(window.Sprout3.parse(src), 1); } catch (e) {}
  lastIndex = { src, index };
  return linesFrom(index);
}
function linesFrom(index) {
  const used = new Map();
  // the lines of a running cell's fields, and the line it was written on
  return cell => {
    const names = typeof cell.fieldNames === "function" ? cell.fieldNames() : [...window.Sprout3.fieldsOf(cell).keys()];
    const found = index.get(names.join("|")); if (!found) return { owner: 0, lines: new Map() };
    if (found.length === 1) return found[0];
    const n = used.get(found) || 0; used.set(found, n + 1); return found[Math.min(n, found.length - 1)];
  };
}
// ---- where each name is defined: Sprout's cells don't carry their fields' lines, so read them from the text
function lineFinder(src) {
  const lines = src.split("\n");
  // the first line at or after `from` that defines `name` (as `name :`), indented by at least `indent`
  return (name, from = 0, indent = 0) => {
    const re = new RegExp("^(\\s*)" + name.replace(/[-]/g, "\\-") + "\\s*:(?!\\S)");
    for (let i = from; i < lines.length; i++) { const m = re.exec(lines[i]); if (m && m[1].length >= indent) return i + 1; }
    return 0;
  };
}
// the top-level names, with their lines, for the values shown at the ends of lines and the design parameters
export function topNames(src) {
  const out = [];
  src.split("\n").forEach((l, i) => { const m = /^([a-z][\w-]*)\s*:(?!\S)/i.exec(l); if (m) out.push({ name: m[1], line: i + 1 }); });
  return out;
}

// a value printed only so deep and so long: a package's after list holds packages whose after lists hold packages…,
// so printing it whole grows with the whole plan. Deeper than `depth`, a record is […] and a long list is cut, said so.
function brief(v, depth = 3, budget = { left: 4000 }) {
  const Sp = window.Sprout3;
  if (!(v && typeof v === "object" && Sp.isCell(v))) { const t = formatted(v); budget.left -= t.length; return t; }
  if (depth <= 0 || budget.left <= 0) return "[…]";
  let fields, items; try { fields = [...Sp.fieldsOf(v)]; items = Sp.partsOf(v); } catch (e) { return formatted(v); }
  if (!fields.length && !items.length) return formatted(v);
  const out = [];
  for (const [k, x] of fields) { if (budget.left <= 0 || out.length >= 24) { out.push("…"); break; } out.push(`${k} : ${brief(x, depth - 1, budget)}`); }
  for (let i = 0; i < items.length; i++) { if (budget.left <= 0 || out.length >= 24) { out.push(`… ${items.length - i} more`); break; } out.push(brief(items[i], depth - 1, budget)); }
  return `[${out.join(", ")}]`;
}
// ---- Print it and Inspect (Smalltalk's): any expression worked out in the model's own terms, its names and the
// vocabulary, with parts and assemblies read as the records they are written as (no geometry is built). Returns the
// value as Sprout prints it, and its fields when it has any, each printed, for an inspector to show and open further.
let evalImage = null;
export function evalSprout(src, expr) {
  if(currentSource(src)) return inspectCurrent(src,expr);
  const Sprout = S();
  if (!vocabulary) vocabulary = Sprout.load(VOCABULARY + RATE_LIBRARY, { host: { part: new Sprout.Native("part", n => partNow(n)) } });
  const words = Object.fromEntries(Sprout.fieldsOf(vocabulary));
  const asRecord = kind => new Sprout.Native(kind, title => new Sprout.Native(kind, cell => { const f = new Map(Sprout.fieldsOf(cell)); f.set(kind, String(title)); return Sprout.valueCellOf([], f); }));
  const host = { ...words, ...(outside.loaded || {}), part: asRecord("part"), assembly: asRecord("assembly"), add: new Sprout.Native("add", p => p), reference: new Sprout.Native("reference", n => Sprout.valueCellOf([], new Map([["reference", String(n)]]))) };
  // the model is loaded once for each version of its text (the image), and each expression is a small program of its own
  // with the model's top-level names in reach: a workspace against the image, not the whole model again per question
  if (!evalImage || evalImage.src !== src) { const file = Sprout.load(src, { host }); evalImage = { src, names: Object.fromEntries(Sprout.fieldsOf(file)) }; }
  // the model's names are lent to Sprout's globals for this one expression and taken back after, so they never leak into
  // a later program (where a mistyped word must still be unknown, not quietly some old value)
  const G = Sprout.globals, lent = Object.keys(evalImage.names).filter(k => !(k in G)), was = Object.fromEntries(Object.keys(evalImage.names).filter(k => k in G).map(k => [k, G[k]]));
  let v; try { v = new Map(Sprout.fieldsOf(Sprout.load(`print-it : ${expr}\n`, { host: { ...host, ...evalImage.names } }))).get("print-it"); }
  finally { for (const k of lent) delete G[k]; Object.assign(G, was); }
  let fields = []; try { if (v && typeof v === "object" && Sprout.isCell(v)) fields = [...Sprout.fieldsOf(v)].map(([k, x]) => ({ name: k, text: brief(x, 2) })); } catch (e) {}
  let items = []; try { if (v && typeof v === "object" && Sprout.isCell(v)) items = Sprout.partsOf(v).slice(0, 50).map(x => brief(x, 2)); } catch (e) {}
  return { text: brief(v, 3), kind: v === null || v === undefined ? "nothing" : typeof v === "object" ? (fields.length ? "record" : items.length ? "list" : "value") : typeof v, fields, items };
}

// ---- building: runs the program with the vocabulary and three host words (part, assembly, add)
let vocabulary = null;
// outside files (outside.js) by their bare names: their cells as Sprout, loaded beside the model and given to it as
// host names, so the model's own lines keep their numbers; set by the app when the model's files change
let outside = { src: "", cells: [], loaded: null };
export function setOutside(src, cells) { if (src !== outside.src) outside = { src, cells, loaded: null }; }
let LINE_NOW = 0;
let partNow = null;   // the build in hand's way of making a part, for vocabulary words that make one (bolt, nut, washer)
export function buildSprout(src, api0) {
  const api = { ...api0, setLine: n => { if (n !== null) LINE_NOW = n; api0.setLine(n); } };
  const Sprout = S(), names = topNames(src), linesOf = lineIndex(src), native = currentSource(src);
  if (!native && !vocabulary) vocabulary = Sprout.load(VOCABULARY + RATE_LIBRARY, {   // the default rates come after the words they use
    host: { part: new Sprout.Native("part", nameValue => partNow(nameValue)) } });
  const words = native ? {} : Object.fromEntries(Sprout.fieldsOf(vocabulary));
  let partLine = 0, asmRisks = [], asmDrivers = [];
  const lineOfTop = name => (names.find(n => n.name === name) || {}).line || 0;
  const pendingParts = [], made = new Map(), usedShapes = new Set();   // Sprout part value -> engine Part; shapes features used
  const hints = [], hint = (line, text) => { if (line) hints.push({ line, text }); };   // things that are probably not meant, each on its line

  // a part: a word waiting for its cell of features (`base : part "Base Plate"`, then the indented features)
  partNow = nameValue => new Sprout.Native("part", cell => {
    const name = String(nameValue), where = linesOf(cell);
    const value = Sprout.valueCellOf([], new Map([["part", name]]));
    pendingParts.push({ name, cell, value, line: where.owner, lines: where.lines });
    return value;
  });
  const part = new Sprout.Native("part", partNow);
  // a reference part: a mesh brought in from a file, by the file's name
  const reference = new Sprout.Native("reference", nameValue => {
    const name = String(nameValue), value = Sprout.valueCellOf([], new Map([["part", name]]));
    pendingParts.push({ name: name.replace(/\.[a-z0-9]+$/i, ""), cell: Sprout.valueCellOf([], new Map()), value, line: 0, lines: new Map(), reference: name });
    return value;
  });
  // an assembly: a cell of components (add) and mates
  let pendingAssembly = null;
  const assembly = new Sprout.Native("assembly", nameValue => new Sprout.Native("assembly", cell => {
    // a second assembly would quietly take the first one's place: one model, one assembly
    if (pendingAssembly) { const at = src.split("\n").map((l, i) => /^\s*[\w-]+\s*:\s*assembly\b/.test(l) ? i + 1 : 0).filter(Boolean); throw Object.assign(new Error(`a model has one assembly, and this is a second ("${nameValue}" after "${pendingAssembly.name}"): put its components in the first`), { line: at[1] || at[0] || 0 }); }
    pendingAssembly = { name: String(nameValue), cell }; return Sprout.valueCellOf([], new Map([["assembly", String(nameValue)]]));
  }));
  // a component: a part placed in the assembly; its connectors are its fields, for mates (`b pin`)
  let componentCount = 0;
  const add = new Sprout.Native("add", partValue => {
    const entry = pendingParts.find(p => p.value === partValue);
    if (!entry) {
      // said on its own line: a misspelt part (Sprout noted the miss, and gave false), a part's name in quotes, a number
      const miss = partValue === false && [...logged].reverse().find(t => /isn't a word|doesn't know/.test(t)), shown = describe(partValue);
      if (miss) throw Object.assign(new Error(`add takes a part: ${miss.replace(/^sprout: /, "").replace(/ \(line \d+\)$/, "")}`), { line: /\(line (\d+)\)/.test(miss) ? +/\(line (\d+)\)/.exec(miss)[1] : 0 });
      const at = src.split("\n").findIndex(l => l.includes(`add ${shown}`) || l.includes(`add (${shown}`)), named = typeof partValue === "string" && names.some(n => n.name === partValue.trim());
      throw Object.assign(new Error(`add takes a part, by the name it is given, not ${shown}${named ? `: write add ${partValue.trim()}, without the quotes` : ""}`), { line: at + 1 });
    }
    const id = ++componentCount, fields = new Map([["component-id", id], ["of", partValue]]);
    for (const [k] of connectorNames(entry)) fields.set(k, Sprout.valueCellOf([], new Map([["component-id", id], ["connector", k]])));
    return Sprout.valueCellOf([], fields);
  });
  // a part's connectors, read from its cell without building it yet
  function connectorNames(entry) {
    const out = [];
    for (const [k, v] of Sprout.fieldsOf(entry.cell)) if (field(v, "feature") === "connector") out.push([k, v]);
    return out;
  }

  // Sprout notes a miss (a word something doesn't know) and goes on with false: keep the notes, to name the miss when
  // it later stops the model
  const logged = [];
  Sprout.setLog(t => { logged.push(String(t)); if (logged.length > 50) logged.shift(); });
  let file, fileFields;
  try {
    if(native){
      // Canonical code already evaluated; the legacy ValueCell here is only the
      // data type the full CAD feature walker understands (no legacy parser).
      if(outside.cells.length)throw Error('Current Sprout CAD folders are not migrated yet; open the source as a single file.');
      const wrapped=new Map(),wrap=v=>{if(!v||typeof v!=='object')return v;if(wrapped.has(v))return wrapped.get(v);const out=Array.isArray(v)?Sprout.valueCellOf(v.map(wrap),new Map()):Sprout.valueCellOf([],new Map(Object.entries(v).map(([k,x])=>[k,wrap(x)])));wrapped.set(v,out);return out;};
      fileFields=new Map();
      for(const [k,v] of evaluateCurrent(src)){
        const value=wrap(v);fileFields.set(k,value);
        if(v&&typeof v==='object'&&!Array.isArray(v)){
          if(v.assembly!==undefined)throw Error('Current Sprout CAD assembly input is not migrated yet. Open legacy assembly source unchanged.');
          if(typeof v.reference==='string')pendingParts.push({name:v.reference.replace(/\.[a-z0-9]+$/i,''),cell:wrap({}),value,line:lineOfTop(k),lines:new Map(),reference:v.reference});
          else if(typeof v.part==='string'&&v.features&&typeof v.features==='object'&&!Array.isArray(v.features))pendingParts.push({name:v.part,cell:wrap(v.features),value,line:lineOfTop(k),lines:new Map(Object.keys(v.features).map(key=>[key,lineFinder(src)(key,lineOfTop(k)-1)||lineOfTop(k)]))});
        }
      }
    }else{
    let fromFiles = {};
    if (outside.cells.length) {
      // two things with one name, a file and a cell: loud, naming both
      for (const c of outside.cells) { const n = names.find(x => x.name === c.name); if (n) { const e = new Error(`two things are called ${c.name}: the file ${c.path} and line ${n.line}. Rename one (or use the file's own name for it)`); e.line = n.line; throw e; } }
      if (!outside.loaded) outside.loaded = Object.fromEntries(Sprout.fieldsOf(Sprout.load(outside.src, { host: words })));
      fromFiles = outside.loaded;
    }
    file = Sprout.load(src, { host: { ...words, ...fromFiles, part, assembly, add, reference } });
    fileFields = Sprout.fieldsOf(file);   // works every top-level field out, in order
    }
    const cal = [...fileFields].map(([, v]) => v).find(v => field(v, "calendar") === "work");
    const hol = cal && field(cal, "holidays");
    setHolidays(cal ? (isList(hol) ? parts(hol) : hol ? [hol] : []).map(d => { if (d && typeof d.days === "number") return d.days; throw new Error(`a holiday should be a date, like 2027-07-01, not ${describe(d)}`); }) : [], cal ? (w => { if (![5, 6, 7].includes(w)) throw new Error("a working week is 5 (Monday to Friday), 6 (to Saturday) or 7 days"); return w; })(field(cal, "week")) : 5);
  }
  catch (e) { if (e.line === undefined) e.line = 0; throw e; }

  // what a part is made from, as text: the same text on the same lines means the same part. Every shape it meets is
  // noted (a kept part still uses its shapes). A value that is a word, not data, cannot be told apart: no key.
  const NO_KEY = {};
  const partKey = (entry, color, from) => {
    const shapes = [], seen = new Set();
    const text = v => {
      if (typeof v === "number" || typeof v === "boolean" || v === undefined || v === null) return String(v);
      if (typeof v === "string") return JSON.stringify(v);
      if (typeof v !== "object") throw NO_KEY;
      if (typeof v.days === "number") return "d" + v.days;
      if ("r" in v && "g" in v && "b" in v && typeof v.field !== "function") return colour(v);
      const kind = v.constructor ? v.constructor.name : "";
      // data is a record or a list, written out or worked out by a cell that takes no inputs; a word with inputs is not
      const data = v instanceof Sprout.ValueCell || /List|Column|Range/.test(kind) || (v.shape && v.shape.names && v.shape.names.length === 0);
      if (!data) throw NO_KEY;
      if (seen.has(v)) return "@";   // the same value met again inside itself
      seen.add(v);
      const fields = [...Sprout.fieldsOf(v)]; if (fields.some(([k]) => k === "pieces")) shapes.push(v);
      // a plane or a shape carries its own + and -, words of the vocabulary that are the same for every one of them
      const out = "[" + parts(v).map(text).join(",") + (fields.length ? "|" + fields.filter(([k]) => k !== "+" && k !== "-").map(([k, x]) => k + ":" + text(x)).join(",") : "") + "]";
      seen.delete(v); return out;
    };
    // its lines counted from the part's own line, so a line put in or taken out above it (a new number at the top of the
    // file) moves the part rather than building it again: the build shifts its rows and notes by as many lines
    try { return { key: [entry.name, color, [...entry.lines].map(([k, l]) => k + ":" + (l - entry.line)).join(), from.sketches, [...Sprout.fieldsOf(entry.cell)].map(([k, v]) => k + "=" + text(v)).join(";")].join("\u00a7"), shapes }; }
    catch (e) { if (e === NO_KEY) return null; throw e; }
  };

  // a part made by a word of the vocabulary (a bolt) belongs to the line that named it
  for (const e of pendingParts) if (!e.line) { const hit = [...fileFields].find(([, v]) => v === e.value); if (hit) e.line = lineOfTop(hit[0]); }
  // two slips a newcomer makes at the top level, each of which builds nothing and would otherwise say nothing: a
  // feature written outside any part, and a part with no features indented under it
  const inParts = new Set(); for (const e of pendingParts) for (const [, x] of Sprout.fieldsOf(e.cell)) inParts.add(x);
  for (const [k, v] of fileFields) {
    const f = field(v, "feature");
    if (typeof f === "string" && f !== "connector" && !inParts.has(v)) hint(lineOfTop(k), `${/^[aeiou]/.test(f) ? "an" : "a"} ${f} is made in a part: indent it under one, such as  thing : part "Thing"`);
    else if (v instanceof Sprout.Native && (v.name === "part" || v.name === "assembly")) hint(lineOfTop(k), v.name === "part" ? "this part has nothing in it: its features go on the lines under it, indented" : "this assembly has nothing in it: its components go on the lines under it, indented (c1 : add a-part)");
  }
  // habits from other languages, which Sprout reads as something else without a word, each said on its line: a //
  // comment, a name given its value with =, a ; at a line's end, and arithmetic read as if * came before +
  src.split("\n").forEach((raw, i) => {
    const l = raw.replace(/"(?:[^"\\]|\\.)*"/g, '""'), code = l.replace(/--.*$/, ""), top = /^\S/.test(code);
    if (/^\s*\/\//.test(l)) hint(i + 1, "a comment starts with --, not //");
    else if (top && /^[a-z][\w-]*\s*=(?!=)/i.test(code)) hint(i + 1, `a name is given its value with a colon: ${code.trim().replace(/\s*=\s*/, " : ")}`);
    else if (/;\s*$/.test(code)) hint(i + 1, "Sprout needs no ; at the end of a line");
    else if (top) {
      // only sums written out in numbers, as from a calculator (10 + 2 * 3): with names (steps - 1 * going) left to right
      // is the Sprout way and meant, and brackets of any kind mean the order is chosen already
      const m = /^[a-z][\w-]*\s*:\s*([^[\]()"]+)$/i.exec(code.trimEnd()), x = m && m[1].trim(), at = x ? x.search(/(^|\s)[\d.]+\s[+-]\s+[\d.]+\s*[*/]\s/) : -1;
      if (at >= 0) { const op = x.slice(at).search(/[*/]/) + at; hint(i + 1, `Sprout works left to right: this is (${x.slice(0, op).trim()}) ${x.slice(op)}. Brackets if that isn't meant`); }
    }
  });

  // ---- the parts, each feature in the order written
  for (const entry of pendingParts) {
    partLine = entry.line; api.setLine(partLine);
    const said = colour(field(entry.cell, "colour")) || colour(field(entry.cell, "color")), color = said && typeof CSS !== "undefined" && CSS.supports && !CSS.supports("color", said) ? null : said;
    const P = api.Part(entry.name, { color }), built = new Map();
    made.set(entry.value, P);
    // a part whose cell works out to exactly what it did last time, on the same lines, is taken as it stood
    const from = api.mark ? api.mark() : null, keyed = from && !entry.reference ? partKey(entry, color, from) : null, kept = keyed && api.kept(keyed.key);
    if (kept) {
      api.reuse(P, kept); for (const s of keyed.shapes) usedShapes.add(s); hints.push(...kept.hints);
      for (const k of ["kind", "tag", "spec", "saysLine", "price", "source", "sourceLine"]) if (kept.says && kept.says[k] !== undefined) P[k] = kept.says[k];
      continue;
    }
    const hintsFrom = hints.length;
    // a colour the view can't paint falls back to the palette's; say so on its line, with how one is written
    if (said && !color) hint(entry.lines.get("colour") || entry.lines.get("color") || entry.line, `"${said}" isn't a colour: write one as #8d949c, or a name such as "steelblue"`);
    if (entry.reference) {
      const mesh = api.reference ? api.reference(entry.reference) : null;
      if (!mesh) throw Object.assign(new Error(`there is no file called ${entry.reference} here: bring it in again with Import`), { line: entry.line });
      P.kind = "reference"; P.color = P.color || "#9aa3ad"; P.imported(mesh, entry.reference).code = entry.reference; continue;
    }
    for (const [fname, v] of Sprout.fieldsOf(entry.cell)) {
      if (fname === "colour" || fname === "color") continue;
      const fline = entry.lines.get(fname) || partLine;
      // what the part is, beside its shape: a kind ("valve"), a tag ("V-102") and a specification (a record of ratings)
      if ((fname === "kind" || fname === "tag") && typeof v === "string") { P[fname] = v; P.saysLine = P.saysLine || fline; continue; }
      // where a library part came from (BASIS): "library: std-valves rev C, gate-valve"
      if (fname === "source" && typeof v === "string") { P.source = v; P.sourceLine = fline; continue; }
      if (fname === "spec" && !field(v, "feature") && plain(v)) { P.spec = plain(v); P.saysLine = P.saysLine || fline; continue; }
      if (fname === "price" || (field(v, "rate") !== undefined && field(v, "unit") !== undefined)) {
        const rate = field(v, "rate"), unit = field(v, "unit"), density = field(v, "density"), thick = field(v, "thickness"), count = field(v, "count");
        if (typeof rate !== "number" || typeof unit !== "string") throw Object.assign(new Error("a price is a rate and what it is per: price : per-cubic-metre 180"), { line: fline });
        const lo = field(v, "low"), hi = field(v, "high"), src = field(v, "source");
        P.price = { low: typeof lo === "number" ? Math.min(lo, rate) : rate, high: typeof hi === "number" ? Math.max(hi, rate) : rate, source: typeof src === "string" ? src : null, rate, unit, density: typeof density === "number" ? density : null, thickness: typeof thick === "number" && thick > 0 ? thick : null, count: typeof count === "number" && count > 0 ? count : 1, line: fline, name: fname }; continue;
      }
      // a label belongs to the model as a whole, where its point is in the model's millimetres, not to a part that may
      // be added many times over
      if (field(v, "label") !== undefined && field(v, "anchor") !== undefined) { hint(fline, "a label goes at the top level or in the assembly, not in a part, so this one isn't shown"); continue; }
      api.setLine(fline);
      // a field holds a feature, a list of them (made in a loop), or something else (a number, a helper, false)
      const list = field(v, "feature") ? [v] : isList(v) ? parts(v).filter(x => field(x, "feature")) : [];
      list.forEach((x, i) => {
        const from = api.since ? api.since() : undefined;
        try {
          const rec = feature(P, field(x, "feature"), x, fname, built);
          if (rec) { rec.code = list.length > 1 ? `${fname} ${i + 1}` : fname; built.set(x, rec); }
        } catch (e) {
          // one feature going wrong does not stop the model: it is left out, marked, and the rest is built
          api.setLine(e.line || fline); P.failed(String(e.message || e), from).code = list.length > 1 ? `${fname} ${i + 1}` : fname; api.setLine(fline);
        }
      });
      if (list.length > 1) built.set(v, list.map(x => built.get(x)));   // the whole list can be patterned or mirrored too
    }
    // a part that made nothing at all: most often a line under it with no name and colon (body extrude [...]), which
    // Sprout reads as part of the line above; that line is pointed at, else the part's own
    if (!P.features.length && !Object.keys(P.connectors).length && entry.line) {
      const ls = src.split("\n"); let at = entry.line, bare = 0;
      while (at < ls.length && (/^\s+\S/.test(ls[at]) || !ls[at].trim())) { if (!bare && /^\s+[a-z]/i.test(ls[at]) && !/^\s*--/.test(ls[at]) && !/^\s*[\w-]+\s*:/.test(ls[at])) bare = at + 1; at++; }
      hint(bare || entry.line, bare ? "a feature is written name : what it is, such as  body : extrude [rect [40, 30], 10]" : "this part makes nothing yet: give it a feature on an indented line, such as  body : extrude [rect [40, 30], 10]");
    }
    if (keyed) { const to = api.mark(); Object.assign(P, { cacheKey: keyed.key, recFrom: from.features, recTo: to.features, warnFrom: from.warnings, warnTo: to.warnings, hintsMade: hints.slice(hintsFrom) }); }
  }

  // a part the assembly never adds is built but not shown
  const addedParts = new Set();
  // ---- checks: written ones (the word check), and what the two connectors of a mate say of each other
  const checks = [];
  const addCheck = (name, v, line) => { const p = field(v, "passed"), what = field(v, "check"); if (typeof p === "string" && !CHECK_STATUSES.includes(p)) hint(line, `passed : "${p}" isn't a status, so it counts as not checked${nearestWord(p, CHECK_STATUSES) ? `: did you mean "${nearestWord(p, CHECK_STATUSES)}"?` : ""}`); checks.push({ name, what: typeof what === "string" ? what : describe(what), status: p === true ? "checked, passed" : p === false ? "checked, failed" : CHECK_STATUSES.includes(p) ? p : "not checked", line }); };
  // ---- requirements: what must hold, and the model's numbers (or a measure of the built model) against it
  const requirements = [];
  const addRequirement = (name, v, line, comps) => {
    const listOf = x => x === undefined || x === false ? [] : isList(x) ? parts(x) : [x], str = x => typeof x === "string" && x ? x : null, names = (x, what) => {
      if (!comps) throw new Error(`${what} takes components: write this requirement in the assembly, below what it adds`);
      return listOf(x).map(c => { const comp = comps.get(field(c, "component-id")); if (!comp) throw new Error(`${what} takes components added above`); return comp.name; }); };
    const measure = x => { const m = field(x, "measure"); if (typeof m !== "string") return null;
      if (!REQ_MEASURES.includes(m)) throw new Error(`"${m}" isn't a measure a requirement can take${nearestWord(m, REQ_MEASURES) ? `: did you mean "${nearestWord(m, REQ_MEASURES)}"?` : ""} (peak-workers, count-of, plan-area, gap-between and top-of make them)`);
      const out = { measure: m }; if (field(x, "of") !== undefined) out.of = names(field(x, "of"), m); if (field(x, "to") !== undefined) out.to = names(field(x, "to"), m); return out; };
    const amount = (x, what) => { if (x === false || x === undefined) return null; if (typeof x === "number" || typeof x === "boolean") return x; if (x && typeof x.run === "function" && field(x, "measure") === undefined) return { rule: n => x.run(n) }; const m = measure(x); if (m) return m; throw new Error(`a requirement's ${what} is a number, true or false, a rule [n | ...], or a measure (peak-workers, count-of, plan-area, gap-between, top-of)`); };
    const p = field(v, "passed"), ap = field(v, "applies"), from = field(v, "from"), verify = str(field(v, "verify"));
    // a status or a way of verifying spelled wrong would quietly count as not checked: say so on its line, with the
    // nearest right one, and leave the requirement open (never met by a typo)
    if (typeof p === "string" && !CHECK_STATUSES.includes(p)) hint(line, `passed : "${p}" isn't a status, so it counts as not checked${nearestWord(p, CHECK_STATUSES) ? `: did you mean "${nearestWord(p, CHECK_STATUSES)}"?` : ` (${CHECK_STATUSES.join(", ")})`}`);
    if (verify && !REQ_VERIFY.includes(verify.toLowerCase())) hint(line, `verify : "${verify}" isn't one of ${REQ_VERIFY.join(", ")}${nearestWord(verify.toLowerCase(), REQ_VERIFY) ? `: did you mean "${nearestWord(verify.toLowerCase(), REQ_VERIFY)}"?` : ""}`);
    requirements.push({ name, id: String(field(v, "requirement")), what: String(field(v, "what")), source: str(field(v, "source")), need: amount(field(v, "need"), "need"), have: amount(field(v, "have"), "have"), basis: amount(field(v, "basis"), "basis"),
      atMost: field(v, "at-most") === true, unit: str(field(v, "unit")), verify: str(field(v, "verify")) || "analysis", applies: ap && isList(ap) && parts(ap).length ? names(ap, "applies") : [],
      from: typeof from === "string" ? from : from && field(from, "requirement") !== undefined ? String(field(from, "requirement")) : null,
      passed: p === true ? "checked, passed" : p === false ? "checked, failed" : CHECK_STATUSES.includes(p) ? p : "not checked", note: str(field(v, "note")), line });
  };
  const show = x => typeof x === "number" ? String(Math.round(x * 1000) / 1000) : String(x);
  // labels: words floating in the view, from the top level or an assembly. Words that aren't text, or a point that
  // isn't one, stop the build like any other input; a size, anchor or colour that can't be used is said on the line,
  // and the label is drawn the plain way
  const labels = [], ANCHORS = ["centre", "left", "right", "top", "bottom"];
  const addLabel = (code, v, line) => {
    const t = field(v, "label");
    if (typeof t !== "string" && typeof t !== "number") throw new Error(`a label's words go in quotes: label ["People on site", [0, 3000, 0]], not ${t === false || t === undefined ? "nothing" : describe(t)}`);
    const at = point(field(v, "at"), 3, "where the label stands");
    let size = field(v, "size"), anchor = field(v, "anchor");
    const ink = field(v, "colour"), given = ink !== false && ink !== undefined, hex = given ? colour(ink) : null, ok = !!hex && /^#[0-9a-f]{3,8}$/i.test(hex);
    if (typeof size !== "number" || !isFinite(size) || size <= 0) { hint(line, `size is the height of the letters in mm, a number more than 0, not ${describe(size)}: drawn at 300`); size = 300; }
    if (anchor === "center") anchor = "centre";
    if (typeof anchor !== "string" || !ANCHORS.includes(anchor)) { const near = typeof anchor === "string" && nearestWord(anchor, ANCHORS); hint(line, `anchor : ${describe(anchor)} isn't one of ${ANCHORS.map(x => `"${x}"`).join(", ")}, so it is drawn from the centre${near ? `: did you mean "${near}"?` : ""}`); anchor = "centre"; }
    if (given && !ok) hint(line, `colour should be a colour, like #1c1f24, not ${describe(ink)}: drawn in the view's ink`);
    labels.push({ name: code, text: String(t), at, size, colour: ok ? hex : null, anchor, line });
  };
  const compare = (name, sa, sb, whoA, whoB, line) => {
    if (!sa && !sb) return;
    for (const k of new Set([...Object.keys(sa || {}), ...Object.keys(sb || {})])) {
      const a = sa ? sa[k] : undefined, b = sb ? sb[k] : undefined;
      if (a === undefined || b === undefined) checks.push({ name: `${name}: ${k}`, what: `${k} ${show(a === undefined ? b : a)} on ${a === undefined ? whoB : whoA}, nothing to compare it with on ${a === undefined ? whoA : whoB}`, status: "not checked", line, joint: true });
      else checks.push({ name: `${name}: ${k}`, what: a === b ? `${k} ${show(a)} on both sides` : `${k} ${show(a)} on ${whoA} against ${show(b)} on ${whoB}`, status: a === b ? "checked, passed" : "checked, failed", line, joint: true });
    }
  };

  // ---- the assembly
  if (pendingAssembly) {
    const where = linesOf(pendingAssembly.cell), aLine = where.owner; api.setLine(aLine);   // the assembly belongs to its own line, whatever was built last
    const A = api.Assembly(pendingAssembly.name), comps = new Map(), mateOf = new Map();
    A.motions = [];   // joints driven from time: { mate, key, at(seconds), length, code, line }
    A.packages = []; A.gates = []; A.risks = asmRisks; A.drivers = asmDrivers;   // the schedule: work packages and gates, with days counted from 1 January 1970
    const workOf = new Map(), day = (x, what) => { if (x && typeof x.days === "number") return x.days; throw new Error(`${what} should be a date, like 2027-03-01, not ${describe(x)}`); };
    const empty = x => x && typeof x === "object" && typeof x.field === "function" && !parts(x).length && !Sprout.fieldsOf(x).size;
    const listOf = x => x === undefined || x === false || empty(x) ? [] : isList(x) ? parts(x) : [x];
    A.gearings = [];   // one joint following another: { driver, follower, ratio, code, line }, joints by their mate names
    A.explodes = [];   // the exploded view, when the code says how: { component, by: [x, y, z], code, line }
    A.events = []; A.counters = [];   // what it does while played: { on, component | key | test, actions, code, line }; numbers it keeps
    const counterOf = new Map();
    // an action, or a list of them, as plain data the page can run
    const actionsOf = a => {
      if (isList(a)) return parts(a).flatMap(actionsOf);
      const kind = field(a, "action"), joint = () => { const m = mateOf.get(field(a, "joint")); if (!m || !m.dofs.length) throw new Error(`${kind} takes a joint made above that can move: a hinge, a slider or a concentric mate`); return { mate: m.name, key: m.dofs[0].key }; };
      const kept = () => { const n = counterOf.get(field(a, "counter")); if (!n) throw new Error(`${kind} takes a counter made above, like opened : counter 0`); return n; };
      if (kind === "move") return [{ do: "move", ...joint(), to: num(field(a, "to"), "where to move to"), over: Math.max(0, num(field(a, "over"), "over")) }];
      if (kind === "nudge") return [{ do: "nudge", ...joint(), by: num(field(a, "by"), "how far to nudge"), over: Math.max(0, num(field(a, "over"), "over")) }];
      if (kind === "release") return [{ do: "release", ...joint() }];
      if (kind === "toggle") return [{ do: "toggle", ...joint(), one: num(field(a, "one"), "toggle's first value"), other: num(field(a, "other"), "toggle's second value"), over: Math.max(0, num(field(a, "over"), "over")) }];
      if (kind === "tone") return [{ do: "tone", pitch: num(field(a, "pitch"), "the pitch"), length: num(field(a, "length"), "the length") }];
      if (kind === "sound") return [{ do: "sound", name: String(field(a, "name")) }];
      if (kind === "increase") return [{ do: "increase", counter: kept(), by: num(field(a, "by"), "by") }];
      if (kind === "put") return [{ do: "put", counter: kept(), value: num(field(a, "value"), "the value") }];
      throw new Error(`an action should be move, nudge, toggle, release, tone, sound, increase, decrease or put, not ${describe(a)}`);
    };
    const connector = ref => {
      const id = field(ref, "component-id"), name = field(ref, "connector"), c = comps.get(id);
      // the connectors there are, by component, so a misspelt one (or one whose name is also a word, such as hole) is
      // easy to put right
      const there = () => { const all = [...comps.values()].flatMap(k => Object.keys(k.part.connectors).map(n => `${k.code || k.name} ${n}`)); return all.length ? `: the connectors are ${all.slice(0, 8).join(", ")}${all.length > 8 ? "…" : ""}` : ": no part added above has a connector yet (axis : connector [[0, 0, 0], y])"; };
      if (!c) { const miss = [...logged].reverse().find(t => /doesn't know/.test(t)); throw Object.assign(new Error(miss ? `${miss.replace(/^sprout: /, "").replace(/ \(line \d+\)$/, "")}: no connector by that name${there()}` : `that isn't a connector of a component added above${there()}`), { line: miss && /\(line (\d+)\)/.test(miss) ? +/\(line (\d+)\)/.exec(miss)[1] : undefined }); }
      if (!name) throw new Error(`a mate needs a connector, like b pin, not the whole component`);
      return c.at(name);
    };
    for (const [fname, value] of Sprout.fieldsOf(pendingAssembly.cell)) {
      const fline = where.lines.get(fname) || aLine; api.setLine(fline);
      // a field holds a component or a mate, or a list of them (made in a loop)
      const items = isList(value) ? parts(value).flatMap(x => isList(x) ? parts(x) : [x]) : [value];
      items.forEach((v, i) => {
        const code = items.length > 1 ? `${fname} ${i + 1}` : fname;
        try {
          if (field(v, "component-id") !== undefined && field(v, "connector") === undefined) {
            const P = made.get(field(v, "of")); if (!P) throw new Error("that component's part wasn't made");
            const c = A.add(P); c.code = code; comps.set(field(v, "component-id"), c); addedParts.add(P);
          } else if (field(v, "mate")) {
            const m = field(v, "mate"), o = {};
            if (m === "fixed") {
              const what = field(v, "a"), c = comps.get(field(what, "component-id"));
              if (!c) { const verb = field(v, "at") !== undefined ? "set out" : "fix", part = pendingParts.find(p => p.value === what), named = [...comps.values()].filter(x => x.part === made.get(what)).map(x => x.code); throw new Error(part ? `${verb} a component, not the part ${part.name}: by the name its add gave it${named.length ? `, such as ${named[0]}` : " (c1 : add a-part, then fixed c1)"}` : `${verb} a component added above, by its name: fixed c1`); }
              const at = field(v, "at"), turn = field(v, "turn");
              if (at && at !== false) { c.place = point(at, 3, "where it is set out"); }
              if (typeof turn === "number" && turn) c.turn = turn;
              A.fixed(c).code = code; return;
            }
            const a = connector(field(v, "a")), b = connector(field(v, "b"));
            if (a.comp === b.comp) throw new Error(`a mate joins two components, and this one has ${a.comp.code || a.comp.name} on both sides`);
            // limits the wrong way round, or a value outside them, would be clamped with no word: said on the line
            { const lo = field(v, "min"), hi = field(v, "max"), at = m === "hinge" ? field(v, "angle") : m === "slider" ? field(v, "at") : undefined, key = m === "hinge" ? "angle" : "at";
              if (typeof lo === "number" && typeof hi === "number" && lo > hi) hint(fline, `min ${show(lo)} is more than max ${show(hi)}: the joint can't move`);
              else if (typeof at === "number" && typeof lo === "number" && typeof hi === "number" && (at < lo || at > hi)) hint(fline, `${key} ${show(at)} is outside its limits, ${show(lo)} to ${show(hi)}, so it is held at ${show(at < lo ? lo : hi)}`); }
            { // each side's connector may say what it needs: compare them, key by key
              const side = ref => { const c = comps.get(field(ref, "component-id")), k = field(ref, "connector"), con = c && c.part && c.part.connectors[k]; return [con && con.spec, `${c && c.code ? c.code : c ? c.name : "?"} ${k}`]; };
              const [sa, whoA] = side(field(v, "a")), [sb, whoB] = side(field(v, "b")); compare(code, sa, sb, whoA, whoB, fline);
            }
            for (const k of ["offset", "angle", "at", "min", "max"]) if (field(v, k) !== undefined) o[k] = field(v, k);
            o.flip = field(v, "flip") === true;
            const mate = ({ coincident: () => A.coincident(a, b, o), concentric: () => A.concentric(a, b, o), hinge: () => A.hinge(a, b, o), slider: () => A.slider(a, b, o) })[m]();
            mate.code = code; mateOf.set(v, mate);
          } else if (field(v, "animate") !== undefined) {
            const mate = mateOf.get(field(v, "animate")), how = field(v, "motion");
            if (!mate || !mate.dofs.length) throw new Error("animate takes a joint made above that can move: a hinge, a slider or a concentric mate");
            let at, length = 0;
            if (field(how, "keyframes") !== undefined) {
              const frames = parts(field(how, "keyframes")).map(k => point(k, 2, "a keyframe")).sort((p, q) => p[0] - q[0]);
              if (frames.length < 2) throw new Error("keyframes needs at least two, each [time, value]");
              at = keyframed(frames, field(v, "smooth") !== false, field(v, "repeat") !== false); length = frames[frames.length - 1][0];
            } else if (how && typeof how === "object" && typeof how.run === "function" && field(how, "mate") === undefined) at = time => how.run(time);
            else throw new Error("animate needs a motion: a word of the time, [time | time * 90], or keyframes [[0, 0], [1, 90]]");
            const first = at(0); if (typeof first !== "number" || !isFinite(first)) throw new Error(`the motion should give a number for each time, not ${describe(first)}`);
            A.motions.push({ mate, key: mate.dofs[0].key, at, length, code, line: fline });
          } else if (field(v, "geared") !== undefined) {
            const driver = mateOf.get(field(v, "geared")), follower = mateOf.get(field(v, "follower"));
            if (!driver || !follower || !driver.dofs.length || !follower.dofs.length) throw new Error("geared takes two joints made above that can move");
            A.gearings.push({ driver: driver.name, follower: follower.name, ratio: num(field(v, "ratio"), "the ratio"), code, line: fline });
          } else if (field(v, "package") !== undefined) {
            const real = k => { const x = field(v, k); return x && typeof x.days === "number" ? x.days : null; };
            const computed = field(v, "start") === false, nb = field(v, "not-before"), due = field(v, "due");
            const p = { name: code, area: String(field(v, "package")), start: computed ? 0 : day(field(v, "start"), "the start"), finish: computed ? 0 : day(field(v, "finish"), "the finish"), computed, notBefore: nb && nb !== false ? day(nb, "not-before") : null, due: due && due !== false ? day(due, "the due day") : null, started: real("started"), finished: real("finished"), room: num(field(v, "room"), "room"), line: fline,
              installs: listOf(field(v, "installs")).map(c => { const comp = comps.get(field(c, "component-id")); if (!comp) throw new Error("installs takes components added above"); return comp.name; }),
              links: listOf(field(v, "after")).map(a => {
                // a package or gate itself (finish to start), or one of the link words, which may carry a wait in working days
                const kind = field(a, "link"), TYPES = { "finish to start": "FS", "start to start": "SS", "finish to finish": "FF", "start to finish": "SF" };
                let work = kind ? field(a, "work") : a, lag = kind ? field(a, "lag") : 0;
                if (kind && isList(work)) { const both = parts(work); work = both[0]; lag = both[1]; }
                const n = workOf.get(work); if (!n) throw new Error("after takes packages and gates made above, or starts-with, finishes-with and days-after of them");
                return { name: n, type: kind ? TYPES[kind] : "FS", lag: lag === undefined || lag === null ? 0 : num(lag, "the wait in working days") };
              }) };
            p.after = p.links.map(l => l.name);
            if (computed) {
              // CPM: as early as what it follows allows, from no earlier than its not-before day, or the first date
              // the plan has (a package or gate above, or the calendar's first holiday's year)
              const days = field(v, "days"); if (typeof days !== "number" || !(days >= 1)) throw new Error("an activity takes so many working days: activity [\"Area\", 10]");
              if (days !== Math.round(days)) hint(fline, `${code} takes ${show(days)} working days: the schedule counts whole days, so ${Math.round(days)}`);
              const known = [...A.packages.map(x => x.start), ...A.gates.map(g => g.by)];
              const earliest = p.notBefore !== null ? p.notBefore : known.length ? Math.min(...known) : null;
              if (earliest === null) throw new Error("the first activity needs a day to start from: not-before : 2027-03-01 (or a gate or a dated package above it)");
              const links = p.links.map(l => { const q = A.packages.find(x => x.name === l.name), g = !q && A.gates.find(x => x.name === l.name); return q ? { start: q.start, finish: q.finish, type: l.type, lag: l.lag } : { start: g.by, finish: g.by, gate: true }; });
              Object.assign(p, earlyDates(Math.round(days), links, earliest));
            }
            for (const k of ["fastest", "slowest"]) { const x = field(v, k); p[k] = typeof x === "number" && x > 0 ? x : null; }
            const cwp = field(v, "construction-package"); p.cwp = typeof cwp === "string" && cwp ? cwp : null;
            const pc = field(v, "cost"), pcs = typeof pc === "number" ? [pc, pc, pc] : isList(pc) ? parts(pc).filter(n => typeof n === "number") : [];
            p.cost = pcs.length === 3 ? { low: Math.min(...pcs), likely: pcs[1], high: Math.max(...pcs) } : pcs.length === 1 ? { low: pcs[0], likely: pcs[0], high: pcs[0] } : null;
            const crew = field(v, "crew"), size = field(v, "crew-size"); p.crew = typeof crew === "string" && crew ? crew : null; p.crewSize = typeof size === "number" && size > 0 ? size : 1;
            const hrs = field(v, "hours"); p.hours = typeof hrs === "number" && hrs > 0 ? hrs : null;
            const own = field(v, "owner"); p.owner = typeof own === "string" && own ? own : null;
            const cm = field(v, "committed"), nc = field(v, "not-committed"); p.committed = typeof cm === "string" && cm ? cm : cm === true ? true : null; p.notCommitted = typeof nc === "string" && nc ? nc : nc === true ? true : null;
            if (field(v, "milestone") === true) { p.milestone = true; p.finish = p.start; }
            if (p.finish < p.start) throw new Error("a package finishes on or after the day it starts");
            if (p.finished !== null && p.started === null) throw new Error("a package that has finished has started: give it started too");
            workOf.set(v, code); A.packages.push(p);
          } else if (field(v, "driver") !== undefined && field(v, "stretch") !== undefined) {
            const on = field(v, "on"), list = on && on !== false ? listOf(on).map(x => { const n = workOf.get(x); if (!n) throw new Error("a driver's on takes packages made above"); return n; }) : null;
            A.drivers.push({ ...driverOf(v, code, list), line: fline });
          } else if (field(v, "risk") !== undefined && field(v, "chance") !== undefined) {
            const on = field(v, "on"), pkg = on && on !== false ? workOf.get(on) : null;
            if (on && on !== false && !pkg) throw new Error("a risk's on takes a package made above");
            A.risks.push({ ...riskOf(v, code), on: pkg, line: fline });
          } else if (field(v, "clash-ok") !== undefined) {
            const a = comps.get(field(field(v, "clash-ok"), "component-id")), b = comps.get(field(field(v, "b"), "component-id"));
            if (!a || !b) throw new Error("approve-clash takes two components added above, and why");
            (A.approved = A.approved || []).push({ a: a.name, b: b.name, why: String(field(v, "why")), code, line: fline });
          } else if (field(v, "gate") !== undefined) {
            workOf.set(v, code); A.gates.push({ name: code, what: String(field(v, "gate")), by: day(field(v, "by"), "the day it is due"), passed: field(v, "passed") === true, kind: typeof field(v, "kind") === "string" ? field(v, "kind") : "constraint", line: fline });
          } else if (field(v, "explode") !== undefined) {
            const c = comps.get(field(field(v, "explode"), "component-id")); if (!c) throw new Error("explode takes a component added above");
            A.explodes.push({ component: c.name, by: point(field(v, "by"), 3, "how far it moves"), code, line: fline });
          } else if (field(v, "label") !== undefined && field(v, "anchor") !== undefined) { addLabel(code, v, fline);
          } else if (field(v, "kept") !== undefined) {
            counterOf.set(v, code); A.counters.push({ name: code, start: num(field(v, "kept"), "a counter's start"), line: fline });
          } else if (field(v, "event")) {
            const on = field(v, "event"), e = { on, actions: actionsOf(field(v, "action")), code, line: fline };
            if (on === "click") { const c = comps.get(field(field(v, "component"), "component-id")); if (!c) throw new Error("on-click takes a component added above"); e.component = c.name; }
            else if (on === "key") { e.key = String(field(v, "key")); }
            else { const test = field(v, "test"); if (!test || typeof test.run !== "function") throw new Error("when takes a test: a word of how things stand now, like [now | now swing > 80]"); e.test = now => test.run(Sprout.valueCellOf([], new Map(Object.entries(now)))) === true; }
            A.events.push(e);
          } else if (field(v, "requirement") !== undefined && field(v, "what") !== undefined) { addRequirement(code, v, fline, comps);
          } else if (isList(v) && parts(v).every(x => field(x, "requirement") !== undefined)) { parts(v).forEach((x, i) => addRequirement(`${code} ${i + 1}`, x, fline, comps));
          } else if (field(v, "check") !== undefined) addCheck(code, v, fline);
        } catch (e) { e.line = e.line || fline; e.message = `${code}: ${e.message}`; throw e; }
      });
    }
  }
  // a shape written at the top level that no feature has used yet shows as a sketch on its own, on the top plane
  for (const [k, v] of fileFields) {
    if (!field(v, "pieces") || usedShapes.has(v)) continue;
    if (usedShapes.size) hint(lineOfTop(k), "no feature uses this shape, so it is only drawn");
    api.setLine(lineOfTop(k));
    try { const sk = makeFeature(null, "free-sketch", v, k, new Map()); if (sk && sk.rec) sk.rec.code = k; }
    catch (e) { e.line = e.line || lineOfTop(k); e.message = `${k}: ${e.message}`; throw e; }
  }
  api.setLine(null);
  // the top-level values, for the ends of lines and the design parameters
  const values = {};
  for (const [k, v] of fileFields) values[k] = typeof v === "number" || typeof v === "string" ? v : made.get(v) || v;
  // what Sprout noted along the way (a word it doesn't know, a field a value lacks): each with its line, for the editor
  const notes = logged.map(t => { const m = /\(line (\d+)\)/.exec(t); return { line: m ? +m[1] : 0, text: t.replace(/^sprout: /, "").replace(/ \(line \d+\)$/, "") }; }).filter(n => !/^lint: /.test(n.text) || /is both a field/.test(n.text));
  if (pendingAssembly) for (const e of pendingParts) if (!addedParts.has(made.get(e.value))) hint(e.line, "the assembly does not add this part, so it is not shown");
  // checks written at the top level, singly or in a list
  for (const [k, v] of fileFields) {
    if (field(v, "check") !== undefined) addCheck(k, v, lineOfTop(k));
    else if (field(v, "requirement") !== undefined && field(v, "what") !== undefined) addRequirement(k, v, lineOfTop(k), null);
    else if (isList(v)) parts(v).forEach((x, i) => { if (field(x, "check") !== undefined) addCheck(`${k} ${i + 1}`, x, lineOfTop(k)); else if (field(x, "requirement") !== undefined && field(x, "what") !== undefined) addRequirement(`${k} ${i + 1}`, x, lineOfTop(k), null); });
  }
  // labels written at the top level, singly or in a list (made in a loop)
  for (const [k, v] of fileFields) {
    const items = isList(v) ? parts(v) : [v], many = items.length > 1;
    items.forEach((x, i) => { if (field(x, "label") !== undefined && field(x, "anchor") !== undefined) { try { addLabel(many ? `${k} ${i + 1}` : k, x, lineOfTop(k)); } catch (e) { e.line = e.line || lineOfTop(k); e.message = `${k}: ${e.message}`; throw e; } } });
  }
  // the model's own light, if it sets one: the first top-level value made by the word light
  const lit = [...fileFields].map(([, v]) => v).find(v => field(v, "light") === "sun"), paint = lit && colour(field(lit, "colour")), power = lit && field(lit, "strength");
  const light = lit ? { height: num(field(lit, "height"), "the light's height"), around: num(field(lit, "around"), "the light's around"), colour: paint || null, strength: typeof power === "number" && power > 0 ? power : null, shadows: field(lit, "shadows") !== false } : null;
  // estimating: sums for what is not drawn, markups on all above them, and the money it is counted in, in the order written
  const estimate = { currency: null, lines: [], risks: [], drivers: [], crewRates: {} };
  for (const [k, v] of fileFields) {
    const line = lineOfTop(k);
    if (typeof field(v, "currency") === "string") estimate.currency = field(v, "currency");
    else if (field(v, "allowance") !== undefined) { const amount = num(field(v, "amount"), "the allowance's amount"), lo = field(v, "low"), hi = field(v, "high"), src = field(v, "source"); estimate.lines.push({ kind: "allowance", name: k, what: String(field(v, "allowance")), amount, low: typeof lo === "number" ? Math.min(lo, amount) : amount, high: typeof hi === "number" ? Math.max(hi, amount) : amount, source: typeof src === "string" ? src : null, line }); }
    else if (field(v, "risk") !== undefined && field(v, "chance") !== undefined) estimate.risks.push({ ...riskOf(v, k), on: null, line });
    else if (field(v, "markup") !== undefined) { const pc = num(field(v, "percent"), "the markup's percent"), lo = field(v, "low"), hi = field(v, "high"); estimate.lines.push({ kind: "markup", name: k, what: String(field(v, "markup")), percent: pc, low: typeof lo === "number" ? Math.min(lo, pc) : pc, high: typeof hi === "number" ? Math.max(hi, pc) : pc, line }); }
    else if (field(v, "driver") !== undefined) estimate.drivers.push({ ...driverOf(v, k, null), line });
    else if (field(v, "crew-rate") !== undefined) { const r = num(field(v, "rate"), "the crew's hourly rate"), lo = field(v, "low"), hi = field(v, "high"), src = field(v, "source"); estimate.crewRates[String(field(v, "crew-rate"))] = { limit: typeof field(v, "limit") === "number" ? field(v, "limit") : null, rate: r, low: typeof lo === "number" ? Math.min(lo, r) : r, high: typeof hi === "number" ? Math.max(hi, r) : r, source: typeof src === "string" ? src : null, name: k, line }; }
  }
  estimate.risks.push(...asmRisks); estimate.drivers.push(...asmDrivers);
  // the change record: change lines at the top level, singly or in a list (changes : [change [...] ...])
  const changes = [], dayOf = x => x && typeof x.days === "number" ? x.days : null;
  for (const [k, v] of fileFields) for (const x of field(v, "change") !== undefined ? [v] : isList(v) ? parts(v).filter(y => field(y, "change") !== undefined) : [])
    changes.push({ what: String(field(x, "change")), on: dayOf(field(x, "on")), by: typeof field(x, "by") === "string" ? field(x, "by") : null, why: typeof field(x, "why") === "string" ? field(x, "why") : null, estimate: typeof field(x, "estimate") === "number" ? field(x, "estimate") : null, finish: dayOf(field(x, "finish")), line: lineOfTop(k) });
  const viewpoints = [...fileFields].filter(([, v]) => field(v, "viewpoint") !== undefined).map(([k, v]) => ({ name: k, title: String(field(v, "viewpoint")), look: point(field(v, "look"), 3, "what it looks at"), from: point(field(v, "from"), 3, "where the eye is"), size: num(field(v, "size"), "the view's size"), note: typeof field(v, "note") === "string" ? field(v, "note") : null, line: lineOfTop(k) }));
  const geo = [...fileFields].find(([, v]) => field(v, "anchor") === "geo");
  const anchor = geo ? { name: geo[0], latitude: num(field(geo[1], "latitude"), "the anchor's latitude"), longitude: num(field(geo[1], "longitude"), "the anchor's longitude"), turn: num(field(geo[1], "turn"), "the anchor's turn"), line: lineOfTop(geo[0]) } : null;
  if (anchor && (Math.abs(anchor.latitude) > 85 || Math.abs(anchor.longitude) > 180)) throw Object.assign(new Error("an anchor is latitude then longitude, in degrees: latitude between -85 and 85, longitude between -180 and 180"), { line: anchor.line });
  const storeys = [...fileFields].filter(([, v]) => field(v, "storey") !== undefined).map(([k, v]) => ({ name: k, title: String(field(v, "storey")), elevation: num(field(v, "elevation"), "the storey's elevation"), line: lineOfTop(k) })).sort((a, b) => a.elevation - b.elevation);
  const lot = [...fileFields].find(([, v]) => field(v, "boundary") === "site");
  const boundary = lot ? { name: lot[0], corners: (isList(field(lot[1], "corners")) ? parts(field(lot[1], "corners")) : []).map(c => point(c, 2, "a corner of the lot, [latitude, longitude]")), setback: num(field(lot[1], "setback"), "the setback"), line: lineOfTop(lot[0]) } : null;
  if (boundary && boundary.corners.length < 3) throw Object.assign(new Error("a site boundary needs three corners or more, each [latitude, longitude]"), { line: boundary.line });
  const str = x => typeof x === "string" && x ? x : null;
  const authorities = [...fileFields].filter(([, v]) => field(v, "authority") !== undefined).map(([k, v]) => ({ name: k, role: String(field(v, "authority")), limit: num(field(v, "limit"), "an authority's limit"), above: str(field(v, "above")), line: lineOfTop(k) }));
  const decisions = [...fileFields].filter(([, v]) => field(v, "decision") !== undefined).map(([k, v]) => ({ name: k, stage: String(field(v, "decision")), verdict: String(field(v, "verdict")), by: str(field(v, "by")), on: dayOf(field(v, "on")), why: str(field(v, "why")), line: lineOfTop(k) }));
  const actions = [...fileFields].filter(([, v]) => field(v, "action-item") !== undefined).map(([k, v]) => ({ name: k, what: String(field(v, "action-item")), owner: str(field(v, "owner")), due: dayOf(field(v, "due")), done: field(v, "done") === true, line: lineOfTop(k) }));
  const sessions = [...fileFields].filter(([, v]) => field(v, "planning-session") !== undefined).map(([k, v]) => ({ name: k, room: String(field(v, "planning-session")), day: dayOf(field(v, "day")), people: typeof field(v, "people") === "number" ? field(v, "people") : 0, changes: typeof field(v, "changes") === "number" ? field(v, "changes") : 0, committed: typeof field(v, "committed") === "number" ? field(v, "committed") : 0, ppc: typeof field(v, "ppc") === "number" ? field(v, "ppc") : null, line: lineOfTop(k) })).sort((a, b) => (a.day ?? 0) - (b.day ?? 0));
  // requirements are found by id: two of one id can't be told apart, and a from that names no id traces to nothing
  const reqIds = new Map(); for (const r of requirements) { const first = reqIds.get(r.id); if (first) hint(r.line, `${r.id} is also the id of ${first.name}${first.line ? ` (line ${first.line})` : ""}: give each requirement its own`); else reqIds.set(r.id, r); }
  for (const r of requirements) if (r.from && !reqIds.has(r.from)) { const near = nearestWord(r.from, [...reqIds.keys()]); hint(r.line, `from : "${r.from}" is no requirement's id${near ? `: did you mean "${near}"?` : ""}`); }
  return { values, names, notes, light, checks, requirements, hints, estimate, changes, anchor, viewpoints, storeys, boundary, authorities, decisions, actions, sessions, labels };

  // a driver: [low, likely, high] times, on a list of package names (null: all of them)
  function driverOf(v, name, on) {
    const st = field(v, "stretch"), xs = typeof st === "number" ? [st, st, st] : isList(st) ? parts(st).filter(n => typeof n === "number") : [];
    if (xs.length !== 3 || xs.some(x => x <= 0)) throw new Error("a driver's stretch is [low, likely, high], as times: [1.05, 1.15, 1.4]");
    const chance = field(v, "chance"), c = typeof chance === "number" ? chance : 1; if (c < 0 || c > 1) throw new Error("a driver's chance is from 0 to 1");
    return { name, what: String(field(v, "driver")), stretch: [Math.min(...xs), xs[1], Math.max(...xs)], on, chance: c };
  }
  // a risk or opportunity: chance from 0 to 1, cost and days each a number or [low, high]
  function riskOf(v, name) {
    const pair = x => { if (typeof x === "number") return [x, x]; const ps = isList(x) ? parts(x) : []; if (ps.length === 2 && ps.every(n => typeof n === "number")) return [Math.min(...ps), Math.max(...ps)]; return [0, 0]; };
    const chance = num(field(v, "chance"), "the risk's chance"); if (chance < 0 || chance > 1) throw new Error("a risk's chance is from 0 to 1: 0.3 is three in ten");
    const str = k => { const x = field(v, k); return typeof x === "string" && x ? x : null; }, status = str("status") || "open";
    if (!["open", "closed", "occurred", "watch"].includes(status)) throw new Error(`a risk's status is "open", "watch", "occurred" or "closed", not "${status}"`);
    const before = { chance, cost: pair(field(v, "cost")), days: pair(field(v, "days")) }, m = field(v, "mitigation");
    let mitigation = null;
    if (m && m !== false) {
      if (field(m, "mitigate") === undefined) throw new Error("a risk's mitigation is mitigate [what is done, chance afterwards, cost : …, days : …, spend : …]");
      const mc = num(field(m, "chance"), "the chance once mitigated"); if (mc < 0 || mc > 1) throw new Error("a chance is from 0 to 1");
      const by = field(m, "by");
      mitigation = { action: String(field(m, "mitigate")), chance: mc, cost: pair(field(m, "cost")), days: pair(field(m, "days")), spend: typeof field(m, "spend") === "number" ? field(m, "spend") : 0, by: by && typeof by.days === "number" ? by.days : null };
    }
    // what the forecast counts: the risk as it stands (mitigated, when there is a plan), none at all once closed
    const now = status === "closed" ? { chance: 0, cost: [0, 0], days: [0, 0] } : mitigation ? { chance: mitigation.chance, cost: mitigation.cost, days: mitigation.days } : before;
    return { name, what: String(field(v, "risk")), ...now, before, mitigation, owner: str("owner"), status, cause: str("cause"), effect: str("effect"), saves: field(v, "saves") === true };
  }
  // ---- one feature
  // an input left out is said with the word's inputs, as the editor shows them over the brackets: "depth is missing:
  // extrude [shape, depth, on : top, …]", so the fix is in the message
  function feature(P, kind, v, fname, built) {
    try { return makeFeature(P, kind, v, fname, built); }
    catch (e) {
      const word = kind === "revolve" && field(v, "cut") === true ? "revolve-cut" : kind === "sweep" && field(v, "cut") === true ? "sweep-cut" : kind === "mirror" && field(v, "features") === "body" ? "mirror-body" : kind;
      // ... unless it is "missing" only because a name on this line is one Sprout doesn't know (a typo, or w = 10 above):
      // then that is the cause, and said first
      const miss = e && e.missing && [...logged].reverse().find(t => /isn't a word|doesn't know/.test(t) && +((/\(line (\d+)\)/.exec(t) || [])[1]) === LINE_NOW);
      if (miss) e.message = `${miss.replace(/^sprout: /, "").replace(/ \(line \d+\)$/, "")}, so ${e.message}`;
      else if (e && e.missing && SIGNATURES[word] && !/ \[.*\]$/.test(e.message)) e.message += `: ${word} [${SIGNATURES[word]}]`;
      throw e;
    }
  }
  function makeFeature(P, kind, v, fname, built) {
    const sketchOf = (shapeValue, planeValue) => {
      usedShapes.add(shapeValue);
      const sk = api.Sketch(planeOf(planeValue));
      for (const piece of parts(field(shapeValue, "pieces") || failShape(shapeValue))) {
        sk.cutting = field(piece, "cut") === true;
        const at = field(piece, "at") !== undefined ? point(field(piece, "at"), 2, "at") : [0, 0];
        const k = field(piece, "kind");
        if (k === "rect") sk.rect(num(field(piece, "width"), "width"), num(field(piece, "height"), "height"), at);
        else if (k === "circle") sk.circle(num(field(piece, "radius"), "radius"), at);
        else if (k === "slot") sk.slot(num(field(piece, "length"), "length"), num(field(piece, "width"), "width"), at, num(field(piece, "turn"), "turn"));
        else if (k === "polygon") sk.polygon(num(field(piece, "sides"), "sides"), num(field(piece, "radius"), "radius"), at, num(field(piece, "turn"), "turn"));
        else if (k === "poly") sk.poly(parts(field(piece, "points")).map(p => point(p, 2, "a point")));
        else if (k === "profile") drawProfile(sk, field(piece, "drawn"));
        if (field(piece, "corner") !== undefined && k !== "profile") sk.round(num(field(piece, "corner"), "the corner radius"));
      }
      sk.cutting = false;
      return sk;
    };
    const failShape = s => { throw Object.assign(new Error(`${s === false || s === undefined ? "the shape is missing" : `that should be a shape (rect, circle, slot, polygon or poly), not ${describe(s)}`}`), { missing: s === false || s === undefined }); };
    if (kind === "free-sketch") return sketchOf(v, undefined);
    const opt = k => field(v, k);
    // a pattern makes whole copies: a count worked out to 2.5 makes 3, and that is said where the count is
    const whole = n => { if (typeof n === "number" && n > 1 && n !== Math.round(n)) hint(LINE_NOW, `a pattern makes whole copies: ${+n.toFixed(3)} makes ${Math.round(n)}`); };
    // what a pattern or mirror copies: features made above in this part, by their names; the names there are, when not
    const sources = list => (isList(list) ? parts(list) : [list]).flatMap(x => {
      const r = built.get(x); if (r) return r;
      const names = [...new Set([...built.values()].flat().map(f => f && f.code && f.code.replace(/ \d+$/, "")).filter(Boolean))];
      throw new Error(`a feature to copy should be one made above in this part, by its name${names.length ? ` (here: ${names.slice(-6).join(", ")})` : ", and this part has none above it yet"}`);
    });
    switch (kind) {
      case "extrude": return P.extrude(sketchOf(opt("shape"), opt("on")), num(opt("depth"), "depth"), { mid: opt("centred") === true || opt("mid") === true, reverse: opt("reverse") === true });
      case "cut": return P.cut(sketchOf(opt("shape"), opt("on")), opt("depth") === "through" ? "through" : num(opt("depth"), "depth"), { mid: opt("centred") === true || opt("mid") === true, reverse: opt("reverse") === true });
      case "revolve": return P.revolve(sketchOf(opt("shape"), opt("on")), num(opt("angle"), "angle"), { axis: opt("axis"), cut: opt("cut") === true });
      case "loft": {
        // one section on its own (not in a list) is still one section, and is said as one
        const ss = opt("sections"), list = field(ss, "shape") !== undefined ? [ss] : isList(ss) ? parts(ss) : [];
        if (list.length < 2) return P.loft(list);
        return P.loft(list.map((s, i) => { if (field(s, "shape") === undefined) throw new Error(`a loft's section ${i + 1} should be a section [shape, plane], not ${describe(s)}`); return sketchOf(field(s, "shape"), field(s, "on")); }));
      }
      case "fillet": case "chamfer": {
        const e = opt("edges");
        if (typeof e !== "string" && !isList(e)) throw Object.assign(new Error(`the edges should be a selector, such as "|Y" (upright), ">Y" (top) or "all", or a list of points [x, y, z] near them, not ${e === false || e === undefined ? "nothing" : describe(e)}`), { missing: e === false || e === undefined });
        const edges = typeof e === "string" ? e : (typeof parts(e)[0] === "number" ? [e] : parts(e)).map(p => point(p, 3, "an edge point"));
        return P[kind](edges, num(opt("size"), kind === "fillet" ? "radius" : "size"));
      }
      case "hole": {
        const at = opt("at"), list = isList(at) && parts(at).length && typeof parts(at)[0] !== "number" ? parts(at).map(p => point(p, 2, "a hole's place")) : [point(at, 2, "a hole's place")];
        const cb = opt("counterbore");
        return P.hole(planeOf(opt("on")), list, num(opt("diameter"), "diameter"), { depth: opt("depth") === "through" ? undefined : num(opt("depth"), "depth"), cbore: cb ? point(cb, 2, "counterbore") : undefined });
      }
      case "pattern": {
        const second = opt("second-direction"), d2 = second || opt("direction-2"), w = second ? "second-" : "", z = second ? "" : "-2";
        if (opt("count") <= 1 && (!d2 || opt(`${w}count${z}`) <= 1)) hint(LINE_NOW, "a pattern of 1 copies nothing");
        whole(opt("count")); if (d2) whole(opt(`${w}count${z}`));
        return P.linearPattern(sources(opt("features")), direction(opt("direction")), num(opt("count"), "count"), num(opt("spacing"), "spacing"), d2 ? { dir2: direction(d2), count2: num(opt(`${w}count${z}`), `${w}count${z}`), spacing2: num(opt(`${w}spacing${z}`), `${w}spacing${z}`) } : {});
      }
      case "circular": if (opt("count") <= 1) hint(LINE_NOW, "a pattern of 1 copies nothing"); whole(opt("count")); return P.circularPattern(sources(opt("features")), direction(opt("axis")), num(opt("count"), "count"), { angle: num(opt("angle"), "angle"), center: point(opt("centre"), 3, "centre") });
      case "mirror": return P.mirror(opt("features") === "body" ? "body" : sources(opt("features")), planeOf(opt("across")));
      case "move-body": return P.moveBody(point(opt("by"), 3, "how far to move"));
      case "turn-body": return P.turnBody(direction(opt("axis")), num(opt("angle"), "angle"), point(opt("about"), 3, "the point to turn about"));
      case "copy-body": return P.copyBody(point(opt("by"), 3, "how far each copy is"), num(opt("count"), "count"));
      case "intersect": return P.intersect(sketchOf(opt("shape"), opt("on")), opt("depth") === "through" ? "through" : num(opt("depth"), "depth"), { mid: opt("centred") === true, reverse: opt("reverse") === true });
      case "shell": { const op = opt("open"); return P.shell(num(opt("thickness"), "the wall thickness"), isList(op) ? parts(op).map(String) : typeof op === "string" ? [op] : []); }
      case "sweep": {
        const path = opt("path"); if (!isList(path)) throw Object.assign(new Error(`a sweep's path should be a list of points [x, y, z], not ${path === false || path === undefined ? "nothing" : describe(path)}`), { missing: path === false || path === undefined });
        return P.sweep(sketchOf(opt("shape"), opt("on")), parts(path).map(p => point(p, 3, "a point on the path")), { cut: opt("cut") === true });
      }
      case "rib": return P.rib(planeOf(opt("on")), point(opt("from"), 2, "where the rib's line starts"), point(opt("to"), 2, "where it ends"), num(opt("thickness"), "thickness"));
      case "draft": return P.draft(num(opt("angle"), "angle"), typeof opt("neutral") === "number" ? { neutral: opt("neutral") } : {});
      case "thread": return P.thread(planeOf(opt("on")), point(opt("at"), 2, "the thread's place"), num(opt("diameter"), "diameter"), num(opt("pitch"), "pitch"), num(opt("length"), "length"), { internal: opt("internal") === true });
      case "connector": P.connector(fname, point(opt("at"), 3, "a connector's place"), direction(opt("axis")), { spec: plain(opt("spec")) }); return null;
      default: throw new Error(`there's no feature called ${kind}`);
    }
  }
  // a constrained sketch: each point, line and arc made in order, then every rule handed to the solver
  function drawProfile(sk, drawn) {
    // a name the profile doesn't have (Sprout noted it and gave false) is named in the message, not only in a note
    const made = new Map(), get = (v, what) => { const g = made.get(v); if (g) return g; const miss = v === false && [...logged].reverse().find(t => /isn't a word|doesn't know/.test(t)); throw new Error(`${what} should be a point, line or arc drawn above in this profile${miss ? `: ${miss.replace(/^sprout: /, "").replace(/ \(line \d+\)$/, "")}` : ""}`); };
    const rules = [];
    const where = linesOf(drawn), back = LINE_NOW;
    for (const [name, v] of window.Sprout3.fieldsOf(drawn)) {
      api.setLine(where.lines.get(name) || back);
      const g = field(v, "geometry");
      if (g === "point") { const p = sk.point(num(field(v, "px"), `${name}'s x`), num(field(v, "py"), `${name}'s y`)); if (field(v, "fixed") === true) sk.fix(p); made.set(v, p); }
      else if (g === "line") made.set(v, sk.line(get(field(v, "from"), "a line's start"), get(field(v, "to"), "a line's end")));
      else if (g === "arc") made.set(v, sk.arc(get(field(v, "centre"), "an arc's centre"), get(field(v, "from"), "an arc's start"), get(field(v, "to"), "an arc's end")));
      else if (field(v, "rule")) rules.push({ r: v, name, line: where.lines.get(name) || back });
      else if (window.Sprout3.isCell(v)) for (const r of parts(v)) if (field(r, "rule")) rules.push({ r, name, line: where.lines.get(name) || back });
    }
    // a rule on "what" takes a line, or two points
    const pairOrLine = w => isList(w) ? parts(w).map(p => get(p, "a point")) : [get(w, "a line")];
    for (const { r, name, line } of rules) {
      api.setLine(line); sk.ruleName = name;   // a rule that cannot be met, or adds nothing, is named as the code names it
      const kind = field(r, "rule"), a = field(r, "a"), b = field(r, "b"), size = field(r, "size");
      if (kind === "horizontal" || kind === "vertical") sk[kind](...pairOrLine(field(r, "what")));
      else if (kind === "length") sk.length(get(a, "a line"), num(size, "a length"));
      else if (kind === "radius") sk.radius(get(a, "an arc"), num(size, "a radius"));
      else if (kind === "distance" || kind === "hdistance" || kind === "vdistance") sk[kind](get(a, "a point"), get(b, "a point"), num(size, "a distance"));
      else sk[kind](get(a, "a line or point"), get(b, "a line, arc or point"));
    }
    sk.ruleName = ""; api.setLine(back);
  }
  function planeOf(p) {
    if (p === undefined || p === false) return api.plane("Top", 0);
    const kind = field(p, "plane");
    if (!kind && typeof p === "string" && ["top", "front", "side", "right"].includes(p.trim().toLowerCase())) throw new Error(`"${p}" in quotes is text, not the plane: write ${p.trim().toLowerCase() === "right" ? "side" : p.trim().toLowerCase()} without the quotes`);
    if (!kind) throw new Error(`that should be a plane (top, front or side, moved along with + or -: top + 10), not ${describe(p)}`);
    const offset = field(p, "offset") || 0;
    if (kind !== "custom") return api.plane(kind[0].toUpperCase() + kind.slice(1), offset);
    const unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
    const n = unit(point(field(p, "normal"), 3, "normal")), u = unit(point(field(p, "across"), 3, "across")), o = point(field(p, "origin"), 3, "origin");
    const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    return { u, v, n, o: o.map((x, i) => x + n[i] * offset), label: "Plane" + (offset ? ` +${offset}` : "") };
  }
}
