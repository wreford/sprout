title : "Carbon by component"

kind : "app"

requires : []

about : "The embodied carbon each component carries in its record, largest first, with what happens to it at the end. It reads the components in view (name, part, carbon, cost, end): the carbon field is kept in kg of CO2e, shown here in kg with the total in tonnes, each component's share of the total, and the shares by what becomes of it at the end (reused, returned, recycled, landfill, or other when the record says something else). Read-only."

#samples-are-made-up : "four made-up components of one project, in kg, with the ends a site office's components have"
samples : [[id : "component-pad", project : "pad", name : "Gravel Pad<1>", part : "Gravel Pad", carbon : 6000, cost : 12000, end : "Reused as the laydown base", activity : "activity-pad"], [id : "component-office", project : "pad", name : "Office<1>", part : "Office", carbon : 3000, cost : 20000, end : "Returned to the yard", activity : "activity-office"], [id : "component-stair", project : "pad", name : "Stair<1>", part : "Stair", carbon : 1000, cost : 9000, end : "Steel recycled", activity : "activity-stair"], [id : "component-line", project : "pad", name : "Power Line<1>", part : "Power Line", carbon : 0, cost : 0, end : "", activity : ""]]

view-for-tests : [project : "pad", projects : [[id : "pad", title : "The pad", portfolio : "offices"]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], components : [], page : 1

#end-kind : "what becomes of a component at the end, in one word from its end field: reused, returned, recycled, landfill, or other"
end-kind : [t | said : (t small), if (said includes "reuse") ["reused", if (said includes "return") ["returned", if (said includes "recycl") ["recycled", if (said includes "landfill") ["landfill", "other"]]]]]

carbon-of : [c | v : (c get "carbon"), if (v = none or (v = "")) [0, v]]

#carrying : "the components in view that carry a carbon figure, largest first"
carrying : [s | in-view [s components, s view] keep [c | carbon-of c > 0] sort-by carbon-of reversed]

#total-kg : "the kg of CO2e the components carry together"
total-kg : [cs | cs total-of [c | c carbon]]

#share : "a part of the total as a whole percent"
share : [part total | if (total = 0) [0, part * 100 / total + 0.5 floor]]

#tonnes : "kg as tonnes to one decimal"
tonnes : [kg | kg / 100 + 0.5 floor / 10]

#by-end : "the shares by end, largest first: each [end, kg, share]"
by-end : [cs | total : (total-kg cs), groups : (cs group [c | end-kind (c end)]), groups fields each [k | kg : (groups get k total-of [c | c carbon]), [k, kg, share [kg, total]]] sort-by [e | e 2] reversed]

#one-row : "a component as one line: its part, its kg, its share, its cost and what the record says of its end"
one-row : [c total | row [label (c part), label "{c carbon grouped} kg" .. [class : "quiet"], chip "{share [c carbon, total]}%", label (c cost dollars) .. [class : "quiet"], label (if (c end = "") ["no end recorded", c end])]]

#first-open : "the components, today and the project in view"
opened : [s e | found : "components" records, s .. [today := e today, view := (e project view-of), components := found]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is], page := 1]
    "page", state .. [page := event is]
    any, state

draw :
  s |
  cs : carrying s
  total : (total-kg cs)
  page : (s page min ((cs count + 39) / 40 floor max 1) max 1)
  visible : (cs drop ((page - 1) * 40) take 40)
  left-out : (in-view [s components, s view] count - (cs count))
  column
    row [heading title, chip "{cs count} component{if (cs count = 1) ["", "s"]}", today-label (s today)]
    project-pick (s view)
    if (cs count = 0) [para "No components with a positive carbon allowance in view.", column [headline [["{if (tonnes total < 1000) [tonnes total, tonnes total grouped]} t", "of embodied carbon (CO2e) in {cs count} components"], ["{share [cs 1 carbon, total]}%", "in the {cs 1 part small}, {cs 1 end small}"]], row (by-end cs each [e | chip "{e 1} {e 3}%"]), column ((visible each [c | one-row [c, total]]) .. (if (cs count > 40) [[row [if (page > 1) [button ["Previous", [on : "page", is : (page - 1)]], nothing], label "{(page - 1) * 40 + 1}–{page * 40 min (cs count)} of {cs count}", if (page * 40 < (cs count)) [button ["Next", [on : "page", is : (page + 1)]], nothing]]], []]))]]
    para "Positive recorded CO2e allowances, in kg and tonnes. Totals and end shares include all matching components, not just this page.{if (left-out > 0) [" {left-out} component{if (left-out = 1) [" has", "s have"]} no positive carbon allowance and {if (left-out = 1) ["is", "are"]} left out.", ""]} As the records stand on {s today ddmmmyyyy}." .. [class : "quiet"]

summary : [s | cs : carrying s, [[tonnes (total-kg cs), "t CO2e"], [cs count, "components"]]]

#tests-run-the-page : "from the made-up samples: the order, the total in tonnes, the first share, the shares by end, the headline drawn"
s0 : start .. [view := view-for-tests, components := samples]
tests :
  carrying s0 each [c | c part] = ["Gravel Pad", "Office", "Stair"]
  total-kg (carrying s0) = 10000
  tonnes (total-kg (carrying s0)) = 10
  share [6000, 10000] = 60
  by-end (carrying s0) = [["reused", 6000, 60], ["returned", 3000, 30], ["recycled", 1000, 10]]
  [end-kind "Landfill", end-kind "Serviced and kept", end-kind "Panels reused"] = ["landfill", "other", "reused"]
  summary s0 = [[10, "t CO2e"], [3, "components"]]
  (draw s0) 3 1 1 text = "10 t of embodied carbon (CO2e) in 3 components"
  (summary (s0 .. [components := samples .. [[id : "unpriced-detail", project : "pad"], [id : "missing-allowance", project : "pad", carbon : ""]]])) = [[10, "t CO2e"], [3, "components"]]
