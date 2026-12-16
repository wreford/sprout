#notice : "curve works out the points; svg-line and svg-picture (the IDE's Shapes library) draw them."
#try : "Slide the loops, or change points from 96 to 8 and see the corners."
title : "A curve with sliders"
kind : "app"
start : [across : 3, down : 2]
points : 96

curve :
  state |
  points + 1 times [place | turn : (place - 1 / points * 360 radians), [turn * (state across) sin + 1 * 100 + 0.5 floor, turn * (state down) cos + 1 * 100 + 0.5 floor]]

update :
  state event |
  event on match
    "across", (state across := event is, state)
    "down", (state down := event is, state)
    any, state

draw :
  state |
  column [
    heading "{state across} loops across, {state down} down"
    image [svg-picture [200, 200, [svg-line [curve state, "rgb(58, 160, 200)", 3]]], "a curve of {state across} loops across and {state down} down"]
    row [label "Across", [tag : "slider", min : 1, max : 9, value : state across, on : [on : "across"], hint : "loops across"]]
    row [label "Down", [tag : "slider", min : 1, max : 9, value : state down, on : [on : "down"], hint : "loops down"]]
  ]

tests :
  curve start count = (points + 1)
  curve start 1 = [100, 200]
  update [start, [on : "down", is : 5]] down = 5

#svg-line : "svg-line [points, colour, thickness]: a line through the points, each [across, down], as a part of a picture (svg-picture); the colour as a style sheet writes it, thickness 2 unless given. Example: svg-line [[[0, 0], [10, 5]], \"teal\"] gives <polyline points='0,0 10,5' fill='none' stroke='teal' stroke-width='2' stroke-linejoin='round' stroke-linecap='round'/>"
svg-line : [points colour thickness : 2 | "<polyline points='{points each [point | "{point 1},{point 2}"] join " "}' fill='none' stroke='{colour}' stroke-width='{thickness}' stroke-linejoin='round' stroke-linecap='round'/>"]

#svg-picture : "svg-picture [wide, high, parts]: a picture's address for the view word image: the parts (svg-line, svg-dots, svg-bars, or SVG written by hand) on a canvas wide by high with a little room round it. Write colours as rgb(…) or by name: a # would end the address. Example: image [svg-picture [100, 50, [svg-line [[[0, 0], [100, 50]], \"teal\"]]], \"a line\"] tag gives image"
svg-picture : [wide high parts | "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 {wide + 8} {high + 8}'>{parts join ""}</svg>"]
