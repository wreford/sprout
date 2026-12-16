title : "Punch list"
kind : "app"
about : "The punch list of the project in view, CORE's own (one store, decision 80): what's left to finish or fix, where it is, which trade does it, and by when. The trade marks an item done; we check it and close it. Every change is kept in CORE's records, so CORE shows it too. Where is CORE's location, written from the level and area picked (Upper · Stair), with the level and area kept beside it so the list can be shown by them. Dates read DDMMMYYYY; an item past its due date and not done is marked late. The list can be shown by trade, level and area, and as a grid (every field changed in place, a block pasted from a spreadsheet) or a board of cards by status. The project's home draws its chart: the open items by trade. The project, trades and items are CORE's demonstration: made up."
requires : ["save"]

#examples-for-tests : "three of CORE's demonstration items, as CORE keeps them (every field there, empty ones too), and one added here, for the tests cell; the app reads CORE's own"
examples :
  [id : "punch-01", project : "sunfield-fourplex", title : "Upper east door closer adjustment", location : "Upper East", level : "", area : "", trade : "Carpentry", raised : "", due : "", status : "Open"]
  [id : "punch-05", project : "riverside-tower-site-offices", title : "Lower office door closer slams", location : "trailer-101", level : "", area : "", trade : "Rental (Arcbridge)", raised : "", due : "", status : "Open"]
  [id : "punch-06", project : "riverside-tower-site-offices", title : "Hand dryer in the washroom trailer not working", location : "trailer-103", level : "", area : "", trade : "Rental (Arcbridge)", raised : "", due : "", status : "Done"]
  [id : "punch-08", project : "riverside-tower-site-offices", title : "Stair nosing loose at the landing", location : "Upper · Stair", level : "Upper", area : "Stair", trade : "Keel Shoring", raised : "2027-04-12", due : "2027-04-16", status : "Open"]
view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"], [id : "sunfield-fourplex", title : "Sunfield fourplex", portfolio : "capital-projects"]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], items : [], trades : [], draft : [title : "", level : "", area : "", trade : "", due : ""], note : "", trade : "all", level : "all", area : "all", open : "", as : "list", record : "", others : [], link : "", hidden : []

#who-does-it : "the trades to pick from: those on the list already, then CORE's subcontractors"
trades : [items orgs | ((items each [i | i trade]) .. (orgs keep [o | o type = "Subcontractor"] each [o | o name])) keep [t | t != ""] unique]

#first-open : "CORE's punch list, the project in view, and the trades"
opened : [s e | found : "punch" records, firms : trades [found, "orgs" records], s .. [today := e today, view := (e project view-of), items := found, trades := firms, hidden := (e get "columns" else [])]]

#an-item-needs : "what's wrong, where (level and area), which trade, and by when; its number follows CORE's highest"
add-item :
  s |
  d : s draft
  if (d title words count = 0 or (d level = "") or (d area = "") or (d trade = "") or (d due = ""))
    (s note := "An item needs what, the level, the area, the trade and a due date.")
    (i : [id : ("punch" next-id (s items each [x | x id])), project : project-for (s view), location : "{d level} · {d area}"] .. d .. [raised : s today, status : "Open"], "punch" save i, s .. [items := s items .. [i], draft := start draft, note := "{i id} added.", open := ""])

#a-change-is-saved : "an item's field changed (a button, a grid's cell, a card dragged on the board): kept in CORE's records, and the state holds the new one; what's wrong can't be emptied, and the level or area moves the location with it"
set-field :
  s id part v |
  if (part = "title" and (v words count = 0))
    (s note := "An item needs what's wrong.")
    (i : ((s items find [x | x id = id]) with [part, v]), keep-item [s, if (part = "level" or (part = "area")) [i .. [location := "{i level} · {i area}"], i]])
keep-item : [s i | "punch" save i, s .. [items := held [s items, i], note := ""]]

#open-one : "an item open on its own: every other kind's records, for its links both ways"
show : [s id | kin : (record-kinds keep [k | k != "punch"] each [k | k records] fold [[], [a x | a .. x]]), s .. [record := id, others := kin, link := "", note := "", open := ""]]
#link-one : "the id typed linked from the item (ring 3's link-refusal says why not); Take off unlinks one"
add-link : [s id | i : (s items find [x | x id = id]), other : (s link words join " "), why : link-refusal [s others .. (s items), i, other], if (why = "") [(keep-item [s, link-added [i, other]]) .. [link := ""], s .. [note := why]]]
take-off : [s id other | keep-item [s, link-taken-off [s items find [x | x id = id], other]]]
#delete-one : "an item deleted: saved marked removed (the host takes it out; the change log keeps its versions and who did it), and gone from the list"
delete-item : [s id | "punch" save ((s items find [x | x id = id]) .. [removed : true]), s .. [items := (s items keep [x | x id != id]), record := "", open := "", note := "{id} deleted."]]

#ball-in-court : "who has to act next: the trade while it's open, us to check it once the trade says it's done (so it still counts as open), nobody once closed"
ball : [i | i status match ["Open", i trade, "Done", "us", any, ""]]

#what-is-shown : "the items of the project in view that the trade, level and area chosen let through"
shown : [s | in-view [s items, s view] keep [i | (s trade = "all" or (i trade = (s trade))) and (s level = "all" or (i level = (s level))) and (s area = "all" or (i area = (s area)))]]

#open-first : "open ones first, then done (waiting to be checked), then closed; each by its due date"
rank : [i | i status match ["Open", 1, "Done", 2, any, 3]]
in-order : [items | items sort-by [i | [rank i, i due]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", (state view project := event is)
    "draft", (state draft := (state draft with [event part, event text]))
    "pick", (state draft := (state draft with [event part, event is]))
    "add", add-item state
    "set", set-field [state, event id, event part, said event]
    "trade", (state trade := event is)
    "level", (state level := event is)
    "area", (state area := event is)
    "open", (state open := event is)
    "as", (state as := event is)
    "show", show [state, event id]
    "back", state .. [record := "", others := [], link := "", open := "", note := ""]
    "link-text", (state link := event text)
    "link", add-link [state, event id]
    "take-off", take-off [state, event id, event link]
    "delete", delete-item [state, event id]
    "columns", (state hidden := event is)
    any, state

#the-form : "a new item: what's wrong, its level and area (the made-up page's), the trade, and a due date"
new-item :
  s |
  d : s draft
  box
    label "New item"
    text-box [text : d title, on : [on : "draft", part : "title"], hint : "What's wrong"]
    choices ["Level", made-up levels, d level, [on : "pick", part : "level"]]
    choices ["Area", made-up areas, d area, [on : "pick", part : "area"]]
    choices ["Trade", s trades, d trade, [on : "pick", part : "trade"]]
    row [label "Due", text-box [text : d due, on : [on : "draft", part : "due"], hint : "Due date", kind : "date"], button ["Add item", [on : "add"]]]

#the-filters : "by trade, level and area; the one in use is lit"
filters :
  s |
  box
    choices ["Trade", ["all"] .. (s trades), s trade, [on : "trade"]]
    choices ["Level", ["all"] .. made-up levels, s level, [on : "level"]]
    choices ["Area", ["all"] .. made-up areas, s area, [on : "area"]]

#one-item : "an item: what and where, its trade, its state and due date; the trade marks it done, we check it and close it"
item-box :
  s i |
  late : is-late [i, s today]
  box
    row [button [i id, [on : "show", id : i id]], label (i title), chip (i status), if (i due = "") [nothing, due-chip [i due, late]], late-chip late, ball-chip (ball i)]
    para "{i location}; {i trade}" .. [class : "quiet"]
    i status match
      "Open", row [button ["Done", [on : "set", id : i id, part : "status", is : "Done"]]]
      "Done", row [button ["Checked", [on : "set", id : i id, part : "status", is : "Closed"]], button ["Not done", [on : "set", id : i id, part : "status", is : "Open"]]]
      any, nothing

#one-on-its-own : "an item on its own (its number tapped): back to the list; the item; its links both ways; Delete (asked once)"
item-view : [s i | column [row [button ["All items", [on : "back"]]], if (s note = "") [nothing, para (s note)], item-box [s, i], links-box [i, s others .. (s items), s link, [x | if (s items keep [y | y id = (x id)] count > 0) [[on : "show", id : x id], nothing]]], delete-ask [i id, s open = "delete"]]]

#the-columns : "the punch list as a grid and a board: every field changed in place, the location worked out from the level and area, and who has the ball and whether it's late as formulas"
columns : [s | [[field : "id", label : "Item", lock : true], [field : "title", label : "What's wrong"], [field : "status", label : "Status", options : ["Open", "Done", "Closed"]], [field : "level", label : "Level", options : made-up levels], [field : "area", label : "Area", options : made-up areas], [field : "trade", label : "Trade", options : s trades], [field : "due", label : "Due", kind : "date"], [label : "Ball with", step : [i | ball i]], [label : "Late", step : [i | if (is-late [i, s today]) ["late", ""]]]]]
#summary : "the punch list of the project in view in a few figures, for the project's home: open, done and waiting to be checked, late"
summary : [s | mine : in-view [s items, s view], [[mine keep [i | i status = "Open"] count, "open"], [mine keep [i | i status = "Done"] count, "to check"], [mine keep [i | is-late [i, s today]] count, "late", late : true]]]

#heights : "heights counts: each count as a bar's height for a spark, 1 to 8 against the biggest, 0 for none"
heights : [ns | top : (ns fold [0, [m n | m max n]]), ns each [n | if (n = 0) [0, n * 7 / top + 0.5 floor + 1]]]
#spark-chart : "spark-chart [heights, labels]: a small chart for the project's home's tile, drawn as the home draws the finish: one bar a height (0 to 8), then a quiet row of short labels naming the ends or the buckets; an empty spark saying Nothing yet when no bar has a height"
spark-chart :
  hs labels |
  if (hs keep [h | h > 0] count = 0)
    column [row [] .. [class : "spark"], row [label "Nothing yet" .. [class : "quiet"]] .. [class : "quiet"]]
    column [row (hs each [h | label "" .. [class : "b h{h}"]]) .. [class : "spark"], row (labels each [t | label t .. [class : "quiet"]]) .. [class : "quiet"]]
#chart : "the open punch items (the trade's, or done and waiting to be checked) of the project in view by trade, for the project's home's tile: one bar a trade with items, the most first, eight at most, each against the biggest, then the first and last trade named; Nothing yet when none is open"
chart :
  s |
  open : (in-view [s items, s view] keep [i | ball i != ""])
  by : (open each [i | i trade] unique each [t | [t, open keep [i | i trade = t] count]] sort-by [p | 0 - (p 2)] take 8)
  spark-chart [heights (by each [p | p 2]), if (by count > 1) [[by 1 1, by last 1], by each [p | p 1]]]

draw :
  s |
  mine : in-view [s items, s view]
  seen : shown s
  open : (mine keep [i | ball i != ""])
  late : (mine keep [i | is-late [i, s today]])
  one : (s items keep [i | i id = (s record)])
  if (one count > 0)
    item-view [s, one 1]
    column
      counts [title, "{open count} open", late count, s today]
      project-pick (s view)
      if (s note = "") [nothing, para (s note)]
      folds [s open, new-item s, filters-set [s, start, ["trade", "level", "area"]], filters s]
      if (seen count < (mine count)) [para "{seen count} of {mine count} shown" .. [class : "quiet"], nothing]
      row [view-as [s as, ["list", "grid", "board"]], if (s as = "list") [nothing, column-menu [columns s, s hidden, s open = "columns"]]]
      shown-as [s as, column ((in-order seen) each [i | item-box [s, i]]), [records : in-order seen, columns : columns-shown [columns s, s hidden], field : "status", what : ["punch item", "punch items"], on : [on : "set"]]]

#tests-run-the-update : "each step a check of the update, from a state with CORE's items: add, done, checked, reopened, filtered, the project in view, and a late one marked"
tests :
  is-late [examples 4, "2027-04-19"]
  is-late [examples 2, "2027-04-19"] = false
  trades [examples, [[name : "Keel Shoring", type : "Subcontractor"], [name : "Talon Crane", type : "Subcontractor"], [name : "Arcbridge Rentals", type : "Supplier"]]] = ["Carpentry", "Rental (Arcbridge)", "Keel Shoring", "Talon Crane"]
  (update [start .. [items := examples], [on : "add"]]) note = "An item needs what, the level, the area, the trade and a due date."
  (s : update [start .. [items := examples, view := view-for-tests, draft := [title : "Caulk the washroom vanity", level : "Ground", area : "Washroom trailer", trade : "Carpentry", due : "2027-04-26"]], [on : "add"]], [s items last id, s items last status, s items last raised, s items last location, s items last project]) = ["punch-09", "Open", "2027-04-19", "Ground · Washroom trailer", "riverside-tower-site-offices"]
  (update [start, [on : "pick", part : "trade", is : "Keel Shoring"]]) draft trade = "Keel Shoring"
  (update [start .. [items := examples], [on : "set", id : "punch-05", part : "status", is : "Done"]]) items 2 status = "Done"
  (update [start .. [items := examples], [on : "set", id : "punch-06", part : "status", is : "Closed"]]) items 3 status = "Closed"
  (update [start .. [items := examples], [on : "set", id : "punch-06", part : "status", is : "Open"]]) items count = 4
  in-order examples each [i | i id] = ["punch-01", "punch-05", "punch-08", "punch-06"]
  shown (start .. [items := examples, view := view-for-tests]) each [i | i id] = ["punch-05", "punch-06", "punch-08"]
  shown (update [start .. [items := examples, view := view-for-tests], [on : "project", is : "sunfield-fourplex"]]) each [i | i id] = ["punch-01"]
  shown (update [start .. [items := examples], [on : "trade", is : "Rental (Arcbridge)"]]) each [i | i id] = ["punch-05", "punch-06"]
  shown (update [start .. [items := examples], [on : "level", is : "Upper"]]) each [i | i id] = ["punch-08"]
  shown (start .. [items := examples, level := "Upper", area := "Ramp"]) count = 0
  examples each [i | ball i] = ["Carpentry", "Rental (Arcbridge)", "us", "Keel Shoring"]
  (draw (start .. [items := examples])) 1 2 text = "4 open"
  draw (start .. [items := examples]) tag = "column"
  (update [start .. [items := examples], [on : "set", id : "punch-08", part : "level", text : "Ground"]]) items 4 location = "Ground · Stair"
  (update [start .. [items := examples], [on : "set", id : "punch-08", part : "title", text : " "]]) note = "An item needs what's wrong."
  (g : (draw (start .. [items := examples, as := "grid"])) 7, [g tag, g rows count, g cols 1 lock, g cols 8 lock, g rows 3 cells 7 s, g rows 3 cells 8 v, g rows 3 cells 9 s]) = ["grid", 4, true, true, "16APR2027", "Keel Shoring", "late"]
  (b : (draw (start .. [items := examples, as := "board"])) 7, [b tag, b field, b cols 3 options]) = ["board", "status", ["Open", "Done", "Closed"]]
  (s : update [start .. [items := examples, link := "punch-06"], [on : "link", id : "punch-05"]], [s items 2 links, linked-from [s items, "punch-06"] each [i | i id], (update [s, [on : "take-off", id : "punch-05", link : "punch-06"]]) items 2 links]) = ["punch-06", ["punch-05"], ""]
  (v : draw (start .. [items := examples, record := "punch-05", open := "delete"]), [v 3 1 1 text, v 5 1 text]) = ["punch-05", "Delete punch-05?"]
  (s : update [start .. [items := examples, record := "punch-05"], [on : "delete", id : "punch-05"]], [s items count, s record]) = [3, ""]
  (g : (draw (update [start .. [items := examples, as := "grid"], [on : "columns", is : ["level", "area"]]])) 7, g cols count) = 7
  (c : chart (start .. [items := examples, view := view-for-tests]), [c 1 count, c 1 1 class, c 1 2 class, c 2 each [l | l text]]) = [2, "b h8", "b h5", ["Rental (Arcbridge)", "Keel Shoring"]]
  (chart start) 2 1 text = "Nothing yet"
