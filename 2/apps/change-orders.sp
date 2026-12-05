title : "Change orders"
kind : "app"
about : "The changes of one site. A change starts as a potential change: what it is and its cause (an owner request, a design change, a site condition, or an RFI, linked by its number). It's priced (its cost in dollars, less than 0 for a credit, and the days it adds to the schedule, with the basis of both), submitted to the owner, then approved or rejected; an approved one becomes a change order with its number (CO-001). The totals at the top are in dollars: approved, pending and rejected. Every change is saved as a record where it happens. The project, the RFIs and the changes are made up."
requires : ["save"]

causes : ["owner request", "design change", "site condition", "RFI"]

#a-change-record : "kind change, one record a change, the latest kept (SCOPE and QUOTE will read them: decision 71 makes a change a set of flag changes; for now it's its fields). cost and days are numbers (none until priced); co is its change order number once approved"
#samples-are-made-up : "the first changes of a made-up project, saved as records the first time the app opens"
samples :
  [kind : "change", id : "pc-001", what : "Card reader at the level 2 corridor door", cause : "owner request", rfi : "", cost : 4850, days : 2, basis : "Brightwire Electric's quote 4,100 and Stillwater Doors' hardware swap 750; two days for the hardware", status : "approved", raised : "2026-11-12", submitted : "2026-11-19", decided : "2026-11-26", co : "CO-001"]
  [kind : "change", id : "pc-002", what : "Door 114 hardware set changed to suit a pocket door", cause : "RFI", rfi : "rfi-002", cost : 1310.5, days : 0, basis : "Stillwater Doors' price for set 7A less set 7; no change to the schedule", status : "submitted", raised : "2026-11-30", submitted : "2026-12-02", decided : "", co : ""]
  [kind : "change", id : "pc-003", what : "Lobby feature ceiling left out", cause : "owner request", rfi : "", cost : -12500, days : -4, basis : "Fenwick Drywall's credit for the bulkheads and the four days they would take", status : "priced", raised : "2026-12-01", submitted : "", decided : "", co : ""]
  [kind : "change", id : "pc-004", what : "Spalled slab edge at level 1 repaired", cause : "site condition", rfi : "", cost : none, days : none, basis : "", status : "potential", raised : "2026-12-04", submitted : "", decided : "", co : ""]
  [kind : "change", id : "pc-005", what : "Lobby floor changed to porcelain tile", cause : "design change", rfi : "", cost : 18200, days : 5, basis : "Tile supplier's quote with labour", status : "rejected", raised : "2026-11-05", submitted : "2026-11-10", decided : "2026-11-20", co : ""]

start :
  today : "2026-12-05", changes : [], rfis : [], draft : [what : "", cause : "", rfi : ""], price : [id : "", cost : "", days : "", basis : ""], note : "", status : "all", open : ""

#first-open : "the first time, the made-up changes are saved; after that the saved ones are read back; the RFIs' numbers are read for linking"
opened : [s today | s .. [today : today, changes : "change" records-or samples, rfis : "rfi" records each [r | r id]]]

#dollars : "an amount as dollars in the Canadian format: a comma every three digits and cents, a minus sign first for a credit"
dollars :
  n |
  cents : (n * 100 max (0 - (n * 100))) + 0.5 floor
  groups : [w | if (w < 1000) ["{w}", (r : w mod 1000, "{groups (w / 1000 floor)},{if (r < 10) ["00", if (r < 100) ["0", ""]]}{r}")]]
  c : cents mod 100
  "{if (n < 0) ["-", ""]}${groups (cents / 100 floor)}.{if (c < 10) ["0", ""]}{c}"
total : [cs | cs fold [0, [t c | t + (if (c cost = none) [0, c cost])]]]
#pending-means : "pending: not yet approved or rejected (potential, priced or submitted)"
pending : [c | c status != "approved" and (c status != "rejected")]

#raise-one : "a potential change: what it is and its cause; one caused by an RFI names it"
raise :
  s |
  d : s draft
  if (d what words count = 0 or (d cause = "") or (d cause = "RFI" and (d rfi words count = 0)))
    s .. [note : "A change needs what it is and its cause (and the RFI's number when an RFI caused it)."]
    (c : [kind : "change", id : "pc" numbered (s changes count + 1), what : d what, cause : d cause, rfi : if (d cause = "RFI") [d rfi, ""], cost : none, days : none, basis : "", status : "potential", raised : s today, submitted : "", decided : "", co : ""], c save, s .. [changes : s changes .. [c], draft : start draft, note : "{c id} raised.", open : ""])

#a-change-is-saved : "a change changed by f: saved where it happens, and the state holds the new one"
change :
  s id f |
  c : f ((s changes keep [x | x id = id]) 1)
  c save
  s .. [changes : held [s changes, c], note : ""]

#pricing-needs : "a cost and the days (numbers, either may be less than 0) and the basis for them"
price :
  s |
  p : s price
  cost : p cost number
  days : p days number
  if (cost = none or (days = none) or (p basis words count = 0))
    s .. [note : "A price needs the cost in dollars, the schedule days (0 for none) and the basis."]
    (change [s, p id, [c | c .. [cost : cost, days : days, basis : p basis, status : "priced"]]]) .. [price : start price]

#approved-is-numbered : "an approved change becomes the next change order, CO-001 and on"
decide :
  s id result |
  co : "CO" numbered ((s changes keep [c | c co != ""]) count + 1)
  change [s, id, [c | c .. [status : result, decided : s today, co : if (result = "approved") [co, ""]]]]

update :
  state event |
  event on match
    "begin", opened [state, event today]
    "draft", state .. [draft : state draft .. ([[event part, event text]] from-pairs)]
    "pick", state .. [draft : state draft .. ([[event part, event is]] from-pairs)]
    "raise", raise state
    "pricing", state .. [price : (if (state price id = (event id)) [state price, start price .. [id : event id]]) .. ([[event part, event text]] from-pairs)]
    "price", price state
    "submit", change [state, event id, [c | c .. [status : "submitted", submitted : state today]]]
    "decide", decide [state, event id, event is]
    "status", state .. [status : event is]
    "open", state .. [open : event is]
    any, state

#in-order : "pending ones first, in the order they go (potential, priced, submitted), then approved by number, then rejected"
rank : [c | c status match ["potential", 1, "priced", 2, "submitted", 3, "approved", 4, any, 5]]
in-order : [cs | cs sort [a b | rank a < (rank b) or (rank a = (rank b) and (a id < (b id)))]]
shown : [s | s changes keep [c | s status = "all" or (c status = (s status)) or (s status = "pending" and (pending c))]]

#the-form : "a potential change: what it is, its cause, and the RFI that caused it (picked from the RFIs' numbers, or typed when there are none)"
new-change :
  s |
  d : s draft
  box
    label "New potential change"
    text-box [text : d what, on : [on : "draft", part : "what"], hint : "What changes"]
    choices ["Cause", causes, d cause, [on : "pick", part : "cause"]]
    if (d cause != "RFI") [nothing, if (s rfis count > 0) [choices ["RFI", s rfis, d rfi, [on : "pick", part : "rfi"]], text-box [text : d rfi, on : [on : "draft", part : "rfi"], hint : "RFI number"]]]
    row [button ["Raise", [on : "raise"]]]

filters : [s | box [choices ["Status", ["all", "pending", "approved", "rejected"], s status, [on : "status"]]]]

#one-change : "a change as a box: its number, what, cause and state; its price and basis; what can be done next"
change-box :
  s c |
  p : s price
  mine : p id = (c id)
  box
    row [label "{if (c co = "") [c id, "{c co} ({c id})"]} {c what}", chip (c status), chip (if (c cause = "RFI") ["RFI {c rfi}", c cause])]
    if (c cost = none) [para "Not priced yet." .. [class : "quiet"], para "{dollars (c cost)}, {c days} schedule days: {c basis}"]
    para "Raised {c raised ddmmmyyyy}{if (c submitted = "") ["", ", submitted {c submitted ddmmmyyyy}"]}{if (c decided = "") ["", ", {c status} {c decided ddmmmyyyy}"]}" .. [class : "quiet"]
    c status match
      "potential", column [row [text-box [text : if (mine) [p cost, ""], on : [on : "pricing", id : c id, part : "cost"], hint : "Cost $", kind : "signed"], text-box [text : if (mine) [p days, ""], on : [on : "pricing", id : c id, part : "days"], hint : "Schedule days", kind : "signed"]], row [text-box [text : if (mine) [p basis, ""], on : [on : "pricing", id : c id, part : "basis"], hint : "Basis of the price"], button ["Price", [on : "price"]]]]
      "priced", row [button ["Submit", [on : "submit", id : c id]]]
      "submitted", row [label "Owner", button ["approved", [on : "decide", id : c id, is : "approved"]], button ["rejected", [on : "decide", id : c id, is : "rejected"]]]
      any, nothing

#totals : "the top line: approved, pending and rejected, in dollars"
totals : [s | row [heading title, chip "{dollars (total (s changes keep [c | c status = "approved"]))} approved", chip "{dollars (total (s changes keep [c | pending c]))} pending", chip "{dollars (total (s changes keep [c | c status = "rejected"]))} rejected", chip "today {s today ddmmmyyyy}"]]

draw :
  s |
  column
    totals s
    if (s note = "") [nothing, para (s note)]
    folds [s open, new-change s, filters-set [s, start, ["status"]], filters s]
    (seen : shown s, if (seen count < (s changes count)) [para "{seen count} of {s changes count} shown" .. [class : "quiet"], nothing])
    column ((in-order (shown s)) each [c | change-box [s, c]])

#tests-run-the-update : "each step a check of the update, from a state with the made-up changes: raise, price, submit, approve as the next change order, reject, and the totals"
tests :
  [dollars 4850, dollars 1310.5, dollars -12500, dollars 0, dollars 1234567.891] = ["$4,850.00", "$1,310.50", "-$12,500.00", "$0.00", "$1,234,567.89"]
  [total (samples keep [c | c status = "approved"]), total (samples keep [c | pending c])] = [4850, -11189.5]
  (update [start .. [changes : samples], [on : "raise"]]) note = "A change needs what it is and its cause (and the RFI's number when an RFI caused it)."
  (update [start .. [changes : samples, draft : [what : "Duct dropped", cause : "RFI", rfi : ""]], [on : "raise"]]) note = "A change needs what it is and its cause (and the RFI's number when an RFI caused it)."
  (s : update [start .. [changes : samples, draft : [what : "Duct dropped below beam B2-14", cause : "RFI", rfi : "rfi-003"]], [on : "raise"]], [s changes last id, s changes last rfi, s changes last status, s note] = ["pc-006", "rfi-003", "potential", "pc-006 raised."])
  (s : [[on : "pricing", id : "pc-004", part : "cost", text : "6,400"], [on : "pricing", id : "pc-004", part : "days", text : "3"], [on : "pricing", id : "pc-004", part : "basis", text : "Patch and form"], [on : "price"]] fold [start .. [changes : samples], [t e | update [t, e]]], s note) = "A price needs the cost in dollars, the schedule days (0 for none) and the basis."
  (s : [[on : "pricing", id : "pc-004", part : "cost", text : "6400"], [on : "pricing", id : "pc-004", part : "days", text : "-1"], [on : "pricing", id : "pc-004", part : "basis", text : "Patch and form"], [on : "price"]] fold [start .. [changes : samples], [t e | update [t, e]]], [s changes 4 cost, s changes 4 days, s changes 4 status, s price id]) = [6400, -1, "priced", ""]
  (update [start .. [changes : samples], [on : "submit", id : "pc-003"]]) changes 3 status = "submitted"
  (s : update [start .. [changes : samples], [on : "decide", id : "pc-002", is : "approved"]], [s changes 2 co, s changes 2 decided, total (s changes keep [c | c status = "approved"])]) = ["CO-002", "2026-12-05", 6160.5]
  (update [start .. [changes : samples], [on : "decide", id : "pc-002", is : "rejected"]]) changes 2 co = ""
  in-order samples each [c | c id] = ["pc-004", "pc-003", "pc-002", "pc-001", "pc-005"]
  shown (start .. [changes : samples, status : "pending"]) count = 3
  (draw (start .. [changes : samples])) 1 2 text = "$4,850.00 approved"
  (draw (start .. [changes : samples])) 1 3 text = "-$11,189.50 pending"
