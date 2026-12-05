title : "Meeting minutes"
kind : "app"
about : "The minutes of a site's meetings: who came, the items discussed, and the action items, each with who does it and by when. Every meeting, item and action is saved as a record where it happens. Dates read DDMMMYYYY; an open action past its due date is marked late. The project, the companies and the people are made up."
requires : ["save"]

#people-are-shared : "the made-up project's people, shared by every app (batteries.sp)"
people : made-up people
company-of : [name | (people keep [p | p name = name]) 1 company]

#samples-are-made-up : "two weekly meetings of a made-up project, saved as records the first time the app opens"
samples :
  meetings : [[kind : "meeting", id : "meeting-001", title : "Weekly coordination", date : "2026-11-26", attendees : ["Dana Okafor", "Mira Castellano", "Owen Brant", "Sana Qureshi"]], [kind : "meeting", id : "meeting-002", title : "Weekly coordination", date : "2026-12-03", attendees : ["Dana Okafor", "Luc Tremblay", "Mira Castellano", "Sana Qureshi", "Theo Lindqvist"]]]
  items : [[kind : "minute-item", id : "item-001", meeting : "meeting-001", text : "Footings at grid C4 go to 1.8 m, to the geotechnical report."], [kind : "minute-item", id : "item-002", meeting : "meeting-002", text : "The level 2 corridor duct meets beam B2-14; mechanical to propose a drop."], [kind : "minute-item", id : "item-003", meeting : "meeting-002", text : "Panel LP-2 may move to the corridor wall."]]
  actions : [[kind : "action", id : "action-001", meeting : "meeting-001", what : "Revise S-101 for the footing depth", who : "Owen Brant", due : "2026-12-02", status : "open"], [kind : "action", id : "action-002", meeting : "meeting-002", what : "Sketch the duct drop at B2-14", who : "Sana Qureshi", due : "2026-12-10", status : "open"], [kind : "action", id : "action-003", meeting : "meeting-002", what : "Mark up LP-2 on the corridor wall", who : "Theo Lindqvist", due : "2026-12-04", status : "done"]]

start :
  today : "2026-12-05", meetings : [], items : [], actions : [], at : "", draft : [title : "", date : ""], item : "", action : [what : "", who : "", due : ""], note : ""

#first-open : "the first time, the made-up records are saved; after that the saved ones are read back"
kept-or : [kind made | kept : kind records, if (kept count = 0) [made each [r | r save, r], kept]]
opened : [s today | s .. [today : today, meetings : kept-or ["meeting", samples meetings], items : kept-or ["minute-item", samples items], actions : kept-or ["action", samples actions]]]

#the-meeting-shown : "the one picked, or else the latest by date"
meeting :
  s |
  picked : s meetings keep [m | m id = (s at)]
  if (picked count > 0) [picked 1, s meetings sort [a b | a date < (b date)] last]

#saved-and-held : "a record saved where it happens, and the state's cell of that kind holding the new one in its place (or at the end)"
put :
  s field r |
  r save
  old : s get field
  s .. ([[field, if (old keep [x | x id = (r id)] count > 0) [old each [x | if (x id = (r id)) [r, x]], old .. [r]]]] from-pairs) .. [note : ""]

new-meeting :
  s |
  d : s draft
  if (d title words count = 0 or (d date = ""))
    s .. [note : "A meeting needs a title and a date."]
    (m : [kind : "meeting", id : "meeting" numbered (s meetings count + 1), title : d title, date : d date, attendees : []], (put [s, "meetings", m]) .. [at : m id, draft : start draft])

#attending-toggles : "pressing a person adds them to the meeting, or takes them off"
attend :
  s name |
  m : meeting s
  put [s, "meetings", m .. [attendees : if (m attendees keep [a | a = name] count > 0) [m attendees keep [a | a != name], m attendees .. [name]]]]

add-item :
  s |
  if (s item words count = 0)
    s .. [note : "Write the item first."]
    (put [s, "items", [kind : "minute-item", id : "item" numbered (s items count + 1), meeting : meeting s id, text : s item]]) .. [item : ""]

#an-action-needs : "what is to be done, who does it, and by when"
add-action :
  s |
  a : s action
  if (a what words count = 0 or (a who = "") or (a due = ""))
    s .. [note : "An action needs what, who and a due date."]
    (put [s, "actions", [kind : "action", id : "action" numbered (s actions count + 1), meeting : meeting s id, what : a what, who : a who, due : a due, status : "open"]]) .. [action : start action]

finish : [s id | put [s, "actions", (s actions keep [a | a id = id]) 1 .. [status : "done"]]]

update :
  state event |
  event on match
    "begin", opened [state, event today]
    "pick", state .. [at : event id, note : ""]
    "draft", state .. [draft : state draft .. ([[event part, event text]] from-pairs)]
    "new", new-meeting state
    "attend", attend [state, event name]
    "item-text", state .. [item : event text]
    "add-item", add-item state
    "action", state .. [action : state action .. ([[event part, event text]] from-pairs)]
    "who", state .. [action : state action .. [who : event name]]
    "add-action", add-action state
    "done", finish [state, event id]
    any, state

#one-action : "an action: what, who and their company, when it's due; done, or a button to mark it done"
action-box :
  s a |
  late : is-late [a, s today]
  column
    row [label "{a id} {a what}", chip (a status), due-chip [a due, late], late-chip late]
    row [para "{a who}, {company-of (a who)}" .. [class : "quiet"], if (a status = "open") [button ["Done", [on : "done", id : a id]], nothing]]

#the-meeting : "the meeting picked: who came, the items discussed, the actions; a box to add each"
meeting-box :
  s m |
  box
    row [heading "{m title}", chip (m date ddmmmyyyy), chip (m id)]
    row ([label "Attendees"] .. (people each [p | button ["{p name}, {p company}", [on : "attend", name : p name]] .. [active : m attendees keep [a | a = (p name)] count > 0]]))
    label "Items discussed"
    column ((s items keep [i | i meeting = (m id)]) each [i | para "{i id}: {i text}"])
    row [text-box [text : s item, on : [on : "item-text"], hint : "An item discussed"], button ["Add item", [on : "add-item"]]]
    label "Action items"
    column ((s actions keep [a | a meeting = (m id)]) each [a | action-box [s, a]])
    text-box [text : s action what, on : [on : "action", part : "what"], hint : "What is to be done"]
    row ([label "Who"] .. (m attendees each [n | button [n, [on : "who", name : n]] .. [active : s action who = n]]))
    row [label "Due", text-box [text : s action due, on : [on : "action", part : "due"], hint : "Due date", kind : "date"], button ["Add action", [on : "add-action"]]]

#the-meetings : "every meeting, newest first, to pick one; and a form for a new one"
meetings-row :
  s |
  box
    row ((s meetings sort [a b | a date > (b date)]) each [m | button ["{m date ddmmmyyyy} {m title}", [on : "pick", id : m id]] .. [active : m id = (meeting s id)]])
    row [text-box [text : s draft title, on : [on : "draft", part : "title"], hint : "New meeting's title"], text-box [text : s draft date, on : [on : "draft", part : "date"], hint : "Date", kind : "date"], button ["New meeting", [on : "new"]]]

draw :
  s |
  open : s actions keep [a | a status = "open"]
  late : s actions keep [a | is-late [a, s today]]
  column
    row [heading title, chip "{open count} actions open", chip "{late count} late" .. [class : if (late count > 0) ["late", ""]], chip "today {s today ddmmmyyyy}"]
    if (s note = "") [nothing, para (s note)]
    meetings-row s
    if (s meetings count = 0) [nothing, meeting-box [s, meeting s]]

#tests-run-the-update : "each step a check of the update, from a state with the made-up records"
tests :
  (s : start .. samples, meeting s id = "meeting-002")
  meeting (start .. samples .. [at : "meeting-001"]) title = "Weekly coordination"
  company-of "Owen Brant" = "Brant Structural"
  is-late [samples actions 1, "2026-12-05"]
  is-late [samples actions 3, "2026-12-05"] = false
  (update [start .. samples, [on : "add-item"]]) note = "Write the item first."
  (update [start .. samples .. [item : "Hoarding along the north lane"], [on : "add-item"]]) items last = [kind : "minute-item", id : "item-004", meeting : "meeting-002", text : "Hoarding along the north lane"]
  (update [start .. samples, [on : "add-action"]]) note = "An action needs what, who and a due date."
  (update [start .. samples .. [action : [what : "Price the hoarding", who : "Luc Tremblay", due : "2026-12-12"]], [on : "add-action"]]) actions last id = "action-004"
  (update [start .. samples, [on : "done", id : "action-001"]]) actions 1 status = "done"
  (update [start .. samples, [on : "attend", name : "Owen Brant"]]) meetings 2 attendees last = "Owen Brant"
  (update [start .. samples, [on : "attend", name : "Dana Okafor"]]) meetings 2 attendees count = 4
  (update [start .. samples .. [draft : [title : "Pre-pour meeting", date : "2026-12-08"]], [on : "new"]]) at = "meeting-003"
  (update [start .. samples, [on : "new"]]) note = "A meeting needs a title and a date."
  draw (start .. samples) tag = "column"
