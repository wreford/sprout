title : "Punch list"
kind : "app"
about : "The punch list of one site: what's left to finish or fix, where it is (level and area), which trade does it, and by when. The trade marks an item done; we check it. Every item and change is saved as a record where it happens. Dates read DDMMMYYYY; an open item past its due date is marked late. The list can be shown by trade, level and area. The project, the trades and the items are made up."
requires : ["save"]

#trades-are-shared : "the made-up project's trades, levels and areas, shared by every app (2/apps/made-up.sp)"
trades : made-up trades each [t | t name]
work-of : [name | (made-up trades keep [t | t name = name]) 1 work]

#samples-are-made-up : "the first items of a made-up project, saved as records the first time the app opens"
samples :
  [kind : "punch", id : "punch-001", what : "Door 114 closer squeaks", level : "Level 1", area : "Lobby", trade : "Stillwater Doors", raised : "2026-11-24", due : "2026-12-01", status : "open"]
  [kind : "punch", id : "punch-002", what : "Touch up paint at the handrail brackets", level : "Level 2", area : "Stair 2", trade : "Copperline Painting", raised : "2026-11-27", due : "2026-12-10", status : "open"]
  [kind : "punch", id : "punch-003", what : "Pot light out at the elevator", level : "Level 2", area : "Corridor", trade : "Brightwire Electric", raised : "2026-11-20", due : "2026-11-28", status : "checked"]
  [kind : "punch", id : "punch-004", what : "Nail pops on the east wall", level : "Level 3", area : "Suites", trade : "Fenwick Drywall", raised : "2026-12-01", due : "2026-12-08", status : "done"]

start :
  today : "2026-12-05", items : [], draft : [what : "", level : "", area : "", trade : "", due : ""], note : "", trade : "all", level : "all", area : "all", open : ""

#first-open : "the first time, the made-up items are saved; after that the saved ones are read back"
opened : [s today | s .. [today : today, items : "punch" records-or samples]]

#an-item-needs : "what's wrong, where (level and area), which trade, and by when"
add-item :
  s |
  d : s draft
  if (d what words count = 0 or (d level = "") or (d area = "") or (d trade = "") or (d due = ""))
    s .. [note : "An item needs what, the level, the area, the trade and a due date."]
    (i : [kind : "punch", id : "punch" numbered (s items count + 1)] .. d .. [raised : s today, status : "open"], i save, s .. [items : s items .. [i], draft : start draft, note : "{i id} added.", open : ""])

#a-change-is-saved : "an item's status changed: saved where it happens, and the state holds the new one"
set-status :
  s id to |
  i : (s items keep [x | x id = id]) 1 .. [status : to]
  i save
  s .. [items : held [s items, i], note : ""]

#ball-in-court : "who has to act next: the trade while it's open, us to check it once the trade says it's done (so it still counts as open), nobody once checked"
ball : [i | i status match ["open", i trade, "done", "us", any, ""]]

#what-is-shown : "the items the trade, level and area chosen let through"
shown : [s | s items keep [i | (s trade = "all" or (i trade = (s trade))) and (s level = "all" or (i level = (s level))) and (s area = "all" or (i area = (s area)))]]

#open-first : "open ones first, then done (waiting to be checked), then checked; each by its due date"
rank : [i | i status match ["open", 1, "done", 2, any, 3]]
in-order : [items | items sort [a b | rank a < (rank b) or (rank a = (rank b) and (a due < (b due)))]]

update :
  state event |
  event on match
    "begin", opened [state, event today]
    "draft", state .. [draft : state draft .. ([[event part, event text]] from-pairs)]
    "pick", state .. [draft : state draft .. ([[event part, event is]] from-pairs)]
    "add", add-item state
    "set", set-status [state, event id, event to]
    "trade", state .. [trade : event is]
    "level", state .. [level : event is]
    "area", state .. [area : event is]
    "open", state .. [open : event is]
    any, state

#the-form : "a new item: what's wrong, its level, area and trade picked from the made-up project's, and a due date"
new-item :
  s |
  d : s draft
  box
    label "New item"
    text-box [text : d what, on : [on : "draft", part : "what"], hint : "What's wrong"]
    choices ["Level", made-up levels, d level, [on : "pick", part : "level"]]
    choices ["Area", made-up areas, d area, [on : "pick", part : "area"]]
    choices ["Trade", trades, d trade, [on : "pick", part : "trade"]]
    row [label "Due", text-box [text : d due, on : [on : "draft", part : "due"], hint : "Due date", kind : "date"], button ["Add item", [on : "add"]]]

#the-filters : "by trade, level and area; the one in use is lit"
filters :
  s |
  box
    choices ["Trade", ["all"] .. trades, s trade, [on : "trade"]]
    choices ["Level", ["all"] .. made-up levels, s level, [on : "level"]]
    choices ["Area", ["all"] .. made-up areas, s area, [on : "area"]]

#one-item : "an item: what and where, its trade, its state and due date; the trade marks it done, we check it"
item-box :
  s i |
  late : is-late [i, s today]
  box
    row [label "{i id} {i what}", chip (i status), due-chip [i due, late], late-chip late, ball-chip (ball i)]
    para "{i level}, {i area}; {i trade} ({work-of (i trade)})" .. [class : "quiet"]
    i status match
      "open", row [button ["Done", [on : "set", id : i id, to : "done"]]]
      "done", row [button ["Checked", [on : "set", id : i id, to : "checked"]], button ["Not done", [on : "set", id : i id, to : "open"]]]
      any, nothing

draw :
  s |
  open : s items keep [i | ball i != ""]
  late : s items keep [i | is-late [i, s today]]
  column
    counts [title, "{open count} open", late count, s today]
    if (s note = "") [nothing, para (s note)]
    folds [s open, new-item s, filters-set [s, start, ["trade", "level", "area"]], filters s]
    (seen : shown s, if (seen count < (s items count)) [para "{seen count} of {s items count} shown" .. [class : "quiet"], nothing])
    column ((in-order (shown s)) each [i | item-box [s, i]])

#tests-run-the-update : "each step a check of the update, from a state with the made-up items: add, done, checked, reopened, filtered, and a late one marked"
tests :
  is-late [samples 1, "2026-12-05"]
  is-late [samples 4, "2026-12-05"] = false
  work-of "Fenwick Drywall" = "drywall"
  (update [start .. [items : samples], [on : "add"]]) note = "An item needs what, the level, the area, the trade and a due date."
  (s : update [start .. [items : samples, draft : [what : "Caulk the tub", level : "Level 3", area : "Suites", trade : "Copperline Painting", due : "2026-12-12"]], [on : "add"]], s items last id = "punch-005" and (s items last status = "open") and (s items last raised = "2026-12-05"))
  (update [start, [on : "pick", part : "trade", is : "Fenwick Drywall"]]) draft trade = "Fenwick Drywall"
  (update [start .. [items : samples], [on : "set", id : "punch-001", to : "done"]]) items 1 status = "done"
  (update [start .. [items : samples], [on : "set", id : "punch-004", to : "checked"]]) items 4 status = "checked"
  (update [start .. [items : samples], [on : "set", id : "punch-004", to : "open"]]) items count = 4
  in-order samples each [i | i id] = ["punch-001", "punch-002", "punch-004", "punch-003"]
  shown (update [start .. [items : samples], [on : "trade", is : "Fenwick Drywall"]]) each [i | i id] = ["punch-004"]
  shown (update [start .. [items : samples], [on : "level", is : "Level 2"]]) each [i | i id] = ["punch-002", "punch-003"]
  shown (start .. [items : samples, level : "Level 2", area : "Corridor"]) each [i | i id] = ["punch-003"]
  samples each [i | ball i] = ["Stillwater Doors", "Copperline Painting", "", "us"]
  (draw (start .. [items : samples])) 1 2 text = "3 open"
  draw (start .. [items : samples]) tag = "column"
