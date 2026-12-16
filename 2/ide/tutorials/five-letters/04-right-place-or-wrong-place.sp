#notice : "Score gives a mark to each letter of a guess. A letter in its right place is marked first and uses up its copy of the secret; a letter in the wrong place is marked elsewhere only while a spare copy is left. So guessing llama for lemon marks the first l right and the second l absent, because lemon has only one l."
#try : "Change the secret to a word with a repeated letter, such as llama, and guess lemon."
title : "Five Letters"
kind : "app"
start : [secret : "lemon", guess : "", tried : "", message : ""]

fills : [empty : "rgb(44, 38, 82)", right : "rgb(58, 215, 234)", elsewhere : "rgb(255, 79, 168)", absent : "rgb(90, 84, 128)"]
inks : [empty : "rgb(235, 230, 255)", right : "rgb(16, 18, 34)", elsewhere : "rgb(16, 18, 34)", absent : "rgb(235, 230, 255)"]
marks-shown : [empty : "", right : "+", elsewhere : "~", absent : "-"]

#svg-picture : "svg-picture [wide, high, parts]: a picture's address for the view word image: the parts (svg-line, svg-dots, svg-bars, or SVG written by hand) on a canvas wide by high with a little room round it. Write colours as rgb(…) or by name: a # would end the address. Example: image [svg-picture [100, 50, [svg-line [[[0, 0], [100, 50]], \"teal\"]]], \"a line\"] tag gives image"
svg-picture : [wide high parts | "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 {wide + 8} {high + 8}'>{parts join ""}</svg>"]

#square : "one square of the picture: its letter, drawn at its place in its row, its colour from its mark, and a small sign of the mark in the corner, so colour is not the only clue"
square :
  letter mark place row-number |
  left : (place - 1 * 64)
  top : (row-number - 1 * 64)
  "<rect x='{left}' y='{top}' width='56' height='56' rx='8' fill='{fills get mark}' stroke='rgb(120, 112, 190)' stroke-width='{if (mark = "empty") [2, 0]}'/><text x='{left + 28}' y='{top + 38}' text-anchor='middle' font-family='sans-serif' font-size='30' font-weight='700' fill='{inks get mark}'>{letter capitalized}</text><text x='{left + 50}' y='{top + 14}' text-anchor='end' font-family='sans-serif' font-size='13' font-weight='700' fill='{inks get mark}'>{marks-shown get mark}</text>"

#row-of-squares : "five squares side by side: the letters typed so far, each with its mark (empty when it has none)"
row-of-squares :
  typed-letters marks row-number |
  5 times [place | square [typed-letters get place else "", marks get place else "empty", place, row-number]] join ""

#score : "a mark for each letter of the guess: right, elsewhere or absent. A letter in its right place is marked first and uses up its copy of the secret. A wrong-place letter is marked elsewhere only while the secret still has a spare copy of it, so a letter you typed twice is not marked twice when the secret has it once."
score :
  guess secret |
  guess-letters : (guess split "")
  secret-letters : (secret split "")
  places : (5 times [place | place])
  exact : (places each [place | guess-letters (place) = (secret-letters (place))])
  spare : (places keep [place | exact (place) = false] each [place | secret-letters (place)])
  copies-so-far : [place | places keep [other | other <= place and (exact (other) = false) and (guess-letters (other) = (guess-letters (place)))] count]
  copies-spare : [place | spare keep [one | one = (guess-letters (place))] count]
  mark-at : [place | if (exact (place)) ["right", if (copies-so-far (place) <= (copies-spare (place))) ["elsewhere", "absent"]]]
  places each mark-at

#verdict : "what to say about a guess"
verdict :
  state |
  true match
    state guess count < 5, "Five letters, please."
    state guess = (state secret), "Right. The word is {state secret}."
    any, "Not {state guess}. Try again."

update :
  state event |
  event on match
    "typed", (state guess := (event text small split "" keep [letter | letter >= "a" and (letter <= "z")] take 5 join ""), state message := "", state)
    "guess", (state tried := (if (state guess count = 5) [state guess, state tried]), state message := verdict (state), state)
    any, state

draw :
  state |
  column [
    heading title
    image [svg-picture [312, 56, [row-of-squares [state guess split "", if (state tried != "" and (state guess = (state tried))) [score [state tried, state secret], []], 1]]], "squares holding {state guess}"]
    if (state message = "") [nothing, para (state message)]
    row [text-box [text : state guess, hint : "Type a word of five letters", live : true, on : [on : "typed"], enter : [on : "guess"]], button ["Guess", [on : "guess"]]]
  ]

tests :
  score ["lemon", "lemon"] = ["right", "right", "right", "right", "right"]
  score ["melon", "lemon"] = ["elsewhere", "right", "elsewhere", "right", "right"]
  score ["llama", "lemon"] = ["right", "absent", "absent", "elsewhere", "absent"]
  score ["paper", "apple"] = ["elsewhere", "elsewhere", "right", "elsewhere", "absent"]
  update [update [start, [on : "typed", text : "melon"]], [on : "guess"]] tried = "melon"
  update [update [start, [on : "typed", text : "mel"]], [on : "guess"]] tried = ""
