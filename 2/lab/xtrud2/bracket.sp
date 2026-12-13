#note : "Benchmark 1, a bracket: an L of plate, two holes in each leg, the heel and the toe rounded."
leg : 80
height : 60
thickness : 8
width : 60
hole : 9
heel : 4
toe : 3

plate : named [extrude [[[0, 0], [leg, 0], [leg, thickness], [thickness, thickness], [thickness, height], [0, height]], width], "plate"]
#holes : "a drill long enough to go through either leg, laid along Y for the base and along X for the upright"
drill : named [cylinder [hole / 2, thickness + 2], "hole"]
down : at [turn [drill, "x", -90], [0, -1, 0]]
across : at [turn [drill, "y", 90], [-1, 0, 0]]
holes : union [at [down, [30, 0, width / 2]], at [down, [60, 0, width / 2]], at [across, [0, 30, 15]], at [across, [0, 30, width - 15]]]
drilled : subtract [plate, holes]
#edges : "an edge is named by the two faces it joins: side-k is the outline's k-th edge, from point k to point k + 1"
model : fillet [fillet [drilled, heel, [["plate.side-1", "plate.side-6"]]], toe, [["plate.side-2", "plate.side-3"]]]
