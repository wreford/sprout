#notice : "The state now keeps every guess made, and the board draws one row for each. The status is worked out from the guesses each time, rather than stored, so it can never disagree with them. After six guesses, or the right word, the box goes away and Play again takes its place."
#try : "Change the 6 in status, the 376 and the 6 in rows-picture to give seven tries."
title : "Five Letters"
kind : "app"
start : [secret : "lemon", guess : "", guesses : [], message : ""]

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

#verdict : "what to say about a guess, before it is kept"
verdict :
  state |
  true match
    state guess count < 5, "Five letters, please."
    state guess = (state secret), "Right. The word is {state secret}."
    state guesses count = 5, "Out of tries. The word was {state secret}."
    any, "Not {state guess}. Tries left: {5 - (state guesses count)}."

#status : "playing, won or lost, worked out from the guesses: nothing extra is kept"
status :
  state |
  true match
    state guesses count > 0 and (state guesses last = (state secret)), "won"
    state guesses count >= 6, "lost"
    any, "playing"

#row-shown : "one row of the picture: a guess already made (marked), the guess being typed, or an empty row"
row-shown :
  state row-number |
  made : (state guesses count)
  word : (true match
    row-number <= made, state guesses (row-number)
    row-number = (made + 1) and (status (state) = "playing"), state guess
    any, "")
  marks : (if (row-number <= made) [score [word, state secret], []])
  row-of-squares [word split "", marks, row-number]

rows-picture :
  state |
  svg-picture [312, 376, 6 times [row-number | row-shown [state, row-number]]]

#spoken-board : "the board in words, for the picture's description"
spoken-board :
  state |
  tried : (state guesses each [word | "{word}: {score [word, state secret] join ", "}"])
  "Six rows of five squares. {if (tried is-empty) ["No guesses yet.", tried join "; "]}"

#guessed : "a guess made: kept when it is five letters and the game is still on; the message says what happened"
guessed :
  state |
  playing : (status (state) = "playing")
  fine : (playing and (state guess count = 5))
  reply : verdict (state)
  made : state guess
  state guesses := (if (fine) [state guesses .. [made], state guesses])
  state guess := (if (fine) ["", state guess])
  state message := (if (playing) [reply, ""])
  state

update :
  state event |
  event on match
    "typed", (state guess := (event text small split "" keep [letter | letter >= "a" and (letter <= "z")] take 5 join ""), state message := "", state)
    "guess", guessed (state)
    "again", (state guesses := [], state guess := "", state message := "", state)
    any, state

draw :
  state |
  column [
    heading title
    image [rows-picture (state), spoken-board (state)]
    if (state message = "") [nothing, para (state message)]
    if (status (state) = "playing") [row [text-box [text : state guess, hint : "Type a word of five letters", live : true, on : [on : "typed"], enter : [on : "guess"]], button ["Guess", [on : "guess"]]], nothing]
    if (status (state) = "playing") [nothing, button ["Play again", [on : "again"]]]
  ]

tests :
  score ["llama", "lemon"] = ["right", "absent", "absent", "elsewhere", "absent"]
  score ["paper", "apple"] = ["elsewhere", "elsewhere", "right", "elsewhere", "absent"]
  status start = "playing"
  (played : [state words | words fold [state, [so-far word | update [update [so-far, [on : "typed", text : word]], [on : "guess"]]]]], won : played [start, ["melon", "llama", "lemon"]], [status (won), won guesses count, won message]) = ["won", 3, "Right. The word is lemon."]
  (played : [state words | words fold [state, [so-far word | update [update [so-far, [on : "typed", text : word]], [on : "guess"]]]]], lost : played [start, ["melon", "melon", "melon", "melon", "melon", "melon"]], [status (lost), lost guesses count, lost message]) = ["lost", 6, "Out of tries. The word was lemon."]
  (played : [state words | words fold [state, [so-far word | update [update [so-far, [on : "typed", text : word]], [on : "guess"]]]]], short : played [start, ["mel"]], [short guesses count, short message]) = [0, "Five letters, please."]
  update [update [start, [on : "typed", text : "melon"]], [on : "again"]] guess = ""
