#note : "Sprout's extended library (ring 2): general extras. It runs inside the standard library's cell (lib.sp), so it sees every name there and nothing above; ring 3 (batteries.sp) runs inside this file's cell. Each word's #note ends with an example and what it gives, and the suite runs every one."

#units : "A small example of units (after Frink): a quantity is an amount in metres and its power (1 a length, 2 an area). A unit makes a length from a number, and * multiplies, so 3.6 m * (2.4 m) is an area. Adding different powers is an error."
#measure : "measure [amount, power]: a quantity of that amount in metres to that power. Example: (measure [2, 1] + (3 m)) amount gives 5"
measure : [amount power | [#kind : "quantity", amount : amount, power : power]]
#quantities : "the words a quantity answers (a gene, joined onto the words cells answer below): * multiplies two, + adds two of one power. Reads amount and power. Example: (2 m * (3 m)) power gives 2"
quantities : [
  * : [b | measure [amount * (b amount), power + (b power)]]
  + : [b | if (b power = power) [measure [amount + (b amount), power], fail "can't add {b amount} (power {b power}) to {amount} (power {power})"]]
]
#quantity : "quantity [number, scale]: a length of number times scale metres. Example: quantity [3, 0.01] amount gives 0.03"
quantity : [number scale | measure [number * scale, 1]]

literal-number : literal-number .. [
  #amount : "a plain number is its own amount, so it multiplies a quantity. Example: (2 m * 3) amount gives 6"
  amount : number
  #power : "a plain number has power 0. Example: 5 power gives 0"
  power : 0
  #m : "metres: a length. Example: (3 m * (2 m)) power gives 2"
  m : quantity [number, 1]
  #cm : "centimetres. Example: 250 cm amount gives 2.5"
  cm : quantity [number, 0.01]
  #mm : "millimetres. Example: 200 mm amount gives 0.2"
  mm : quantity [number, 0.001]
  #date : "the date of a day number (days since 01JAN1970), kept as a text like 2026-12-05: day-number the other way (after Howard Hinnant's civil_from_days, public domain). Example: 20792 date gives 2026-12-05"
  date : (
    z : number + 719468, era : z / 146097 floor, doe : z - (era * 146097)
    yoe : doe - (doe / 1460 floor) + (doe / 36524 floor) - (doe / 146096 floor) / 365 floor
    doy : doe - (365 * yoe + (yoe / 4 floor) - (yoe / 100 floor)), mp : 5 * doy + 2 / 153 floor
    d : doy - (153 * mp + 2 / 5 floor) + 1, m : if (mp < 10) [mp + 3, mp - 9], y : yoe + (era * 400) + (if (m <= 2) [1, 0])
    "{y}-{if (m < 10) ["0", ""]}{m}-{if (d < 10) ["0", ""]}{d}"
  )
  #exp : "e to the power of this number (halved down by ln 2, then a series); past 709.78 the answer is too big to hold, an error. Example: 1 exp * 1000000 floor gives 2718281"
  exp : if (number > 709.78) [fail "{number} exp: the answer, about 10^{number * 0.4342944819032518 floor}, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first", (
    k : number / 0.6931471805599453 + 0.5 floor, r : number - (k * 0.6931471805599453)
    s : 18 times [i | i] fold [[1, 1], [t i | [t 1 * r / i, t 2 + (t 1 * r / i)]]] 2
    (if (k < 0) [0 - k, k]) times [i | if (k < 0) [0.5, 2]] fold [s, [a x | a * x]]
  )]
  #ln : "the natural logarithm of a number above 0 (halved or doubled into 1 to 2, then a series). Example: 2 ln * 1000000 floor gives 693147"
  ln : (
    up : [x e | if (x >= 2) [up [x / 2, e + 1], if (x < 1) [up [x * 2, e - 1], [x, e]]]]
    me : if (number > 0) [up [number, 0], fail "{number} ln: only a number above 0 has a logarithm. Check it first: if (x <= 0) [none, x ln]"]
    z : me 1 - 1 / (me 1 + 1)
    me 2 * 0.6931471805599453 + (22 times [i | i] fold [[z, 0], [a i | [a 1 * z * z, a 2 + (a 1 / (2 * i - 1))]]] 2 * 2)
  )
  #raised-to : "raised-to y: this number to the power y (power is a quantity's); y 0 or more for a base of 0, and whole for a base below 0, else an error. Example: [2 raised-to 0.5 * 1000000 floor, -2 raised-to 3] gives [1414213, -8]"
  raised-to : [y |
    if (number = 0) [if (y >= 0) [if (y = 0) [1, 0], fail "0 raised-to {y}: zero to a power below 0 is dividing by zero, which has no answer. Check it first: if (x = 0) [none, x raised-to y]"],
      if (number < 0) [if (y floor = y) [0 - number raised-to y * (if (y mod 2 = 0) [1, -1]), fail "{number} raised-to {y}: a negative number to a power that isn't whole has no answer here. Check it first: if (x < 0) [none, x raised-to y]"],
        (l : number ln * y, if (l > 709.78) [fail "{number} raised-to {y}: the answer, about 10^{l * 0.4342944819032518 floor}, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first", l exp])]]
  ]
  #grouped : "the whole number with a comma every three digits (the Canadian format). Example: 1234567 grouped gives 1,234,567"
  grouped : (w : number floor, if (w < 1000) ["{w}", (r : w mod 1000, "{w / 1000 floor grouped},{if (r < 10) ["00", if (r < 100) ["0", ""]]}{r}")])
  #dollars : "the amount as dollars and cents in the Canadian format, a minus sign first for a credit. Example: [4850 dollars, -1310.5 dollars] gives [\"$4,850.00\", \"-$1,310.50\"]"
  dollars : (cents : (number * 100 max (0 - (number * 100))) + 0.5 floor, c : cents mod 100, "{if (number < 0) ["-", ""]}${cents / 100 floor grouped}.{if (c < 10) ["0", ""]}{c}")
  #trigonometry : "angles are in radians (a full turn is 2 pi, about 6.283); degrees and radians turn one into the other. Worked out in Sprout by series, good to about 15 digits"
  #radians : "this many degrees as radians. Example: 180 radians * 1000000 floor gives 3141592"
  radians : number * 3.141592653589793 / 180
  #degrees : "this many radians as degrees. Example: 3.141592653589793 degrees gives 180"
  degrees : number * 180 / 3.141592653589793
  #sin : "the sine of an angle in radians (the height of a point on a circle of radius 1). Example: [30 radians sin * 1000000 + 0.5 floor, 0 sin] gives [500000, 0]"
  sin : (
    t : 6.283185307179586, r : number - (number / t + 0.5 floor * t)
    20 times [i | i] fold [[r, r], [a i | n : a 1 * r * r / ((2 * i) * (2 * i + 1)) * -1, [n, a 2 + n]]] 2
  )
  #cos : "the cosine of an angle in radians. Example: [60 radians cos * 1000000 + 0.5 floor, 0 cos] gives [500000, 1]"
  cos : number + 1.5707963267948966 sin
  #tan : "the tangent of an angle in radians: sin over cos (a slope as rise over run). Example: 45 radians tan * 1000000 + 0.5 floor gives 1000000"
  tan : number sin / (number cos)
  #atan : "the angle in radians whose tangent this is, between -pi/2 and pi/2. Example: 1 atan degrees * 1000000 + 0.5 floor gives 45000000"
  atan : (
    neg : number < 0, a : if (neg) [0 - number, number], big : a > 1, b : if (big) [1 / a, a]
    h : b / (1 + (1 + (b * b) sqrt)), q : h / (1 + (1 + (h * h) sqrt))
    s : 40 times [i | i] fold [[q, q], [z i | n : z 1 * q * q * -1, [n, z 2 + (n / (2 * i + 1))]]] 2 * 4
    v : if (big) [1.5707963267948966 - s, s]
    if (neg) [0 - v, v]
  )
  #atan2 : "y atan2 x: the angle in radians from the x axis to the point (x, y), from -pi to pi, so every quarter is right (a bearing from east and north offsets); 0 atan2 0 gives 0. Example: [1 atan2 -1 degrees * 1000 + 0.5 floor, -1 atan2 0 degrees] gives [135000, -90]"
  atan2 : [x | if (x > 0) [number / x atan, if (x < 0) [if (number < 0) [number / x atan - 3.141592653589793, number / x atan + 3.141592653589793], if (number > 0) [1.5707963267948966, if (number < 0) [-1.5707963267948966, 0]]]]]
  #asin : "the angle in radians whose sine this is, for a number from -1 to 1; outside that there is no such angle, an error. Example: 0.5 asin degrees * 1000000 + 0.5 floor gives 30000000"
  asin : if (number > 1 or (number < -1)) [fail "{number} asin: only a number from -1 to 1 is a sine. Check it first: if (x > 1 or (x < -1)) [none, x asin], or round a value just past 1 (like 1.0000000002) with x min 1 max -1", number atan2 (1 - (number * number) sqrt)]
  #acos : "the angle in radians whose cosine this is, for a number from -1 to 1; outside that there is no such angle, an error. Example: 0.5 acos degrees * 1000000 + 0.5 floor gives 60000000"
  acos : if (number > 1 or (number < -1)) [fail "{number} acos: only a number from -1 to 1 is a cosine. Check it first: if (x > 1 or (x < -1)) [none, x acos], or round a value just past 1 (like 1.0000000002) with x min 1 max -1", 1.5707963267948966 - (number asin)]
  #to-the-100 : "a forecast amount as dollars to the nearest $100, with no cents (a forecast isn't an invoice; 1.0's way). Example: 512537 to-the-100 gives $512,500"
  to-the-100 : (h : (number max (0 - number)) / 100 + 0.5 floor * 100, "{if (number < 0) ["-", ""]}${h grouped}")
]

literal-cell : literal-cell .. quantities .. [
  #percentile : "percentile q: the item at place q times how many there are (its whole part) plus 1, the items sorted from least (the last, when that's past the end); 1.0's forecast reads its P50 and P80 this way. Example: [5, 1, 4, 2, 3] percentile 0.8 gives 5"
  percentile : [q | s : cell sort [a b | a < b], s ((q * (s count) floor + 1) min (s count))]
  #quantiles : "quantiles qs: for each q, the percentile (as percentile gives it, the items sorted once) and how sure of it so many items make it: half the width of its 95% interval, as 1.0's forecast works it out (the order statistic's). Example: [5, 1, 4, 2, 3] quantiles [0.8] 1 at gives 5"
  quantiles : [qs |
    s : cell sort [a b | a < b], n : s count, item : [i | s (i max 0 min (n - 1) + 1)]
    qs each [q | h : 1.96 * (n * q * (1 - q) sqrt), [at : item (q * n floor), band : item (0 - (0 - (q * n + h) floor)) - (item (q * n - h floor)) / 2]]
  ]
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
  small : (to : letters from-pairs, text split "" fold ["", [a c | l : to get c, a .. (if (l = none) [c, l])]])
  #capitalized : "the text with its first letter made a capital (a field's name as a label). Example: \"cost impact\" capitalized gives Cost impact"
  capitalized : (to : letters each [p | [p 2, p 1]] from-pairs, cs : text split "", if (cs count = 0) [text, (u : to get (cs 1), (if (u = none) [cs 1, u]) .. ((cs drop 1) join ""))])
  #as-id : "the text as a word in an id (a person's name in their own record's id): small, its words joined by -; someone for an empty text. Example: [\"Priya Raman\" as-id, \"\" as-id] gives [\"priya-raman\", \"someone\"]"
  as-id : if (text words count = 0) ["someone", text small words join "-"]
  #includes : "includes part: true when the text has that part in it, anywhere. Example: \"Issued for tender\" includes \"for t\" gives true"
  includes : [part | text split part count > 1]
  #starts-with : "starts-with t: true when the text begins with t (what's typed so far, for completion). Example: [\"/rfi raise\" starts-with \"/rf\", \"rfi\" starts-with \"rfi-\"] gives [true, false]"
  starts-with : [t | n : t count, text count >= n and ((text split "" take n join "") = t)]
  #digits : "the whole number the text's digits spell; anything that isn't a digit counts as 0. Example: \"0207\" digits gives 207"
  digits : text split "" fold [0, [n d | n * 10 + (if (d >= "0" and (d <= "9")) [["1", "2", "3", "4", "5", "6", "7", "8", "9"] keep [c | c <= d] count, 0])]]
  #day-number : "a date's day number: days since 01JAN1970, as 1.0's engine counts them (its dayOf), so two dates can be taken one from the other; the year is counted from March, so a leap day falls at a year's end. Example: \"2026-12-05\" day-number gives 20792"
  day-number : (p : text split "-" each [t | t digits], y : p 1 - (if (p 2 <= 2) [1, 0]), y * 365 + (y / 4 floor) - (y / 100 floor) + (y / 400 floor) + ((153 * (p 2 + (if (p 2 > 2) [-3, 9])) + 2) / 5 floor) + (p 3) - 719469)
  #days-to : "days-to date: the days from this date to that one (calendar days; less than 0 when that one comes first). Example: \"2026-12-03\" days-to \"2027-01-08\" gives 36"
  days-to : [d | d day-number - (text day-number)]
  #weekday : "the day of the week a date falls on. Example: \"2026-12-05\" weekday gives Saturday"
  weekday : ["Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"] (text day-number mod 7 + 1)
  #ddmmmyyyy : "the date as it's shown: day, month in capitals, year; a text that isn't a date comes back as it is. Example: \"2026-12-05\" ddmmmyyyy gives 05DEC2026"
  ddmmmyyyy : (p : text split "-", if (p count < 3) [text, (m : p 2 match ["01", "JAN", "02", "FEB", "03", "MAR", "04", "APR", "05", "MAY", "06", "JUN", "07", "JUL", "08", "AUG", "09", "SEP", "10", "OCT", "11", "NOV", "12", "DEC", any, "?"], "{p 3}{m}{p 1}")])
  #ddmmmyyyy-time : "a date and time (2027-04-19 14:05, as the change log and messages keep them) as it's shown; nothing for an empty text. Example: \"2027-04-19 14:05\" ddmmmyyyy-time gives 19APR2027 14:05"
  ddmmmyyyy-time : (p : text words, if (p count = 0) ["", "{p 1 ddmmmyyyy}{if (p count > 1) [" " .. (p 2), ""]}"])
  #numbered : "numbered [n, width]: an id from a word and a number, width digits at least (3 unless given), so ids sort as texts. Example: [\"rfi\" numbered [5], \"action\" numbered [23, 2]] gives [\"rfi-005\", \"action-23\"]"
  numbered : [n width : 3 | d : "{n}", text .. "-" .. ((width - (d count)) max 0 times [i | "0"] fold ["", [a z | a .. z]]) .. d]
  #next-id : "next-id ids: the id after the highest one of this word's among ids (word-digits), at the width they're written (3 when there are none), so CORE's numbering carries on. Example: [\"action\" next-id [\"action-07\", \"action-22\", \"rfi-030\"], \"potential-change\" next-id [\"potential-change-05\", \"change-order-004\"], \"rfi\" next-id []] gives [\"action-23\", \"potential-change-06\", \"rfi-001\"]"
  next-id : [ids |
    mine : ids keep [i | p : i split "-", p count > 1 and ((p take (p count - 1)) join "-" = text)] each [i | i split "-" last]
    text numbered [mine fold [0, [m x | m max (x digits)]] + 1, if (mine count = 0) [3, mine fold [0, [w x | w max (x count)]]]]
  ]
]
