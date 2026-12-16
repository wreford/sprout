#about : "A working-day calendar: Monday to Friday, less Ontario statutory holidays; dates printed DDMMMYYYY. A day is a whole number of days from 01JAN1970."
#day-of : "a day from year, month and day (after Howard Hinnant's days_from_civil, public domain)"
day-of : [y m d |
  yy : (y - (if (m <= 2) [1, 0]))
  era : (yy / 400 floor)
  yoe : (yy - (era * 400))
  doy : (153 * (m + (if (m > 2) [-3, 9])) + 2 / 5 floor + d - 1)
  doe : (yoe * 365 + (yoe / 4 floor) - (yoe / 100 floor) + doy)
  era * 146097 + doe - 719468
]
date-of : [z |
  zz : (z + 719468)
  era : (zz / 146097 floor)
  doe : (zz - (era * 146097))
  yoe : (doe - (doe / 1460 floor) + (doe / 36524 floor) - (doe / 146096 floor) / 365 floor)
  doy : (doe - (365 * yoe + (yoe / 4 floor) - (yoe / 100 floor)))
  mp : (5 * doy + 2 / 153 floor)
  d : (doy - (153 * mp + 2 / 5 floor) + 1)
  m : (if (mp < 10) [mp + 3, mp - 9])
  [y : (yoe + (era * 400) + (if (m <= 2) [1, 0])), m : m, d : d]
]
#weekday : "0 Sunday to 6 Saturday; 01JAN1970 was a Thursday"
weekday : [z | z + 4 mod 7]
months : ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
two : [n | if (n < 10) ["0{n}", "{n}"]]
show-day : [z | t : date-of z, "{two (t d)}{months (t m)}{t y}"]
#nth-weekday : "the nth given weekday of a month (n from 1); last-before: the given weekday before a day"
nth-weekday : [y m wd k | first : day-of [y, m, 1], first + (wd - (weekday first) + 7 mod 7) + (k - 1 * 7)]
before : [z wd | z - 1 - (weekday (z - 1) - wd + 7 mod 7)]
#easter : "Easter Sunday, the anonymous Gregorian method"
easter : [y |
  a : (y mod 19), b : (y / 100 floor), c : (y mod 100), d : (b / 4 floor), e : (b mod 4)
  f : (b + 8 / 25 floor), g : (b - f + 1 / 3 floor), h : (19 * a + b - d - g + 15 mod 30)
  i : (c / 4 floor), k : (c mod 4), l : (32 + (2 * e) + (2 * i) - h - k mod 7)
  mm : (a + (11 * h) + (22 * l) / 451 floor)
  month : (h + l - (7 * mm) + 114 / 31 floor)
  day-of [y, month, h + l - (7 * mm) + 114 mod 31 + 1]
]
#observed : "a holiday on a weekend is taken the next Monday; Boxing Day moves past Christmas when both move (a simplification to check against the Employment Standards Act)"
observed : [z | w : weekday z, true match [w = 6, z + 2, w = 0, z + 1, any, z]]
holidays : [y |
  xmas : observed (day-of [y, 12, 25])
  boxing : ((observed (day-of [y, 12, 26])) max (xmas + 1))
  boxing := (if (weekday boxing = 6) [boxing + 2, boxing])
  [observed (day-of [y, 1, 1]), nth-weekday [y, 2, 1, 3], easter y - 2, before [day-of [y, 5, 25], 1], observed (day-of [y, 7, 1]), nth-weekday [y, 9, 1, 1], nth-weekday [y, 10, 1, 2], xmas, boxing]
]
#is-working : "a weekday that is no holiday; the holidays of each year are worked out once, in years"
years : ([2031, 2032, 2033] each [y | [year : y, days : holidays y]])
off : (years fold [[], [acc y | acc .. (y days)]])
is-working : [z | w : weekday z, (w > 0 and (w < 6)) and ((off keep [h | h = z]) count = 0)]
#add-working : "the day n working days after start: the calendar days after it, kept when working, the nth picked (no loop word, so a long enough run of days is made first)"
add-working : [start n | ((n * 2 + 30) times [i | start + i]) keep is-working n]
start : day-of [2032, 3, 22]
finishes : ([5, 20, 60, 250] each [n | [days : n, finish : show-day (add-working [start, n])]])
"Start {show-day start}: " .. (finishes each [f | "{f days} working days, {f finish}"] join "; ")
