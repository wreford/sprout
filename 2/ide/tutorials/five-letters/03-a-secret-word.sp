#notice : "The state now holds a secret word and a message. Pressing Guess, or Enter in the box, sends the guess event, and verdict gives the message to show: too short, right, or wrong. The secret is written in the page, so you can read it; that is fine while you learn."
#try : "Change the secret in start to another word of five letters, and guess it."
title : "Five Letters"
kind : "app"
start : [secret : "lemon", guess : "", message : ""]

fills : [empty : "rgb(44, 38, 82)", right : "rgb(58, 215, 234)", elsewhere : "rgb(255, 79, 168)", absent : "rgb(90, 84, 128)"]
inks : [empty : "rgb(235, 230, 255)", right : "rgb(16, 18, 34)", elsewhere : "rgb(16, 18, 34)", absent : "rgb(235, 230, 255)"]

#svg-picture : "svg-picture [wide, high, parts]: a picture's address for the view word image: the parts (svg-line, svg-dots, svg-bars, or SVG written by hand) on a canvas wide by high with a little room round it. Write colours as rgb(…) or by name: a # would end the address. Example: image [svg-picture [100, 50, [svg-line [[[0, 0], [100, 50]], \"teal\"]]], \"a line\"] tag gives image"
svg-picture : [wide high parts | "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 {wide + 8} {high + 8}'>{parts join ""}</svg>"]

#square : "one square of the picture: its letter, drawn at its place in its row, its colour from its mark"
square :
  letter mark place row-number |
  left : (place - 1 * 64)
  top : (row-number - 1 * 64)
  "<rect x='{left}' y='{top}' width='56' height='56' rx='8' fill='{fills get mark}' stroke='rgb(120, 112, 190)' stroke-width='{if (mark = "empty") [2, 0]}'/><text x='{left + 28}' y='{top + 38}' text-anchor='middle' font-family='sans-serif' font-size='30' font-weight='700' fill='{inks get mark}'>{letter capitalized}</text>"

#row-of-squares : "five squares side by side: the letters typed so far, each with its mark (empty when it has none)"
row-of-squares :
  typed-letters marks row-number |
  5 times [place | square [typed-letters get place else "", marks get place else "empty", place, row-number]] join ""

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
    "guess", (state message := verdict (state), state)
    any, state

draw :
  state |
  column [
    heading title
    image [svg-picture [312, 56, [row-of-squares [state guess split "", [], 1]]], "squares holding {state guess}"]
    if (state message = "") [nothing, para (state message)]
    row [text-box [text : state guess, hint : "Type a word of five letters", live : true, on : [on : "typed"], enter : [on : "guess"]], button ["Guess", [on : "guess"]]]
  ]

tests :
  verdict (start .. [guess := "lemon"]) = "Right. The word is lemon."
  verdict (start .. [guess := "melon"]) = "Not melon. Try again."
  verdict (start .. [guess := "me"]) = "Five letters, please."
  update [update [start, [on : "typed", text : "lemon"]], [on : "guess"]] message = "Right. The word is lemon."
