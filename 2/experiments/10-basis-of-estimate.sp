#about : "A basis-of-estimate paragraph made with text interpolation. Money is printed with thousands separators and no cents; no word does this, so one is written here."
estimate : [
  project : "Synthetic Transit Station"
  class : 3
  base-date : "01DEC2026"
  direct : 182456789.4
  indirect-percent : 14.5
  contingency-percent : 12
  escalation-to : "2031"
  escalation : 21345678.9
  exclusions : ["land", "financing", "HST", "owner's staff"]
]
#money : "a whole number of dollars with commas: three digits a group, padded with zeros"
three : [n | if (n < 10) ["00{n}", if (n < 100) ["0{n}", "{n}"]]]
money : [x |
  n : (x + 0.5 floor)
  go : [k | if (k < 1000) ["{k}", (go (k / 1000 floor)) .. "," .. (three (k mod 1000))]]
  "$" .. (go n)
]
#and-join : "a, b, c and d"
and-join : [xs | n : xs count, if (n < 2) [xs join "", (xs take (n - 1) join ", ") .. " and " .. (xs last)]]
e : estimate
indirect : (e direct * (e indirect-percent %))
subtotal : (e direct + indirect)
contingency : (subtotal * (e contingency-percent %))
total : (subtotal + contingency + (e escalation))
paragraph : "This is a Class {e class} estimate for the {e project}, priced at {e base-date}. Direct costs are {money (e direct)}. Indirect costs are taken as {e indirect-percent} percent of direct costs, {money indirect}, for a subtotal of {money subtotal}. Contingency of {e contingency-percent} percent, {money contingency}, covers the known unknowns of a Class {e class} design. Escalation to {e escalation-to} adds {money (e escalation)}. The total is {money total}. It excludes {and-join (e exclusions)}."
paragraph
