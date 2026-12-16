#notice : "A turned-away word now shakes its row: the picture carries a small style that moves the row, and a counter in the picture makes the page draw it again even when the word is the same. When the game ends, share-text writes the result as plain text, each letter followed by a sign for its mark, ready to copy by hand. The last cell, next-ideas, is yours to work through."
#try : "Change the signs in marks-shown, or add your own idea to next-ideas and build it."
title : "Five Letters"
kind : "app"
start : [today : "", secret : "lemon", guess : "", guesses : [], message : "", shake : 0, shaking : false]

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

word-rows : [
  "amber apple arrow baker beach berry bison blade blank blaze"
  "bloom boast bonus brave bread bride brush cable candy cargo"
  "cedar charm chess cider civic clerk cliff clock cloud coach"
  "coast coral crane crown daisy delta diary dozen dream eagle"
  "earth empty enjoy fairy feast field flame float flock flour"
  "focus frost fruit ghost giant globe grain grass green guide"
  "happy heart hedge horse hotel ivory jelly jolly kayak label"
  "lemon light linen llama lunar maple marsh melon mocha money"
  "mount mouse music night north novel olive onion otter paint"
  "paper party peach pilot pizza plant plaza polar pride prize"
  "queen quick quilt radio reach river roast round ruler sauce"
  "scarf scout shape sharp shell shine shore skate slice smile"
  "snack snail solar solid space spice sport stamp storm story"
  "sunny sweet table tiger tooth torch trail train tulip uncle"
  "urban vivid wagon water wheat wheel windy wrist young zebra"
]
dictionary : (word-rows join " " words)

#secret-for : "the word for a day: the days since 1970 go round the dictionary"
secret-for : [today | dictionary (today day-number mod (dictionary count) + 1)]

#verdict : "what to say about a guess, before it is kept"
verdict :
  state |
  true match
    state guess count < 5, "Five letters, please."
    state guess is-in dictionary = false, "{state guess} is not in the dictionary."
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
  squares : row-of-squares [word split "", marks, row-number]
  if (state shaking and (row-number = (made + 1))) ["<g class='shake'>{squares}</g>", squares]

shake-style : "<style>@keyframes shake \{ 0% \{ transform: translateX(0) } 20% \{ transform: translateX(-8px) } 40% \{ transform: translateX(8px) } 60% \{ transform: translateX(-6px) } 80% \{ transform: translateX(6px) } 100% \{ transform: translateX(0) } } .shake \{ animation: shake 0.4s } @media (prefers-reduced-motion: reduce) \{ .shake \{ animation: none } } </style>"

rows-picture :
  state |
  svg-picture [312, 376, [shake-style, "<desc>try {state shake}</desc>"] .. (6 times [row-number | row-shown [state, row-number]])]

#spoken-board : "the board in words, for the picture's description"
spoken-board :
  state |
  tried : (state guesses each [word | "{word}: {score [word, state secret] join ", "}"])
  "Six rows of five squares. {if (tried is-empty) ["No guesses yet.", tried join "; "]}"

#guessed : "a guess made: kept when it is five letters and the game is still on; the message says what happened"
guessed :
  state |
  playing : (status (state) = "playing")
  fine : (playing and (state guess count = 5) and (state guess is-in dictionary))
  reply : verdict (state)
  made : state guess
  state guesses := (if (fine) [state guesses .. [made], state guesses])
  state guess := (if (fine) ["", state guess])
  state shake := (if (playing and (fine = false)) [state shake + 1, state shake])
  state shaking := (playing and (fine = false))
  state message := (if (playing) [reply, ""])
  state

key-rows : ["qwertyuiop", "asdfghjkl", "zxcvbnm"]
alphabet : ("abcdefghijklmnopqrstuvwxyz" split "")
strength : [right : 3, elsewhere : 2, absent : 1]

#pairs-of : "each letter of a guess with its mark"
pairs-of :
  word secret |
  typed-letters : (word split "")
  marks : score [word, secret]
  5 times [place | [typed-letters (place), marks (place)]]

#best-mark : "the best mark a letter has had in any guess: right beats elsewhere, which beats absent; empty when it has not been used"
best-mark :
  letter state |
  seen : (state guesses fold [[], [so-far word | so-far .. (pairs-of [word, state secret])]])
  matches : (seen keep [pair | pair 1 = letter] each [pair | pair 2])
  (matches sort-by [mark | 0 - (strength get mark)]) get 1 else "empty"

#key-square : "one key of the keyboard picture, coloured like a square"
key-square :
  letter mark left top |
  "<rect x='{left}' y='{top}' width='28' height='40' rx='6' fill='{fills get mark}'/><text x='{left + 14}' y='{top + 26}' text-anchor='middle' font-family='sans-serif' font-size='16' font-weight='700' fill='{inks get mark}'>{letter capitalized}</text>"

key-row-parts :
  state row-number |
  keys : (key-rows (row-number) split "")
  offset : [0, 16, 48] (row-number)
  keys count times [place | key-square [keys (place), best-mark [keys (place), state], offset + (place - 1 * 32), row-number - 1 * 46]] join ""

keyboard-picture :
  state |
  svg-picture [316, 132, 3 times [row-number | key-row-parts [state, row-number]]]

keyboard-said :
  state |
  letters-with : [mark | alphabet keep [letter | best-mark [letter, state] = mark] join ""]
  "Letters in the right place: {letters-with "right"}. Elsewhere: {letters-with "elsewhere"}. Not in the word: {letters-with "absent"}."

#share-text : "the result as plain text, with no pictures: a heading, then a row for each guess, each letter followed by its mark (+ right place, ~ elsewhere, - not in the word)"
share-text :
  state |
  tries : (if (status (state) = "won") ["{state guesses count}", "X"])
  heading-line : "{title} {state today ddmmmyyyy} {tries}/6"
  row-line : [word | typed-letters : (word split ""), marks : score [word, state secret], 5 times [place | "{typed-letters (place) capitalized}{marks-shown get (marks (place))}"] join " "]
  [heading-line] .. (state guesses each row-line)

#next-ideas : "where to take it next"
next-ideas : ["A longer dictionary, with a shorter set of words for the answers.", "Hard mode: a clue you have found must be used in the next guess.", "Keys you can tap, so a phone's keyboard can stay away.", "A streak kept from day to day with save.", "Words of another length: the 5 is in score, row-of-squares and the pictures."]

update :
  state event |
  event on match
    "begin", (state today := event today, state secret := secret-for (event today), state)
    "typed", (state guess := (event text small split "" keep [letter | letter >= "a" and (letter <= "z")] take 5 join ""), state message := "", state shaking := false, state)
    "guess", guessed (state)
    "again", (state guesses := [], state guess := "", state message := "", state shaking := false, state)
    any, state

draw :
  state |
  column [
    heading title
    image [rows-picture (state), spoken-board (state)]
    if (state message = "") [nothing, para (state message)]
    if (status (state) = "playing") [row [text-box [text : state guess, hint : "Type a word of five letters", live : true, on : [on : "typed"], enter : [on : "guess"]], button ["Guess", [on : "guess"]]], nothing]
    image [keyboard-picture (state), keyboard-said (state)]
    if (status (state) = "playing") [nothing, column [column (share-text (state) each [line | label line .. [class : "bar"]]), para (next-ideas join " ") .. [class : "quiet"], button ["Play again", [on : "again"]]]]
  ]

tests :
  dictionary count = 150
  secret-for "2026-12-14" != (secret-for "2026-12-15")
  (played : [state words | words fold [state, [so-far word | update [update [so-far, [on : "typed", text : word]], [on : "guess"]]]]], day : update [start, [on : "begin", today : "2026-12-14"]], won : played [day, ["zzzzz", day secret]], [status (won), won guesses count, won shaking, won shake, share-text (won) count, share-text (won) 1]) = ["won", 1, false, 1, 2, "Five Letters 14DEC2026 1/6"]
  (played : [state words | words fold [state, [so-far word | update [update [so-far, [on : "typed", text : word]], [on : "guess"]]]]], day : update [start, [on : "begin", today : "2026-12-14"]], lost : played [day, dictionary keep [word | word != (day secret)] take 6], [status (lost), share-text (lost) count, share-text (lost) 1]) = ["lost", 7, "Five Letters 14DEC2026 X/6"]
  (played : [state words | words fold [state, [so-far word | update [update [so-far, [on : "typed", text : word]], [on : "guess"]]]]], day : update [start, [on : "begin", today : "2026-12-14"]], odd : played [day, ["zzzzz"]], [odd shaking, (rows-picture (odd) includes "class='shake'"), (rows-picture (update [odd, [on : "typed", text : "ab"]]) includes "class='shake'")]) = [true, true, false]
  (share-text (update [start, [on : "begin", today : "2026-12-14"]]) count) = 1
