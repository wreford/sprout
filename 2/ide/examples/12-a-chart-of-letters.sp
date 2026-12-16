#notice : "tally, bar-text and bar-chart were copied in from the IDE's libraries (Library, on the left)."
#try : "Type in the box; then change take 8 to show more letters."
title : "A chart of letters"
kind : "app"
start : [text : "she sells sea shells by the sea shore"]

counted : [text | tally (text small split "" keep [letter | letter >= "a" and (letter <= "z")]) take 8]

update :
  state event |
  event on match
    "typed", (state text := event text, state)
    any, state

draw :
  state |
  column [
    heading "The letters you use most"
    text-box [text : state text, hint : "Type a sentence", live : true, on : [on : "typed"]]
    bar-chart [counted (state text), 24]
  ]

tests :
  counted "Abba" = [["a", 2], ["b", 2]]
  update [start, [on : "typed", text : "tea"]] text = "tea"

#tally : "tally items: how many of each there are, the most first (ties in the order first seen), each [item, how many]. Example: tally [\"tea\", \"cocoa\", \"tea\"] gives [[\"tea\", 2], [\"cocoa\", 1]]"
tally : [items | items unique each [item | [item, items keep [other | other = item] count]] sort-by [pair | 0 - (pair 2)]]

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
