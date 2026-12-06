#note : "Sprout's extended library (ring 2): general extras. It runs inside the standard library's cell (lib.sp), so it sees every name there and nothing above; ring 3 (batteries.sp) runs inside this file's cell. Each word's #note ends with an example and what it gives, and the suite runs every one."

#units : "A small example of units (after Frink): a quantity is an amount in metres and its power (1 a length, 2 an area). Sending a unit multiplies by it, so 3.6 m * 2.4 m (read left to right: (3.6 m * 2.4) m) is an area. Adding different powers is an error."
#measure : "measure [amount, power]: a quantity of that amount in metres to that power. Example: (measure [2, 1] + (3 m)) amount gives 5"
measure : [amount power |
  [
    #kind : "quantity"
    amount : amount
    power : power
    ~m : measure [amount, power + 1]
    ~cm : measure [amount / 100, power + 1]
    ~mm : measure [amount / 1000, power + 1]
    * : [b | measure [amount * (b amount), power + (b power)]]
    + : [b | if (b power = power) [measure [amount + (b amount), power], fail "can't add {b amount} (power {b power}) to {amount} (power {power})"]]
  ]
]
#quantity : "quantity [number, scale]: a length of number times scale metres. Example: quantity [3, 0.01] amount gives 0.03"
quantity : [number scale | measure [number * scale, 1]]

literal-number : literal-number .. [
  #amount : "a plain number is its own amount, so it multiplies a quantity. Example: (2 m * 3) amount gives 6"
  ~amount : number
  #power : "a plain number has power 0. Example: 5 power gives 0"
  power : 0
  #m : "metres: a length. Example: (3 m * 2 m) power gives 2"
  ~m : quantity [number, 1]
  #cm : "centimetres. Example: 250 cm amount gives 2.5"
  ~cm : quantity [number, 0.01]
  #mm : "millimetres. Example: 200 mm amount gives 0.2"
  ~mm : quantity [number, 0.001]
]

literal-cell : literal-cell .. [
  #group : "group f: f is sent each item once, in order; one field per key, in the order keys first appear, holding the items with that key. Example: [1, 2, 3, 4] group [x | x mod 2 match [0, \"even\", any, \"odd\"]] gives [odd : [1, 3], even : [2, 4]]"
  group : [f |
    ks : cell each f
    ids : ks fold [[], [seen k | if (seen keep [s | s = k] #count > 0) [seen, seen .. [k]]]]
    ids each [k | [k, spread [1, cell #count, [i | if (ks i = k) [[cell i], []]]]]] from-pairs
  ]
]

#letters : "the 26 letters as pairs, capital and small, for small and capitalized. Example: letters 4 gives [\"D\", \"d\"]"
letters : 26 times [i | ["ABCDEFGHIJKLMNOPQRSTUVWXYZ" split "" i, "abcdefghijklmnopqrstuvwxyz" split "" i]]

#dates-are-texts :"A date is kept as a text like 2026-12-05 (year, month, day: so dates sort as texts and compare with < and >), and shown as 05DEC2026. These words read such a text; they don't check it's a real day."
literal-text : literal-text .. [
  #small : "the text with its capitals made small (A to Z), so a search for duct finds Duct. Example: \"Duct B2-14\" small gives duct b2-14"
  ~small : (to : letters from-pairs, text split "" fold ["", [a c | l : to get c, a .. (if (l = none) [c, l])]])
  #capitalized : "the text with its first letter made a capital (a field's name as a label). Example: \"cost impact\" capitalized gives Cost impact"
  ~capitalized : (to : letters each [p | [p 2, p 1]] from-pairs, cs : text split "", if (cs count = 0) [text, (u : to get (cs 1), (if (u = none) [cs 1, u]) .. ((cs drop 1) join ""))])
  #digits : "the whole number the text's digits spell; anything that isn't a digit counts as 0. Example: \"0207\" digits gives 207"
  ~digits : text split "" fold [0, [n d | n * 10 + (d match ["1", 1, "2", 2, "3", 3, "4", 4, "5", 5, "6", 6, "7", 7, "8", 8, "9", 9, any, 0])]]
  #day-number : "a date's day number: days since a fixed day long ago, so two dates can be taken one from the other; the year is counted from March, so a leap day falls at a year's end. Example: \"2028-03-01\" day-number - (\"2028-02-28\" day-number) gives 2"
  ~day-number : (p : text split "-" each [t | t digits], y : p 1 - (if (p 2 <= 2) [1, 0]), y * 365 + (y / 4 floor) - (y / 100 floor) + (y / 400 floor) + ((153 * (p 2 + (if (p 2 > 2) [-3, 9])) + 2) / 5 floor) + (p 3) - 1)
  #days-to : "days-to date: the days from this date to that one (calendar days; less than 0 when that one comes first). Example: \"2026-12-03\" days-to \"2027-01-08\" gives 36"
  days-to : [d | d day-number - (text day-number)]
  #weekday : "the day of the week a date falls on. Example: \"2026-12-05\" weekday gives Saturday"
  ~weekday : ["Wednesday", "Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday"] (text day-number mod 7 + 1)
  #ddmmmyyyy : "the date as it's shown: day, month in capitals, year; a text that isn't a date comes back as it is. Example: \"2026-12-05\" ddmmmyyyy gives 05DEC2026"
  ~ddmmmyyyy : (p : text split "-", if (p count < 3) [text, (m : p 2 match ["01", "JAN", "02", "FEB", "03", "MAR", "04", "APR", "05", "MAY", "06", "JUN", "07", "JUL", "08", "AUG", "09", "SEP", "10", "OCT", "11", "NOV", "12", "DEC", any, "?"], "{p 3}{m}{p 1}")])
  #numbered : "numbered [n, width]: an id from a word and a number, width digits at least (3 unless given), so ids sort as texts. Example: [\"rfi\" numbered [5], \"action\" numbered [23, 2]] gives [\"rfi-005\", \"action-23\"]"
  numbered : [n width : 3 | d : "{n}", text .. "-" .. ((width - (d count)) max 0 times [i | "0"] fold ["", [a z | a .. z]]) .. d]
  #next-id : "next-id ids: the id after the highest one of this word's among ids (word-digits), at the width they're written (3 when there are none), so CORE's numbering carries on. Example: [\"action\" next-id [\"action-07\", \"action-22\", \"rfi-030\"], \"potential-change\" next-id [\"potential-change-05\", \"change-order-004\"], \"rfi\" next-id []] gives [\"action-23\", \"potential-change-06\", \"rfi-001\"]"
  next-id : [ids |
    mine : ids keep [i | p : i split "-", p count > 1 and ((p take (p count - 1)) join "-" = text)] each [i | i split "-" last]
    text numbered [mine fold [0, [m x | m max (x digits)]] + 1, if (mine count = 0) [3, mine fold [0, [w x | w max (x count)]]]]
  ]
]
