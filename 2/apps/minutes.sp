title : "Meeting minutes"
kind : "app"
about : "The meetings of the project in view, CORE's own (one store, decision 80): who came, the items discussed, and the actions, each with who does it and by when. A meeting keeps its items as CORE does, lines in the meeting (Info, Decision, Action); an action is a record of its own in CORE's action log, from its meeting, and the meeting gains its Action line. Every change is kept in CORE's records, so CORE shows it too. Dates read DDMMMYYYY; an open action past its due date is marked late. The meetings can be shown as a calendar (one dragged, or tapped then its new day tapped, moves to that day) and saved as CSV. The project, people and meetings are CORE's demonstration: made up."
requires : ["save"]

#examples-for-tests : "two of CORE's demonstration meetings and three actions, as CORE keeps them (shortened), for the tests cell; the app reads CORE's own"
examples :
  meetings : [[id : "meeting-13", project : "harbour-island", title : "Design review: the compound against its requirements", kind : "Design review", on : "2027-04-07", chair : "Priya Raman", attendees : "Priya Raman, Rui Costa, Aiko Tanaka", status : "Issued", items : [["Info", "Four requirements not met as drawn.", "requirement-101"], ["Action", "Redesign the stair for a 180 mm rise.", "action-01"]]], [id : "meeting-15", project : "harbour-island", title : "Pull plan: site offices to open", kind : "Planning", on : "2027-04-19", chair : "Priya Raman", attendees : "Trades in TaskIAP Interactive Planning", status : "Draft", items : [["Decision", "The stair waits for rev B.", "decision-04"]]]]
  actions : [[id : "action-01", project : "harbour-island", title : "requirement-201: redesign the stair for a 180 mm rise, or explain why not", owner : "Luc Gagnon", due : "2027-04-09", status : "Open", from : "meeting-13", links : ""], [id : "action-07", project : "harbour-island", title : "Plate load tests at four cribs", owner : "Marc Tremblay", due : "2027-04-26", status : "Open", from : "rfi-001", links : ""], [id : "action-10", project : "harbour-island", title : "Book the compound walk with the owner", owner : "Priya Raman", due : "2027-04-26", status : "Done", from : "meeting-13", links : ""]]
view-for-tests : [project : "harbour-island", projects : [[id : "harbour-island", title : "Harbour Island", portfolio : ""]], portfolios : []]

start :
  today : "2027-04-19", who : "", view : [project : "ALL", projects : [], portfolios : []], meetings : [], actions : [], at : "", draft : [title : "", on : ""], item : "", action : [title : "", owner : "", due : ""], note : "", open : "", as : "list"

#first-open : "CORE's meetings and actions, the project in view, and who is using it (a new meeting's chair)"
opened : [s e | s .. [as := kept-as [s, e], today := e today, who := e who, view := (e project view-of), meetings := "meetings" records, actions := "actions" records]]

#the-meeting-shown : "the one picked, or else the latest by date of the project in view; none when there's none"
meeting :
  s |
  mine : in-view [s meetings, s view]
  picked : (mine keep [m | m id = (s at)])
  if (picked count > 0) [picked 1, if (mine count = 0) [none, mine sort-by [m | m on] last]]

#attendees-are-text : "CORE keeps a meeting's attendees as one text, names after commas"
names-of : [m | m attendees split ", " keep [n | n words count > 0]]
#people-to-pick : "everyone at the meetings of the project in view, each once"
people : [s | in-view [s meetings, s view] fold [[], [a m | a .. (names-of m)]] unique]

#saved-and-held : "a record kept in CORE's records under its kind, and the state's cell of that kind holding the new one in its place (or at the end)"
put :
  s kind field r |
  kind save r
  s with [field, held [s get field, r]] .. [note := ""]

#a-meeting-needs : "a title and a date; it's a draft until its minutes are issued, chaired by whoever made it"
new-meeting :
  s |
  d : s draft
  if (d title words count = 0 or (d on = ""))
    s .. [note := "A meeting needs a title and a date."]
    (m : [id : ("meeting" next-id (s meetings each [x | x id])), project : project-for (s view), title : d title, kind : "Project", on : d on, chair : s who, attendees : s who, status : "Draft", items : []], (put [s, "meetings", "meetings", m]) .. [at := m id, draft := start draft])

#attending-toggles : "pressing a person adds them to the meeting, or takes them off"
attend :
  s name |
  m : meeting s
  ns : names-of m
  put [s, "meetings", "meetings", m .. [attendees := ((if (name is-in ns) [ns keep [n | n != name], ns .. [name]]) join ", ")]]

#an-item-is-a-line : "an item discussed: an Info line of the meeting, as CORE writes one"
add-item :
  s |
  m : meeting s
  if (s item words count = 0)
    s .. [note := "Write the item first."]
    (put [s, "meetings", "meetings", m .. [items := m items .. [["Info", s item, ""]]]]) .. [item := ""]

#an-action-needs : "what is to be done, who does it, and by when; it's a record of its own, from its meeting, which gains its Action line"
add-action :
  s |
  a : s action
  m : meeting s
  if (a title words count = 0 or (a owner = "") or (a due = ""))
    s .. [note := "An action needs what, who and a due date."]
    (n : [id : ("action" next-id (s actions each [x | x id])), project : m project, title : a title, owner : a owner, due : a due, status : "Open", from : m id], t : put [s, "actions", "actions", n], (put [t, "meetings", "meetings", m .. [items := m items .. [["Action", a title, n id]]]]) .. [action := start action])

#delete-one : "a meeting deleted: saved marked removed (the host takes it out; the change log keeps its versions and who did it); its actions stay, records of their own"
delete-meeting : [s id | "meetings" save ((s meetings find [m | m id = id]) .. [removed : true]), s .. [meetings := (s meetings keep [m | m id != id]), at := "", open := "", note := "{id} deleted."]]
finish : [s id | put [s, "actions", "actions", (s actions find [a | a id = id]) .. [status := "Done"]]]
issue : [s | put [s, "meetings", "meetings", meeting s .. [status := "Issued"]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is], at := ""]
    "pick", state .. [at := event id, note := ""]
    "show", (m : (state meetings find [r | r id = (event id)]), if (m = none) [state, state .. [view := state view .. [project := ((m get "project") else (state view project))], at := m id, note := ""]])
    "draft", state .. [draft := (state draft with [event part, event text])]
    "new", new-meeting state
    "attend", attend [state, event name]
    "item-text", state .. [item := event text]
    "add-item", add-item state
    "action", state .. [action := (state action with [event part, event text])]
    "who", state .. [action := state action .. [owner := event name]]
    "add-action", add-action state
    "done", finish [state, event id]
    "issue", issue state
    "open", state .. [open := event is]
    "delete", delete-meeting [state, event id]
    "as", state .. [as := event is]
    "set", put [state, "meetings", "meetings", (state meetings find [m | m id = (event id)]) with [event part, said event]]
    any, state

#one-action : "an action: what, who, when it's due; done, or a button to mark it done"
action-box :
  s a |
  late : is-late [a, s today]
  column
    row [label "{a id} {a title}", chip (a status), due-chip [a due, late], late-chip late]
    row [para (a owner) .. [class : "quiet"], if (a status = "Open") [button ["Done", [on : "done", id : a id]], nothing]]

#the-meeting : "the meeting picked: who came, the items discussed, the actions; a box to add each; Issue its minutes"
meeting-box :
  s m |
  box
    row [heading "{m title}", chip (m on ddmmmyyyy), chip (m id), chip (m status), if (m status = "Draft") [button ["Issue", [on : "issue"]], nothing]]
    row ([label "Attendees"] .. (people s each [p | button [p, [on : "attend", name : p]] .. [active : (names-of m keep [n | n = p] count > 0)]]))
    label "Items discussed"
    column (m items each [i | para "{i 1}: {i 2}"])
    row [text-box [text : s item, on : [on : "item-text"], hint : "An item discussed"], button ["Add item", [on : "add-item"]]]
    row [label "Action items", link ["handoff.html?project={m project}&meeting={m id}&day={s today}", [label "Review meeting handoff →"]]]
    column ((s actions keep [a | a from = (m id)]) each [a | action-box [s, a]])
    text-box [text : (s action title), on : [on : "action", part : "title"], hint : "What is to be done"]
    row ([label "Who"] .. (names-of m each [n | button [n, [on : "who", name : n]] .. [active : (s action owner = n)]]))
    row [label "Due", text-box [text : (s action due), on : [on : "action", part : "due"], hint : "Due date", kind : "date"], button ["Add action", [on : "add-action"]]]
    delete-ask [m id, s open = "delete"]

#the-meetings : "every meeting of the project in view, newest first, to pick one; and a form for a new one"
meetings-row :
  s |
  box
    row ((in-view [s meetings, s view] sort-by [m | m on] reversed) each [m | button ["{m on ddmmmyyyy} {m title}", [on : "pick", id : m id]] .. [active : (meeting s != none and (m id = (meeting s id)))]])
    row [text-box [text : (s draft title), on : [on : "draft", part : "title"], hint : "New meeting's title"], text-box [text : (s draft on), on : [on : "draft", part : "on"], hint : "Date", kind : "date"], button ["New meeting", [on : "new"]]]

#the-table : "the meetings of the project in view, as the calendar and a CSV file are drawn from them"
table : [s | [records : (in-view [s meetings, s view] sort-by [m | m on]), columns : [[field : "id", label : "Meeting", lock : true], [field : "title", label : "Title"], [field : "kind", label : "Kind"], [field : "on", label : "On", kind : "date"], [field : "chair", label : "Chair"], [field : "attendees", label : "Attendees"], [field : "status", label : "Status", lock : true]], what : ["meeting", "meetings"], on : [on : "set"], date : "on", today : s today, facts-of : [r | record-facts ["meetings", r, s today]]]]

#summary : "the action items of the project in view in a few figures, for the project's home: open and late"
summary : [s | mine : in-view [s actions, s view], [[mine keep [a | a status = "Open"] count, "actions open"], [mine keep [a | is-late [a, s today]] count, "late", late : true]]]

draw :
  s |
  mine : in-view [s actions, s view]
  open : (mine keep [a | a status = "Open"])
  late : (mine keep [a | is-late [a, s today]])
  m : meeting s
  column
    counts [title, counted [open count, "actions open"], late count, s today]
    project-pick (s view)
    if (s note = "") [nothing, para (s note)]
    row [view-as [s as, ["list", "calendar"]], csv-export ["meetings", table s], link ["handoff.html?project={s view project}&day={s today}", [label "Shift handoff →"]]]
    shown-as [s as, meetings-row s, table s]
    if (m = none) [nothing, meeting-box [s, m]]

#begun-for-tests : "the start with CORE's meetings and actions in it, for the tests cell"
begun : start .. [meetings := examples meetings, actions := examples actions]

#tests-run-the-update : "each step a check of the update, from a state with CORE's meetings and actions"
tests :
  (s : begun, meeting s id = "meeting-15")
  meeting (begun .. [at := "meeting-13"]) kind = "Design review"
  (s : update [begun, [on : "show", id : "meeting-13"]], [s at, s view project, (meeting s) id]) = ["meeting-13", "harbour-island", "meeting-13"]
  (s : update [begun, [on : "show", id : "missing"]], [s at, s view project]) = [begun at, begun view project]
  names-of (examples meetings 1) = ["Priya Raman", "Rui Costa", "Aiko Tanaka"]
  people (begun) = ["Priya Raman", "Rui Costa", "Aiko Tanaka", "Trades in TaskIAP Interactive Planning"]
  is-late [examples actions 1, "2027-04-19"]
  is-late [examples actions 3, "2027-04-19"] = false
  (update [begun, [on : "add-item"]]) note = "Write the item first."
  (update [begun .. [item := "Hoarding along the north lane"], [on : "add-item"]]) meetings 2 items last = ["Info", "Hoarding along the north lane", ""]
  (update [begun, [on : "add-action"]]) note = "An action needs what, who and a due date."
  (s : update [begun .. [at := "meeting-13", action := [title : "Price the hoarding", owner : "Rui Costa", due : "2027-04-26"]], [on : "add-action"]], [s actions last id, s actions last from, s actions last project, s meetings 1 items last]) = ["action-11", "meeting-13", "harbour-island", ["Action", "Price the hoarding", "action-11"]]
  (update [begun, [on : "done", id : "action-01"]]) actions 1 status = "Done"
  (update [begun, [on : "attend", name : "Rui Costa"]]) meetings 2 attendees = "Trades in TaskIAP Interactive Planning, Rui Costa"
  (update [begun .. [at := "meeting-13"], [on : "attend", name : "Rui Costa"]]) meetings 1 attendees = "Priya Raman, Aiko Tanaka"
  (s : update [begun .. [view := view-for-tests, who := "Priya Raman", draft := [title : "Pre-pour meeting", on : "2027-04-21"]], [on : "new"]], [s at, s meetings last chair, s meetings last status, s meetings last project]) = ["meeting-16", "Priya Raman", "Draft", "harbour-island"]
  (update [begun, [on : "new"]]) note = "A meeting needs a title and a date."
  (update [begun, [on : "issue"]]) meetings 2 status = "Issued"
  (draw (begun .. [view := view-for-tests])) 1 2 text = "2 actions open"
  draw (begun) tag = "column"
  (s : update [begun .. [at := "meeting-13", open := "delete"], [on : "delete", id : "meeting-13"]], [s meetings keep [m | m id = "meeting-13"] count, s at, s note]) = [0, "", "meeting-13 deleted."]
  (d : draw (begun .. [as := "calendar"]), m : d 5, s : update [begun, (m on) .. [id : "meeting-13", part : m part, text : "2027-04-08"]], [m tag, m items 1 day, s meetings 1 on, d 4 2 file, d 4 2 rows count]) = ["month", "2027-04-07", "2027-04-08", "meetings.csv", 2]
