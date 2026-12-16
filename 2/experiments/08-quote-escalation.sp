#about : "QUOTE escalation: each activity priced in 2026 dollars, escalated to the year of its midpoint, compounding by year. Dates as months from JAN2026 (the date words of 03 can't be brought in: there is no word to use another page's names)."
base-year : 2026
#rates : "escalation for each year after the base year, as percents"
rates : [3.5, 3.2, 3, 2.8, 2.8, 2.6, 2.5, 2.5]
#factor : "the compound factor to a year: the product of (1 + rate) for each year from base-year + 1 to that year"
factor : [y | n : (y - base-year), if (n <= 0) [1, (rates take n) fold [1, [f r | f * (1 + (r %))]]]]
months : ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
show-month : [k | "{months (k mod 12 + 1)}{base-year + (k / 12 floor)}"]
activities : (60 times [i | [id : "act-{i}", start : (i * 5 mod 70), months : (i mod 9 + 2), cost-2026 : (i * 4100 mod 250000 + 50000)]])
priced : (activities each [a |
  mid : (a start + (a months / 2) floor)
  year : (base-year + (mid / 12 floor))
  [id : a id, start : show-month (a start), mid-year : year, cost-2026 : a cost-2026, escalated : (a cost-2026 * (factor year) + 0.5 floor)]
])
#years-seen : "the years with work in them: 2026 to 2031 here, written out (no range word for years other than times)"
years : (6 times [k | base-year + k - 1])
summary : (years each [y | in : (priced keep [p | p mid-year = y]), [year : y, factor : factor y, base : (in fold [0, [s p | s + (p cost-2026)]]), escalated : (in fold [0, [s p | s + (p escalated)]])]])
total-base : (priced fold [0, [s p | s + (p cost-2026)]])
total : (priced fold [0, [s p | s + (p escalated)]])
[total-base, total, total - total-base, summary, priced 7]
