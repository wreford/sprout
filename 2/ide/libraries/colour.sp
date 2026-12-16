#note : "Colour: an IDE library of plain words for colours, each a cell [red, green, blue] from 0 to 255: mixing, lightening, how well one reads on another. The IDE's library browser copies a word into the page, with the words of this file it uses."

#mixed : "mixed [first, second, share]: a colour between two: share of the way from the first to the second (half unless given). Example: mixed [[255, 0, 0], [0, 0, 255], 0.25] gives [191, 0, 64]"
mixed : [first second share : 0.5 | 3 times [part | second (part) - (first (part)) * share + (first (part)) + 0.5 floor]]

#lighter : "lighter [colour, share]: the colour mixed that share of the way to white. Example: lighter [[100, 50, 0], 0.5] gives [178, 153, 128]"
lighter : [colour share | mixed [colour, [255, 255, 255], share]]

#darker : "darker [colour, share]: the colour mixed that share of the way to black. Example: darker [[100, 50, 0], 0.5] gives [50, 25, 0]"
darker : [colour share | mixed [colour, [0, 0, 0], share]]

#ramp : "ramp [first, second, steps]: that many colours in even steps from the first to the second. Example: ramp [[0, 0, 0], [100, 200, 50], 3] gives [[0, 0, 0], [50, 100, 25], [100, 200, 50]]"
ramp : [first second steps | steps times [place | mixed [first, second, if (steps = 1) [0, place - 1 / (steps - 1)]]]]

#luminance : "luminance colour: how bright the eye finds it, from 0 (black) to 1 (white): the web's relative luminance, each part made linear and then weighed, green the most. Example: [luminance [255, 255, 255] * 1000 + 0.5 floor, luminance [0, 0, 0], luminance [255, 0, 0] * 1000 + 0.5 floor] gives [1000, 0, 213]"
luminance :
  colour |
  linear : (colour each [part | share : (part / 255), if (share <= 0.03928) [share / 12.92, share + 0.055 / 1.055 raised-to 2.4]])
  linear 1 * 0.2126 + (linear 2 * 0.7152) + (linear 3 * 0.0722)

#contrast-ratio : "contrast-ratio [first, second]: how well one colour reads on the other, from 1 (the same) to 21 (black on white); the web's guideline asks 4.5 or more for text. Example: [contrast-ratio [[0, 0, 0], [255, 255, 255]] + 0.5 floor, contrast-ratio [[119, 119, 119], [255, 255, 255]] * 100 floor] gives [21, 447]"
contrast-ratio :
  first second |
  brighter : (luminance first max (luminance second))
  dimmer : (luminance first min (luminance second))
  brighter + 0.05 / (dimmer + 0.05)

#ink-on : "ink-on colour: black or white, whichever reads better on it. Example: [ink-on [250, 220, 60], ink-on [20, 40, 120]] gives [[0, 0, 0], [255, 255, 255]]"
ink-on : [colour | if (contrast-ratio [colour, [0, 0, 0]] >= (contrast-ratio [colour, [255, 255, 255]])) [[0, 0, 0], [255, 255, 255]]]

#rgb-text : "rgb-text colour: the colour as a style sheet writes it. Example: rgb-text [58, 215, 234] gives rgb(58, 215, 234)"
rgb-text : [colour | "rgb({colour join ", "})"]

#hex-text : "hex-text colour: the colour as six hexadecimal digits after a #. Example: hex-text [58, 215, 234] gives #3ad7ea"
hex-text : [colour | sixteen : ("0123456789abcdef" split ""), "#{colour each [part | "{sixteen (part / 16 floor + 1)}{sixteen (part mod 16 + 1)}"] join ""}"]

#from-hex : "from-hex text: the colour six hexadecimal digits spell, with or without their #, capitals or small. Example: from-hex \"#3AD7EA\" gives [58, 215, 234]"
from-hex :
  text |
  sixteen : ("0123456789abcdef" split "")
  worth : [letter | sixteen place-of [digit | digit = letter] - 1]
  written : (text small split "" keep [letter | letter != "#"])
  3 times [part | worth (written (part * 2 - 1)) * 16 + (worth (written (part * 2)))]
