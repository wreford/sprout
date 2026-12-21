title : "Change orders"
kind : "app"
about : "The changes of the project in view, CORE's own (one store, decision 80). A change starts as a potential change, in draft: what it is and its cause (an owner request, a design change, a site condition, or an RFI, linked by its number). It's priced (its value in dollars, less than 0 for a credit, and the days it adds to the schedule, with the basis of the price), sent to the owner (pending), then approved, when it becomes a change order, or rejected. Every change is kept in CORE's records, so CORE shows it too. Totals at the top; the list can be shown by status, or as a calendar by the day each was raised (a change dragged, or tapped then its new day tapped, moves it), and saved as CSV; each change can be deleted (asked once; the change log keeps it). The project and the changes are CORE's demonstration: made up."
requires : ["save"]

causes : ["owner request", "design change", "site condition", "RFI"]

#a-change-record : "CORE's changes: kind is Potential change until approved, then Change order (the id stays); value and days are numbers, empty until priced (SCOPE and QUOTE will read them: decision 71)"
#examples-for-tests : "four of CORE's demonstration changes, as CORE keeps them (every field there, empty ones too), and one added here, for the tests cell; the app reads CORE's own"
examples :
  [id : "potential-change-01", project : "harbour-island", title : "Two more portable toilets for the tower's peak", kind : "Potential change", reason : "requirement-101", cause : "", value : 7920, days : 0, basis : "", status : "Pending", raised : "2027-04-16", submitted : "", decided : "", links : "requirement-101, action-04"]
  [id : "potential-change-02", project : "harbour-island", title : "Stair to 180 mm risers, 1070 mm guard, switchback ramp", kind : "Potential change", reason : "requirement-201", cause : "", value : 18600, days : 4, basis : "", status : "Pending", raised : "2027-04-16", submitted : "", decided : "", links : "rfi-002, rfi-003, rfi-004"]
  [id : "change-order-001", project : "harbour-island", title : "200 A temporary service", kind : "Change order", reason : "rfi-011: sized for the tower crane", cause : "", value : 6400, days : 0, basis : "", status : "Approved", raised : "2027-04-02", submitted : "", decided : "", links : "rfi-011"]
  [id : "potential-change-06", project : "harbour-island", title : "Spalled pad edge at the stair repaired", kind : "Potential change", reason : "", cause : "site condition", value : "", days : "", basis : "", status : "Draft", raised : "2027-04-18", submitted : "", decided : "", links : ""]
  [id : "potential-change-03", project : "elsewhere", title : "Rakers in place of east tiebacks", kind : "Potential change", reason : "No encroachment agreement (rfi-007)", cause : "", value : 850000, days : 25, basis : "", status : "Draft", raised : "2027-04-14", submitted : "", decided : "", links : "rfi-007"]
view-for-tests : [project : "harbour-island", projects : [[id : "harbour-island", title : "Harbour Island", portfolio : ""], [id : "elsewhere", title : "Elsewhere", portfolio : ""]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], changes : [], rfis : [], draft : [title : "", cause : "", rfi : ""], price : [id : "", value : "", days : "", basis : ""], note : "", status : "all", open : "", asked : "", as : "list", page : 1

#first-open : "CORE's changes, the project in view, and its RFIs' numbers, for linking"
opened : [s e | seen : (e project view-of), ids : (in-view ["rfis" records, seen] each [r | r id]), s .. [as := kept-as [s, e], today := e today, view := seen, changes := "changes" records, rfis := ids]]

total : [cs | cs fold [0, [t c | t + (if (c value = "") [0, c value])]]]
#pending-means : "pending: not yet approved or rejected (in draft, priced, or with the owner)"
pending : [c | c status != "Approved" and (c status != "Rejected")]

#raise-one : "a potential change, in draft: what it is and its cause; one caused by an RFI names it, and links it; its number follows CORE's highest"
raise :
  s |
  d : s draft
  if (d title words count = 0 or (d cause = "") or (d cause = "RFI" and (d rfi words count = 0)))
    s .. [note := "A change needs what it is and its cause (and the RFI's number when an RFI caused it)."]
    (c : [id : ("potential-change" next-id (s changes each [x | x id])), project : project-for (s view), title : d title, kind : "Potential change", reason : (if (d cause = "RFI") [d rfi, ""]), cause : d cause, value : "", days : "", basis : "", status : "Draft", raised : s today, submitted : "", decided : "", links : (if (d cause = "RFI") [d rfi, ""])], "changes" save c, s .. [changes := s changes .. [c], draft := start draft, note := "{c id} raised.", open := ""])

#a-change-is-saved : "a change changed by f: kept in CORE's records, and the state holds the new one"
change :
  s id f |
  c : f (s changes find [x | x id = id])
  "changes" save c
  s .. [changes := held [s changes, c], note := ""]

#delete-one : "a change deleted: saved marked removed (the host takes it out; the change log keeps its versions and who did it), and gone from the list"
delete-change : [s id | "changes" save ((s changes find [x | x id = id]) .. [removed : true]), s .. [changes := (s changes keep [x | x id != id]), open := "", asked := "", note := "{id} deleted."]]

#pricing-needs : "a value and the days (numbers, either may be less than 0) and the basis for them"
price :
  s |
  p : s price
  dollars : (p value number)
  span : (p days number)
  if (dollars = none or (span = none) or (p basis words count = 0))
    s .. [note := "A price needs the value in dollars, the schedule days (0 for none) and the basis."]
    (change [s, p id, [c | c .. [value := dollars, days := span, basis := p basis, status := "Priced"]]]) .. [price := start price]

#approved-is-a-change-order : "an approved change becomes a change order (its id stays, as CORE keeps potential-change-05)"
decide : [s id result | change [s, id, [c | c .. [status := result, decided := s today, kind := (if (result = "Approved") ["Change order", c kind])]]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is], page := 1]
    "draft", state .. [draft := (state draft with [event part, event text])]
    "pick", state .. [draft := (state draft with [event part, event is])]
    "raise", raise state
    "pricing", state .. [price := ((if (state price id = (event id)) [state price, start price .. [id := event id]]) with [event part, event text])]
    "price", price state
    "submit", change [state, event id, [c | c .. [status := "Pending", submitted := state today]]]
    "decide", decide [state, event id, event result]
    "status", state .. [status := event is, page := 1]
    "open", state .. [open := event is, asked := (event get "id" else "")]
    "delete", delete-change [state, event id]
    "as", state .. [as := event is, page := 1]
    "page", state .. [page := event is]
    "set", change [state, event id, [c | c with [event part, said event]]]
    any, state

#in-order : "pending ones first, in the order they go (draft, priced, with the owner), then approved, then rejected; each by number"
#statuses : "a change's statuses, said once (allowed): every-case below must give each one a place, and a misspelt one stops the page as it loads"
statuses : allowed ["Draft", "Priced", "Pending", "Approved", "Rejected"]
place-of-status : (statuses every-case ["Draft", 1, "Priced", 2, "Pending", 3, "Approved", 4, "Rejected", 5])
rank : [c | place-of-status (c status)]
in-order : [cs | cs sort-by [c | [rank c, c id]]]
shown : [s | in-view [s changes, s view] keep [c | s status = "all" or (c status = (s status)) or (s status = "pending" and (pending c))]]

#the-form : "a potential change: what it is, its cause, and the RFI that caused it (picked from the RFIs' numbers, or typed when there are none)"
new-change :
  s |
  d : s draft
  box
    label "New potential change"
    text-box [text : d title, on : [on : "draft", part : "title"], hint : "What changes"]
    choices ["Cause", causes, d cause, [on : "pick", part : "cause"]]
    if (d cause != "RFI") [nothing, if (s rfis count > 0) [choices ["RFI", s rfis, d rfi, [on : "pick", part : "rfi"]], text-box [text : d rfi, on : [on : "draft", part : "rfi"], hint : "RFI number"]]]
    row [button ["Raise", [on : "raise"]]]

filters : [s | box [choices ["Status", ["all", "pending", "Approved", "Rejected"], s status, [on : "status"]]]]

#one-change : "a change as a box: its number, what, kind, cause and state; its price and basis; what can be done next"
change-box :
  s c |
  p : s price
  mine : (p id = (c id))
  box
    row [label "{c id} {c title}", chip (c status), chip (c kind), if (c cause = "") [nothing, chip (if (c cause = "RFI") ["RFI {c links}", c cause])]]
    if (c value = "") [para "Not priced yet." .. [class : "quiet"], para "{(c value) dollars}, {if (c days = "") [0, c days]} schedule days{if (c basis = "") ["", ": {c basis}"]}"]
    if (c reason = "") [nothing, para "Reason: {c reason}" .. [class : "quiet"]]
    para "Raised {c raised ddmmmyyyy}{if (c submitted = "") ["", ", sent {c submitted ddmmmyyyy}"]}{if (c decided = "") ["", ", {c status} {c decided ddmmmyyyy}"]}" .. [class : "quiet"]
    c status match
      "Draft", column [row [text-box [text : (if (mine) [p value, ""]), on : [on : "pricing", id : c id, part : "value"], hint : "Value $", kind : "signed"], text-box [text : (if (mine) [p days, ""]), on : [on : "pricing", id : c id, part : "days"], hint : "Schedule days", kind : "signed"]], row [text-box [text : (if (mine) [p basis, ""]), on : [on : "pricing", id : c id, part : "basis"], hint : "Basis of the price"], button ["Price", [on : "price"]]]]
      "Priced", row [button ["Send to the owner", [on : "submit", id : c id]]]
      "Pending", row [label "Owner", button ["Approved", [on : "decide", id : c id, result : "Approved"]], button ["Rejected", [on : "decide", id : c id, result : "Rejected"]]]
      any, nothing
    delete-ask [c id, s open = "delete" and (s asked = (c id))]

#rejected-chip : "what was rejected, in dollars; nothing when none was"
rejected-chip : [r | if (r = 0) [nothing, chip "{short-money r} rejected"]]
#totals : "the top line: approved, pending and rejected, in dollars, for the project in view"
totals : [s | mine : in-view [s changes, s view], row [heading title, chip "{short-money (total (mine keep [c | c status = "Approved"]))} approved", chip "{short-money (total (mine keep [c | pending c]))} pending", rejected-chip (total (mine keep [c | c status = "Rejected"])), today-label (s today)]]

#the-table : "the changes shown, as a calendar and a CSV file are drawn from them"
table : [s | [records : in-order (shown s), columns : [[field : "id", label : "Change", lock : true], [field : "title", label : "What"], [field : "kind", label : "Kind", lock : true], [field : "cause", label : "Cause", lock : true], [field : "status", label : "Status", lock : true], [field : "value", label : "Value", kind : "number", lock : true], [field : "days", label : "Days", kind : "number", lock : true], [field : "raised", label : "Raised", kind : "date"], [field : "submitted", label : "Sent", kind : "date", lock : true], [field : "decided", label : "Decided", kind : "date", lock : true], [field : "links", label : "Linked", lock : true]], what : ["change", "changes"], on : [on : "set"], date : "raised", today : s today, facts-of : [r | record-facts ["changes", r, s today]]]]

#summary : "the changes of the project in view in a few figures, for the project's home: approved and pending, in dollars"
summary : [s | mine : in-view [s changes, s view], [[short-money (total (mine keep [c | c status = "Approved"])), "approved"], [short-money (total (mine keep [c | pending c])), "pending"]]]

draw :
  s |
  mine : in-view [s changes, s view]
  ordered : in-order (shown s)
  page : (s page min ((ordered count + 39) / 40 floor max 1))
  visible : (ordered drop ((page - 1) * 40) take 40)
  paging : (if (ordered count > 40) [[row [if (page > 1) [button ["Previous", [on : "page", is : (page - 1)]], nothing], label "{(page - 1) * 40 + 1}–{page * 40 min (ordered count)} of {ordered count}", if (page * 40 < (ordered count)) [button ["Next", [on : "page", is : (page + 1)]], nothing]] .. [class : "register-pages"]], []])
  column
    totals s
    project-pick (s view)
    if (s note = "") [nothing, para (s note)]
    folds [s open, new-change s, filters-set [s, start, ["status"]], filters s]
    (seen : shown s, if (seen count < (mine count)) [para "{seen count} of {mine count} shown" .. [class : "quiet"], nothing])
    row [view-as [s as, ["list", "calendar"]], csv-export ["changes", table s]]
    shown-as [s as, column (paging .. (visible each [c | change-box [s, c]]) .. paging), table s]

#tests-run-the-update : "each step a check of the update, from a state with CORE's changes: raise, price, send, approve as a change order, reject, the project in view, and the totals"
tests :
  [total (examples keep [c | c status = "Approved"]), total (examples keep [c | pending c])] = [6400, 876520]
  (update [start .. [changes := examples], [on : "raise"]]) note = "A change needs what it is and its cause (and the RFI's number when an RFI caused it)."
  (update [start .. [changes := examples, draft := [title : "Duct dropped", cause : "RFI", rfi : ""]], [on : "raise"]]) note = "A change needs what it is and its cause (and the RFI's number when an RFI caused it)."
  (s : update [start .. [changes := examples, view := view-for-tests, draft := [title : "Stair nosing changed", cause : "RFI", rfi : "rfi-002"]], [on : "raise"]], [s changes last id, s changes last links, s changes last status, s changes last project, s note]) = ["potential-change-07", "rfi-002", "Draft", "harbour-island", "potential-change-07 raised."]
  (s : ([[on : "pricing", id : "potential-change-06", part : "value", text : "6,400"], [on : "pricing", id : "potential-change-06", part : "days", text : "3"], [on : "pricing", id : "potential-change-06", part : "basis", text : "Patch and form"], [on : "price"]] fold [start .. [changes := examples], [t e | update [t, e]]]), s note) = "A price needs the value in dollars, the schedule days (0 for none) and the basis."
  (s : ([[on : "pricing", id : "potential-change-06", part : "value", text : "-950.5"], [on : "pricing", id : "potential-change-06", part : "days", text : "-1"], [on : "pricing", id : "potential-change-06", part : "basis", text : "Patch and form"], [on : "price"]] fold [start .. [changes := examples], [t e | update [t, e]]]), [s changes 4 value, s changes 4 days, s changes 4 status, s price id]) = [-950.5, -1, "Priced", ""]
  (update [start .. [changes := examples .. [examples 4 .. [status := "Priced"]]], [on : "submit", id : "potential-change-06"]]) changes 4 status = "Pending"
  (s : update [start .. [changes := examples], [on : "decide", id : "potential-change-02", result : "Approved"]], [s changes 2 kind, s changes 2 decided, total (s changes keep [c | c status = "Approved"])]) = ["Change order", "2027-04-19", 25000]
  (update [start .. [changes := examples], [on : "decide", id : "potential-change-02", result : "Rejected"]]) changes 2 kind = "Potential change"
  in-order examples each [c | c id] = ["potential-change-03", "potential-change-06", "potential-change-01", "potential-change-02", "change-order-001"]
  shown (start .. [changes := examples, view := view-for-tests, status := "pending"]) count = 3
  shown (update [start .. [changes := examples, view := view-for-tests], [on : "project", is : "elsewhere"]]) each [c | c id] = ["potential-change-03"]
  (draw (start .. [changes := examples, view := view-for-tests])) 1 2 text = "$6.4K approved"
  (draw (start .. [changes := examples, view := view-for-tests])) 1 3 text = "$27K pending"
  (s : update [update [start .. [changes := examples], [on : "open", is : "delete", id : "potential-change-06"]], [on : "delete", id : "potential-change-06"]], [s changes count, s note, (change-box [start .. [open := "delete", asked := "potential-change-01"], examples 1]) last 1 text, (change-box [start .. [open := "delete", asked := "potential-change-01"], examples 2]) last 1 text]) = [4, "potential-change-06 deleted.", "Delete potential-change-01?", "Delete"]
  (d : draw (start .. [changes := examples, as := "calendar"]), m : d 7, s : update [start .. [changes := examples], (m on) .. [id : "potential-change-06", part : m part, text : "2027-04-20"]], [m tag, m items count, s changes 4 raised, d 6 2 file, d 6 2 rows 1 cells 1 s]) = ["month", 5, "2027-04-20", "changes.csv", "potential-change-03"]
