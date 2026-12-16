#about : "Funding release gate: each activity's cost spread evenly over its months; the cash flow per month and to date against the funding released per month and to date. The gate holds any month where spending to date passes funding to date."
months : 36
work : (150 times [i | s : (i * 7 mod 30 + 1), [id : "act-{i}", from : s, to : (s + (i mod 6)), cost : (i * 1300 mod 90000 + 20000)]])
#spread : "an activity's cost in month k"
in-month : [a k | if (k >= (a from) and (k <= (a to))) [a cost / (a to - (a from) + 1), 0]]
flow : (months times [k | work fold [0, [t a | t + (in-month [a, k])]]])
#to-date : "running totals: a fold that adds each month's sum to the last, building a cell"
to-date : [xs | xs fold [[], [acc x | acc .. [(if (acc count = 0) [0, acc last]) + x]]]]
#ceiling : "funding released: 200,000 a month for the first year, 300,000 after"
released : (months times [k | if (k <= 12) [200000, 300000]])
#field-names-shadow : "a field named spent inside the gate's records hides the outer spent for the fields after it (NOTES 3), so the outer ones are named apart"
spent-to-date : to-date flow
funded-to-date : to-date released
gate : (months times [k | [month : k, spent : (spent-to-date k floor), funded : funded-to-date k, held : (spent-to-date k > (funded-to-date k))]])
held : (gate keep [g | g held])
round : [x | x + 0.5 floor]
#take-past-the-end : "taking more than there are is an error inside the library, so the take is capped"
[round (flow fold [0, [a b | a + b]]), round (work fold [0, [a w | a + (w cost)]]), held count, held take (1 min (held count)), gate 12]
