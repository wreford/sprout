#about : "The owner's example end to end: every concrete pour in 2032, filtered, checked for scope, funding and package boundaries, and listed for tender. Synthetic data; the date words are copied from 03 (no word brings in another page's names)."
day-of : [y m d |
  yy : (y - (if (m <= 2) [1, 0])), era : (yy / 400 floor), yoe : (yy - (era * 400))
  doy : (153 * (m + (if (m > 2) [-3, 9])) + 2 / 5 floor + d - 1)
  era * 146097 + (yoe * 365 + (yoe / 4 floor) - (yoe / 100 floor) + doy) - 719468
]
date-of : [z |
  zz : (z + 719468), era : (zz / 146097 floor), doe : (zz - (era * 146097))
  yoe : (doe - (doe / 1460 floor) + (doe / 36524 floor) - (doe / 146096 floor) / 365 floor)
  doy : (doe - (365 * yoe + (yoe / 4 floor) - (yoe / 100 floor))), mp : (5 * doy + 2 / 153 floor)
  m : (if (mp < 10) [mp + 3, mp - 9])
  [y : (yoe + (era * 400) + (if (m <= 2) [1, 0])), m : m, d : (doy - (153 * mp + 2 / 5 floor) + 1)]
]
months : ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
show-day : [z | t : date-of z, "{if (t d < 10) ["0{t d}", "{t d}"]}{months (t m)}{t y}"]
#data : "600 activities from 2031 to 2033; a third are concrete pours"
first-day : day-of [2031, 3, 2]
activities : (600 times [i | [id : "a-{i}", kind : (if (i mod 3 = 0) ["pour", "other"]), area : "zone-{i mod 8 + 1}", package : "cwp-0{i mod 8 / 2 floor + 1}", clause : (if (i mod 41 = 0) ["", "03 30 00.{i mod 60 + 1}"]), start : (first-day + (i * 13 / 7 floor)), m3 : (i * 17 mod 140 + 10)]])
#package-boundaries : "each zone belongs to one package; a pour whose package isn't its zone's crosses a boundary"
zone-package : [zone | zone match ["zone-1", "cwp-01", "zone-2", "cwp-01", "zone-3", "cwp-02", "zone-4", "cwp-02", "zone-5", "cwp-03", "zone-6", "cwp-03", "zone-7", "cwp-04", any, "cwp-05"]]
clauses : (60 times [i | "03 30 00.{i}"])
in : [xs v | (xs keep [x | x = v]) count > 0]
#funding : "pours are funded month by month: 400 m3 a month; a pour beyond the month's ceiling waits"
ceiling : 400
in-2032 : (activities keep [a | a kind = "pour" and ((date-of (a start)) y = 2032)])
month-of : [a | (date-of (a start)) m]
used-before : [a | (in-2032 keep [b | month-of b = (month-of a) and (b start < (a start) or (b start = (a start) and (b id < (a id))))]) fold [0, [s b | s + (b m3)]]]
checked : (in-2032 each [a |
  problems : (if (in [clauses, a clause]) [[], ["no scope clause"]]) .. (if (zone-package (a area) = (a package)) [[], ["crosses into {zone-package (a area)}"]]) .. (if (used-before a + (a m3) <= ceiling) [[], ["over the month's funding"]])
  [id : a id, start : show-day (a start), area : a area, package : a package, m3 : a m3, problems : problems]
])
ready : (checked keep [c | c problems count = 0])
#tender : "the tender list: one line a package, with its pours and volume"
packages : ["cwp-01", "cwp-02", "cwp-03", "cwp-04"]
tender : (packages each [p | ps : (ready keep [c | c package = p]), "{p}: {ps count} pours, {ps fold [0, [s c | s + (c m3)]]} m3, first {if (ps count > 0) [ps 1 start, "none"]}"])
[pours-2032 : in-2032 count, ready : ready count, held : ((checked keep [c | c problems count > 0]) take 3), tender : tender]
