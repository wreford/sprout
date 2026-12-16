#note : "Shapes: an IDE library of plain words that draw numbers for the view words: a sparkline and bars as text for a label, and lines, dots and bars as a picture for image. The IDE's library browser copies a word into the page, with the words of this file it uses."

#sparkline : "sparkline numbers: the numbers as one line of text, a block for each from ▁ (the least) to █ (the most): a trend in the space of a word. Example: sparkline [1, 3, 8, 5, 2] gives ▁▃█▅▂"
sparkline :
  numbers |
  heights : ("▁▂▃▄▅▆▇█" split "")
  least : (numbers fold [numbers 1, [so-far value | so-far min value]])
  most : (numbers fold [numbers 1, [so-far value | so-far max value]])
  numbers each [value | heights (if (most = least) [1, value - least / (most - least) * 7 + 0.5 floor + 1])] join ""

#bar-text : "bar-text [value, most, width]: a bar of text width places long, filled by the value's share of most and dotted after: a chart in a label. Example: bar-text [3, 4, 8] gives ▇▇▇▇▇▇··"
bar-text :
  value most width |
  filled : (if (most <= 0) [0, value / most * width + 0.5 floor max 0 min width])
  "{filled times [place | "▇"] join ""}{(width - filled) times [place | "·"] join ""}"

#bar-chart : "bar-chart [rows, width]: a view of rows, each [name, value], as lines of text: the name, a bar by its share of the largest value, and the value (class bar: every letter one width). Example: (bar-chart [[[\"tea\", 3], [\"cocoa\", 6]], 4]) 1 text gives tea   ▇▇·· 3"
bar-chart :
  rows width |
  most : (rows fold [0, [so-far each-row | so-far max (each-row 2)]])
  longest : (rows fold [0, [so-far each-row | so-far max (each-row 1 count)]])
  column (rows each [each-row | name : each-row 1, label "{name}{(longest - (name count)) times [place | " "] join ""} {bar-text [each-row 2, most, width]} {each-row 2}" .. [class : "bar"]])

#plotted : "plotted [numbers, wide, high]: the numbers as points across a box wide by high, the first at the left and the least at the bottom (a picture's second number runs down), each [across, down]. Example: plotted [[0, 5, 10], 100, 50] gives [[0, 50], [50, 25], [100, 0]]"
plotted :
  numbers wide high |
  least : (numbers fold [numbers 1, [so-far value | so-far min value]])
  most : (numbers fold [numbers 1, [so-far value | so-far max value]])
  gap : (if (numbers count < 2) [0, wide / (numbers count - 1)])
  numbers count times [place | [place - 1 * gap, if (most = least) [high / 2, most - (numbers (place)) / (most - least) * high]]]

#svg-line : "svg-line [points, colour, thickness]: a line through the points, each [across, down], as a part of a picture (svg-picture); the colour as a style sheet writes it, thickness 2 unless given. Example: svg-line [[[0, 0], [10, 5]], \"teal\"] gives <polyline points='0,0 10,5' fill='none' stroke='teal' stroke-width='2' stroke-linejoin='round' stroke-linecap='round'/>"
svg-line : [points colour thickness : 2 | "<polyline points='{points each [point | "{point 1},{point 2}"] join " "}' fill='none' stroke='{colour}' stroke-width='{thickness}' stroke-linejoin='round' stroke-linecap='round'/>"]

#svg-dots : "svg-dots [points, colour, radius]: a dot at each point, each [across, down], as a part of a picture (svg-picture); radius 3 unless given. Example: svg-dots [[[5, 5]], \"teal\"] gives <circle cx='5' cy='5' r='3' fill='teal'/>"
svg-dots : [points colour radius : 3 | points each [point | "<circle cx='{point 1}' cy='{point 2}' r='{radius}' fill='{colour}'/>"] join ""]

#svg-bars : "svg-bars [numbers, wide, high, colour]: a bar for each number, side by side across a box wide by high, the largest as tall as the box, as a part of a picture (svg-picture). Example: svg-bars [[1, 2], 20, 10, \"teal\"] gives <rect x='1' y='5' width='8' height='5' rx='1' fill='teal'/><rect x='11' y='0' width='8' height='10' rx='1' fill='teal'/>"
svg-bars :
  numbers wide high colour |
  most : (numbers fold [0, [so-far value | so-far max value]])
  slot : (wide / (numbers count))
  numbers count times [place | tall : (if (most <= 0) [0, numbers (place) / most * high]), "<rect x='{place - 1 * slot + (slot * 0.1)}' y='{high - tall}' width='{slot * 0.8}' height='{tall}' rx='1' fill='{colour}'/>"] join ""

#svg-picture : "svg-picture [wide, high, parts]: a picture's address for the view word image: the parts (svg-line, svg-dots, svg-bars, or SVG written by hand) on a canvas wide by high with a little room round it. Write colours as rgb(…) or by name: a # would end the address. Example: image [svg-picture [100, 50, [svg-line [[[0, 0], [100, 50]], \"teal\"]]], \"a line\"] tag gives image"
svg-picture : [wide high parts | "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 {wide + 8} {high + 8}'>{parts join ""}</svg>"]
