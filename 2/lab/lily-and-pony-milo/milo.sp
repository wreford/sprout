#note : "Lily and Pony Milo: the rules for Milo the pony and Jackson the black cat, who share a stable. Each has a few needs, from 0 to 100. Each need drops slowly, by the hour, while the page is open or closed; Lily's care brings one or two back up. Kind by design: a need never drops below a floor, so neither is ever lost, only sad and sleepy until someone cares for them. The page (index.html) draws them and keeps them in this browser; these rules decide the rest."

#lowest : "the floor: no need drops below it, however long they wait"
lowest : 10
#low : "below this a need shows in a mood"
low : 40

#milo : "the pony: his needs in the order the page shows them, how much each drops in an hour (about a day from full to low), how he starts, what each kind of care gives (riding and playing tire him a little) and how he feels when a need is the lowest and low"
milo : [
  needs : ["food", "water", "clean", "fun", "rest"]
  drops : [food : 4, water : 5, clean : 2, fun : 4, rest : 3]
  fresh : [food : 80, water : 80, clean : 80, fun : 80, rest : 80]
  helps : [hay : [food : 35], apple : [food : 15, fun : 15], carrot : [food : 20, fun : 10], water : [water : 45], brush : [clean : 45, fun : 5], play : [fun : 35, rest : -5], ride : [fun : 45, rest : -10, clean : -5], sleep : [rest : 60]]
  moods : [food : "hungry", water : "thirsty", clean : "dirty", fun : "bored", rest : "sleepy"]
]

#jackson : "the black cat: fewer needs, and he looks after his own coat"
jackson : [
  needs : ["food", "love", "fun"]
  drops : [food : 4, love : 3, fun : 5]
  fresh : [food : 80, love : 80, fun : 80]
  helps : [feed : [food : 45], pet : [love : 45], string : [fun : 45, food : -5]]
  moods : [food : "hungry", love : "lonely", fun : "bored"]
]

#together : "what Milo's care gives Jackson too: he rides along on a ride, and curls up with Milo when Milo sleeps"
together : [ride : [fun : 20, love : 10], sleep : [love : 20]]

#along : "Jackson after Milo's care, when it is one he shares in"
along : [cat care | given [jackson, cat, together get care]]

#kept : "a need kept between the floor and 100"
kept : [v | v max lowest min 100]

#waited : "one of them after some hours with no one there: each need down by its drop for each hour, never below the floor"
waited : [who state hours | who needs fold [state, [s n | s with [n, kept ((s get n) - ((who drops get n) * hours))]]]]

#given : "one of them given what a kind of care gives (none: nothing): each need it names goes up (or a little down), kept between the floor and 100"
given : [who state gift | if (gift = none) [state, who needs fold [state, [s n | s with [n, kept ((s get n) + (gift get n else 0))]]]]]

#cared : "one of them after a kind of care that is theirs"
cared : [who state care | given [who, state, who helps get care]]

#mood : "how one of them feels: happy when nothing is low; sleepy when three or more are (neglected, they only nap and wait); otherwise by the lowest need"
mood : [who state |
  lows : (who needs keep [n | (state get n) < low])
  least : (who needs fold [who needs 1, [a n | if ((state get n) < (state get a)) [n, a]]])
  if (lows is-empty) ["happy", if (lows count > 2) ["sleepy", who moods get least]]
]

#is-night : "night is from 20:00 to 07:00: stars come out, and Jackson curls up with Milo"
is-night : [hour | hour > 19 or (hour < 7)]

#whim : "what Jackson does on his own now and then, from a roll of 1 to 100: at night he curls up with Milo; when happy he naps on Milo's back, chases a butterfly or a mouse, knocks the apple off the shelf (Milo eats it) or gets a nuzzle from Milo; otherwise he sits by his bowl and meows"
whim : [cat hour roll |
  if (is-night hour) ["curl", if (mood [jackson, cat] = "happy") [["nap", "butterfly", "mouse", "apple", "nuzzle"] get (roll mod 5 + 1), "meow"]]
]

#shop : "the stable's upgrades, bought with horseshoes, in the order offered. grows: horseshoes a minute it adds. spot and more: a tap there finds more. pet and eases: a need of Milo's or Jackson's that drops half as fast. pet, care and gives: a kind of care it adds or makes better. Lanterns, the plaque and ribbons make the stable cozier, so horseshoes come a little faster"
shop : [
  [id : "patch", name : "Bigger carrot patch", says : "More carrots to pull", cost : 10, spot : "carrots", more : 1, grows : 1]
  [id : "lanterns", name : "Lanterns", says : "A warm glow at night", cost : 20, grows : 1]
  [id : "tree", name : "Apple tree", says : "Shake it for apples", cost : 30, spot : "apples", more : 3, grows : 1]
  [id : "brush", name : "Soft brush", says : "Milo is clean in one brush", cost : 45, pet : "milo", care : "brush", gives : [clean : 80, fun : 10]]
  [id : "post", name : "Scratching post", says : "Jackson gets bored more slowly", cost : 60, pet : "jackson", eases : "fun"]
  [id : "loft", name : "Hay loft", says : "More hay to fork", cost : 80, spot : "hay", more : 2, grows : 2]
  [id : "trough", name : "Water trough", says : "Fills itself: Milo gets thirsty more slowly", cost : 100, pet : "milo", eases : "water"]
  [id : "plaque", name : "Name plaque", says : "MILO, over his stall", cost : 120, grows : 1]
  [id : "sugar", name : "Sugar cubes", says : "A treat Milo loves", cost : 150, pet : "milo", care : "sugar", gives : [food : 10, fun : 40]]
  [id : "basket", name : "Cozy basket", says : "Jackson gets lonely more slowly", cost : 200, pet : "jackson", eases : "love"]
  [id : "feather", name : "Feather toy", says : "Jackson leaps for it", cost : 250, pet : "jackson", care : "feather", gives : [fun : 70]]
  [id : "ribbons", name : "Ribbons", says : "Prize ribbons on the wall", cost : 300, grows : 3]
]

#item : "the shop's upgrade with that id"
item : [id | shop find [x | x id = id]]

#tune : "one of them with one upgrade of theirs: a need it eases drops half as fast; a care it adds or makes better"
tune : [w x |
  d : (if (x has "eases") [w drops with [x eases, (w drops get (x eases)) / 2], w drops])
  h : (if (x has "care") [w helps with [x care, x gives], w helps])
  w with ["drops", d] with ["helps", h]
]

#tuned : "Milo or Jackson (called by name) with every upgrade bought that is theirs"
tuned : [who called owned | owned fold [who, [w id | x : item id, if ((x get "pet" else "") = called) [tune [w, x], w]]]]

#cheer : "how much faster horseshoes come when they are happy: both happy 2, one 1.5, neither 1"
cheer : [milo-mood cat-mood | [milo-mood, cat-mood] keep [m | m = "happy"] count match [2, 2, 1, 1.5, any, 1]]

#per-minute : "horseshoes found in a minute: one, and what the upgrades bought grow, times the cheer"
per-minute : [owned cheer-now | (1 + (owned total-of [id | item id get "grows" else 0])) * cheer-now]

#away-cap : "a long time away counts as at most two hours of finding horseshoes, so coming back is a nice surprise, never a giant one"
away-cap : 120

#found : "horseshoes found in some minutes, at most away-cap minutes' worth"
found : [rate minutes | rate * (minutes min away-cap)]

#tapped : "horseshoes a tap finds at a spot: one at the carrot patch or the hay, none at the apple tree until it is bought; each upgrade there adds its more"
tapped : [owned spot | (spot match ["apples", 0, any, 1]) + (owned total-of [id | x : item id, if ((x get "spot" else "") = spot) [x more, 0]])]

#can-buy : "an upgrade can be bought once, with enough horseshoes"
can-buy : [shoes owned id | (id is-in owned) = false and ((item id) cost <= shoes)]

#tests : "the rules, checked"
tests : [
  mood [milo, milo fresh] = "happy"
  (waited [milo, milo fresh, 1000]) food = lowest
  mood [milo, waited [milo, milo fresh, 1000]] = "sleepy"
  mood [milo, milo fresh with ["food", 20]] = "hungry"
  mood [milo, milo fresh with ["clean", 30]] = "dirty"
  (cared [milo, milo fresh with ["food", 20], "hay"]) food = 55
  (cared [milo, milo fresh, "sleep"]) rest = 100
  (cared [milo, milo fresh with ["rest", 12], "ride"]) rest = lowest
  mood [milo, cared [milo, waited [milo, milo fresh, 1000], "apple"]] = "sleepy"
  mood [jackson, jackson fresh with ["love", 20]] = "lonely"
  (along [jackson fresh, "ride"]) fun = 100
  along [jackson fresh, "brush"] = (jackson fresh)
  whim [jackson fresh, 23, 7] = "curl"
  whim [jackson fresh, 12, 2] = "mouse"
  whim [jackson fresh, 12, 3] = "apple"
  whim [jackson fresh, 12, 9] = "nuzzle"
  whim [jackson fresh with ["food", 20], 12, 2] = "meow"
  is-night 22 and (is-night 12 = false)
  per-minute [[], 1] = 1
  per-minute [["patch", "tree", "brush"], 2] = 6
  cheer ["happy", "happy"] = 2
  cheer ["happy", "bored"] = 1.5
  cheer ["sleepy", "lonely"] = 1
  found [2, 10000] = 240
  tapped [[], "apples"] = 0
  tapped [["tree"], "apples"] = 3
  tapped [["patch", "loft"], "carrots"] = 2
  (tuned [milo, "milo", ["trough", "post"]]) drops water = 2.5
  (tuned [jackson, "jackson", ["trough", "post"]]) drops fun = 2.5
  (cared [tuned [milo, "milo", ["sugar"]], milo fresh, "sugar"]) fun = 100
  (cared [tuned [milo, "milo", ["brush"]], milo fresh with ["clean", 10], "brush"]) clean = 90
  can-buy [10, [], "patch"]
  can-buy [10, ["patch"], "patch"] = false
  can-buy [9, [], "patch"] = false
]
