#note : "Experiment 6 (idea 8): speaking to PULSE. What the phone heard, turned into one of PULSE's commands and shown back before anything applies: RFI 4 answer the ramp is a switchback gives /rfi rfi-004 answer \"The ramp is a switchback\". Strictly left to right, a sentence is close to a line already: the record, then what to do, then what it needs."

#records-spoken : "the records a crew lead names by voice: the word said, the app that owns them, and how wide their numbers are written (rfi-004, punch-07)"
spoken : [rfi : [app : "rfi", width : 3], punch : [app : "punch", width : 2]]
#actions-spoken : "what can be said to each, the app's own action it means, and whether the words after it are its text"
actions : [
  rfi : [answer : ["answer", true], answered : ["answer", true], close : ["close", false], closed : ["close", false]]
  punch : [done : ["done", false], fixed : ["done", false], checked : ["checked", false], closed : ["checked", false]]
]
#numbers-spoken : "a number heard as a word, as dictation sometimes writes it"
spelled : ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"]
number-of : [w | n : w number, at : (spelled count times [i | i] keep [i | spelled i = w]), if (n != none) [n, if (at count > 0) [at 1, none]]]
#fillers : "words that may come between the record and what to do with it, and between what to do and what it says"
fillers : ["is", "the", "please", "to", "now", "has", "been"]
says-fillers : ["is", "that", "its"]
#plain-words : "the words heard, dots dropped (R.F.I.), the rest of the punctuation and the - in an id made spaces, and number (RFI number 12) left out"
plain : [t | ([",", "?", "!", ":", ";", "\"", "-", "#"] fold [t split "." join "", [x p | x split p join " "]]) words keep [w | w small != "number"]]
#from : "from [words, i, skip]: the place of the first word after place i that isn't one to skip, or past the end"
from : [ws i skip | k : (ws count times [x | x] keep [x | x > i and (skip keep [f | f = (ws x)] count = 0)]), if (k count = 0) [ws count + 1, k 1]]

#heard : "heard text: the command it means and how it reads back, or why there's none. The record (a word and a number), then what to do (or what to do just before the record), then what it says. Example: (heard \"RFI 4 answer the ramp is a switchback\") command gives /rfi rfi-004 answer \"The ramp is a switchback\""
heard : [t |
  ws : plain t
  low : (ws each [w | w small])
  at : (low count - 1 max 0 times [i | i] keep [i | spoken has (low i) and (number-of (low (i + 1)) != none)])
  if (at count = 0)
    [command : "", why : "I heard \"{t}\" but no RFI or punch item with its number."]
    (
      i : at 1, k : (spoken get (low i)), id : (low i numbered [number-of (low (i + 1)), k width]), said : (actions get (low i))
      next : from [low, i + 1, fillers]
      after : (if (next > (low count)) [none, said get (low next)])
      before : (if (i > 1) [said get (low (i - 1)), none])
      a : (if (after != none) [after, before])
      rest : from [low, if (after != none) [next, i + 1], says-fillers]
      text : (ws drop (rest - 1) join " " capitalized)
      if (a = none)
        [command : "", why : "I heard {id}, but not what to do: say {said fields join ", "}."]
        if (a 2 and (text = ""))
          [command : "", why : "I heard {a 1} {id}, but not the {a 1} itself."]
          [command : "/{k app} {id} {a 1}{if (a 2) [" \"{text}\"", ""]}", reads : "{a 1 capitalized} {id}{if (a 2) [": {text}", ""]}"]
    )
]

#tests : "sentences as dictation writes them, and the commands they must give"
tests : [
  (heard "RFI 4 answer the ramp is a switchback") command = "/rfi rfi-004 answer \"The ramp is a switchback\""
  (heard "R.F.I. four, answer: the ramp is a switchback.") command = "/rfi rfi-004 answer \"The ramp is a switchback\""
  (heard "rfi number 12 the answer is yes, 200 amps") command = "/rfi rfi-012 answer \"Yes 200 amps\""
  (heard "close RFI 5") command = "/rfi rfi-005 close"
  (heard "answer RFI 4 the ramp is a switchback") command = "/rfi rfi-004 answer \"The ramp is a switchback\""
  (heard "RFI 5 close") command = "/rfi rfi-005 close"
  (heard "punch 5 is fixed") command = "/punch punch-05 done"
  (heard "RFI-18 answered use one anchor pattern") command = "/rfi rfi-018 answer \"Use one anchor pattern\""
  (heard "RFI 4 answer") why = "I heard answer rfi-004, but not the answer itself."
  (heard "RFI 4 the ramp is a switchback") why = "I heard rfi-004, but not what to do: say answer, answered, close, closed."
  (heard "the ramp is a switchback") command = ""
]
