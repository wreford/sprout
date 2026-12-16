title : "The learning curve"

kind : "app"

requires : []

about : "How much cheaper the next one of each standard item is. For each standard item the portfolio repeats: how many are built so far, and what the next one costs as a share of the first and in dollars. Wright's curve on the labour share: the labour of unit n is the first's times n raised to ln rate over ln 2, rate the portfolio's learning-curve factor (0.9 for a 90% curve); the rest of the item's cost does not change. An item with nothing built yet costs the first's price. Reads the standards (id, project, title, unit; first, the first one's cost in dollars; labour, the labour share of that cost; built), the factors (kind, title, value) and the host's today. The project in view does not narrow it: standards belong to the portfolio. Read-only."

#samples-are-made-up : "made up for the tests: a 90% curve beside another factor, and three standard items: three panels built, one trailer set, no modules yet"
samples :
  factors : [[id : "factor-curve", title : "Repeat the standard: a 90% learning curve", kind : "Learning curve", value : 0.9, basis : "made up"], [id : "factor-winter", title : "Winter", kind : "Weather", value : 1.25, basis : "made up"]]
  standards : [[id : "standard-panel", project : "offices", title : "Hoarding panel", unit : "panel", first : 200, labour : 0.6, built : 3], [id : "standard-trailer", project : "offices", title : "Set an office trailer", unit : "trailer", first : 1000, labour : 1, built : 1], [id : "standard-module", project : "offices", title : "Office module", unit : "module", first : 5000, labour : 0.4, built : 0]]

view-for-tests : [project : "ALL", projects : [], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], standards : [], factors : []

#the-rate : "the portfolio's learning-curve rate: the value of the factor whose kind or title says learning curve (0.9 for a 90% curve); 1, no learning, when there is none or its value is not between 0 and 1"
rate-of : [factors | found : (factors find [x | x kind includes "earning curve" or (x title includes "earning curve")]), rate : (found else [value : 1]) value, if (rate > 0 and (rate < 1)) [rate, 1]]

#each-item : "a standard item with its next unit (built + 1), the share of the first that one costs (the labour share on the curve, the rest unchanged; 1 with nothing built), that share as a whole percent, and its cost in dollars"
item-of :
  item rate |
  slope : (rate ln / (2 ln))
  coming : (item built + 1)
  part : (if (item built = 0) [1, 1 - (item labour) + (item labour * (coming raised-to slope))])
  item .. [next : coming, share : part, percent : (part * 100 + 0.5 floor), cost : (item first * part dollars)]

#the-items : "every standard item worked out on the portfolio's rate, the cheapest next one first (those with nothing built, at the first's price, last)"
items : [s | rate : (rate-of (s factors)), s standards each [item | item-of [item, rate]] sort-by [i | i share]]

#first-open : "CORE's standards and factors, today and the project in view"
opened : [s e | s .. [today := e today, view := (e project view-of), standards := "standards" records, factors := "factors" records]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is]]
    any, state

#one-line : "one standard item as a line: its title, how many are built, the next one's share of the first as a chip (or that nothing is built yet), its cost, and the first's cost"
line : [i | row [label (i title), label "{i built} built" .. [class : "quiet"], if (i built = 0) [chip "nothing built yet: the first's price", chip "next one {i percent}% of the first"], label "next {i cost}", label "first {i first dollars}" .. [class : "quiet"]]]

draw :
  s |
  its : items s
  rate : (rate-of (s factors))
  seen : (its keep [i | i built > 0])
  column
    row [heading title, chip "{its count} standard item{if (its count = 1) ["", "s"]}", chip "a {rate * 100 + 0.5 floor}% curve", today-label (s today)]
    if (its count = 0) [para "No standard items.", headline [[seen count, "items with history"], [its count - (seen count), "with nothing built yet"]]]
    column (its each [i | line i])
    para "Wright's curve on the labour share of each item: each time the number built doubles, the labour of the next one is {rate * 100 + 0.5 floor}% of what it was; the rest of the cost (materials, rentals, the factory's price) stays as it was. The next one's cost is the first's times that share. Standards belong to the portfolio, so the project in view does not narrow this page." .. [class : "quiet"]

#summary : "two figures for the project's home: the cheapest next one as a share of the first (its unit named), and how many items have nothing built yet"
summary : [s | its : items s, if (its count = 0) [[[0, "standard items"]], [[its 1 percent, "% of the first for the next {its 1 unit}"], [its keep [i | i built = 0] count, "items with nothing built yet"]]]]

#tests-run-the-pieces : "from the made-up records: the rate found among the factors (1 when none says learning curve), the items cheapest next first, each one's next unit, share, percent and cost, the heading drawn, the summary"
s0 : start .. [standards := samples standards, factors := samples factors]
tests :
  rate-of (samples factors) = 0.9
  rate-of [[id : "factor-winter", title : "Winter", kind : "Weather", value : 1.25]] = 1
  items s0 each [i | i id] = ["standard-panel", "standard-trailer", "standard-module"]
  (i : (items s0 1), [i next, i percent, i cost]) = [4, 89, "$177.20"]
  (i : (items s0 2), [i percent, i cost]) = [90, "$900.00"]
  (i : (items s0 3), [i share, i percent, i cost]) = [1, 100, "$5,000.00"]
  (draw s0) 1 1 text = "The learning curve"
  summary s0 = [[89, "% of the first for the next panel"], [1, "items with nothing built yet"]]
