title : "Submittals"
kind : "app"
about : "The submittals of one site: a trade submits shop drawings, product data or samples for a spec section; the consultant reviews them and gives a result (approved, approved as noted, revise and resubmit, rejected). A resubmission is a new revision of the same submittal (rev 0, 1, 2), each kept with its own result. Every submittal and change is saved as a record where it happens. Dates read DDMMMYYYY; one waiting past its due back date is marked late. Each says who has to act next (the ball in court). The project, the trades, the consultants and the submittals are made up."
requires : ["save"]

#shared-project : "the made-up project's consultants and trades, shared by every app (2/apps/made-up.sp)"
consultants : made-up consultants
trades : made-up trades each [t | t name]
results : ["approved", "approved as noted", "revise and resubmit", "rejected"]

#samples-are-made-up : "the first submittals of a made-up project (one revision a record), saved as records the first time the app opens"
samples :
  [kind : "submittal", id : "submittal-001-r0", number : "submittal-001", rev : 0, section : "08 71 00", what : "Door hardware schedule", trade : "Stillwater Doors", reviewer : "Lakeshore Architects", submitted : "2026-11-10", due : "2026-11-24", status : "reviewed", result : "revise and resubmit", reviewed : "2026-11-21"]
  [kind : "submittal", id : "submittal-001-r1", number : "submittal-001", rev : 1, section : "08 71 00", what : "Door hardware schedule", trade : "Stillwater Doors", reviewer : "Lakeshore Architects", submitted : "2026-11-27", due : "2026-12-04", status : "submitted", result : "", reviewed : ""]
  [kind : "submittal", id : "submittal-002-r0", number : "submittal-002", rev : 0, section : "09 21 16", what : "Gypsum board assemblies, product data", trade : "Fenwick Drywall", reviewer : "Lakeshore Architects", submitted : "2026-11-18", due : "2026-12-02", status : "reviewed", result : "approved as noted", reviewed : "2026-11-30"]
  [kind : "submittal", id : "submittal-003-r0", number : "submittal-003", rev : 0, section : "26 51 00", what : "Interior lighting fixtures, shop drawings", trade : "Brightwire Electric", reviewer : "Ridgeway Electrical", submitted : "2026-12-01", due : "2026-12-15", status : "submitted", result : "", reviewed : ""]
  [kind : "submittal", id : "submittal-004-r0", number : "submittal-004", rev : 0, section : "09 91 23", what : "Interior paint colour samples", trade : "Copperline Painting", reviewer : "Lakeshore Architects", submitted : "2026-11-25", due : "2026-12-09", status : "reviewed", result : "rejected", reviewed : "2026-12-03"]

start :
  today : "2026-12-05", subs : [], draft : [section : "", what : "", trade : "", reviewer : "", due : ""], dues : [], note : "", status : "all", held : "anyone", open : ""

#first-open : "the first time, the made-up submittals are saved; after that the saved ones are read back"
opened : [s today | s .. [today : today, subs : "submittal" records-or samples]]

#latest-revision : "each submittal's latest revision (the one with no later rev of the same number)"
latest : [subs | subs keep [r | subs keep [x | x number = (r number) and (x rev > (r rev))] count = 0]]
earlier : [subs r | subs keep [x | x number = (r number) and (x rev < (r rev))] sort [a b | a rev < (b rev)]]

#ball-in-court : "who has to act next: the consultant while it waits for review, the trade when it came back to be revised or was rejected, nobody once approved"
ball : [r | r status match ["submitted", r reviewer, any, if (r result = "revise and resubmit" or (r result = "rejected")) [r trade, ""]]]

#a-submittal-needs : "a spec section, what it is, the trade submitting, the consultant reviewing, and when it's due back"
submit :
  s |
  d : s draft
  if (d section words count = 0 or (d what words count = 0) or (d trade = "") or (d reviewer = "") or (d due = ""))
    s .. [note : "A submittal needs the spec section, what it is, the trade, the reviewer and a due back date."]
    (n : "submittal" numbered (latest (s subs) count + 1), r : [kind : "submittal", id : "{n}-r0", number : n, rev : 0] .. d .. [submitted : s today, status : "submitted", result : "", reviewed : ""], r save, s .. [subs : s subs .. [r], draft : start draft, note : "{n} submitted.", open : ""])

#a-review-is-saved : "the consultant's result on a revision: saved where it happens"
review :
  s id result |
  r : (s subs keep [x | x id = id]) 1 .. [status : "reviewed", result : result, reviewed : s today]
  r save
  s .. [subs : held [s subs, r], note : ""]

#resubmit-is-a-new-revision : "the trade sends it again: the next rev of the same number, due back on the date typed (kept in dues by number until then)"
resubmit :
  s number |
  due : s dues get number
  r : (latest (s subs) keep [x | x number = number]) 1
  if (due = none or (due = ""))
    s .. [note : "Give the new revision a due back date first."]
    (n : r .. [id : "{number}-r{r rev + 1}", rev : r rev + 1, submitted : s today, due : due, status : "submitted", result : "", reviewed : ""], n save, s .. [subs : s subs .. [n], dues : s dues without number, note : "{number} rev {n rev} submitted."])

#what-is-shown : "the latest revisions the status and who holds it let through"
shown : [s | latest (s subs) keep [r | (s status = "all" or (r status = (s status))) and (s held = "anyone" or (ball r = (s held)))]]

#waiting-first : "waiting for review first, then back with the trade, then done; each by its due date"
rank : [r | if (r status = "submitted") [1, if (ball r = "") [3, 2]]]
in-order : [subs | subs sort [a b | rank a < (rank b) or (rank a = (rank b) and (a due < (b due)))]]

update :
  state event |
  event on match
    "begin", opened [state, event today]
    "draft", state .. [draft : state draft .. ([[event part, event text]] from-pairs)]
    "pick", state .. [draft : state draft .. ([[event part, event is]] from-pairs)]
    "submit", submit state
    "review", review [state, event id, event result]
    "due", state .. [dues : state dues .. ([[event number, event text]] from-pairs)]
    "resubmit", resubmit [state, event number]
    "status", state .. [status : event is]
    "held", state .. [held : event is]
    "open", state .. [open : event is]
    any, state

#the-form : "a new submittal: its spec section and what it is, the trade and the consultant picked from the made-up project's, and when it's due back"
new-sub :
  s |
  d : s draft
  box
    label "New submittal"
    text-box [text : d section, on : [on : "draft", part : "section"], hint : "Spec section"]
    text-box [text : d what, on : [on : "draft", part : "what"], hint : "What it is"]
    choices ["Trade", trades, d trade, [on : "pick", part : "trade"]]
    choices ["Reviewer", consultants, d reviewer, [on : "pick", part : "reviewer"]]
    row [label "Due back", text-box [text : d due, on : [on : "draft", part : "due"], hint : "Due back", kind : "date"], button ["Submit", [on : "submit"]]]

#the-filters : "by status and by who holds it; the one in use is lit"
filters :
  s |
  box
    choices ["Status", ["all", "submitted", "reviewed"], s status, [on : "status"]]
    choices ["With", ["anyone"] .. consultants .. trades, s held, [on : "held"]]

#one-submittal : "the latest revision: number, rev, what, its state and due back, who holds it; earlier revisions' results beneath; what can be done next"
sub-box :
  s r |
  late : is-late [r, s today, "submitted"]
  typed : s dues get (r number)
  box
    row [label "{r number} rev {r rev}", chip (if (r result = "") [r status, r result]), due-chip [r due, late], late-chip late, ball-chip (ball r)]
    para "{r section} {r what}"
    para "{r trade} to {r reviewer}, submitted {r submitted ddmmmyyyy}" .. [class : "quiet"]
    column (earlier [s subs, r] each [x | para "rev {x rev}: {x result}, {x reviewed ddmmmyyyy}" .. [class : "quiet"]])
    if (r status = "submitted")
      row ([label "Result"] .. (results each [x | button [x, [on : "review", id : r id, result : x]]]))
      if (ball r = "") [nothing, row [label "Rev {r rev + 1} due", text-box [text : if (typed = none) ["", typed], on : [on : "due", number : r number], hint : "Due back", kind : "date"], button ["Resubmit", [on : "resubmit", number : r number]]]]

draw :
  s |
  now : latest (s subs)
  waiting : now keep [r | ball r != ""]
  late : now keep [r | is-late [r, s today, "submitted"]]
  column
    counts [title, "{waiting count} open", late count, s today]
    if (s note = "") [nothing, para (s note)]
    folds [s open, new-sub s, filters-set [s, start, ["status", "held"]], filters s]
    (seen : shown s, if (seen count < (now count)) [para "{seen count} of {now count} shown" .. [class : "quiet"], nothing])
    column ((in-order (shown s)) each [r | sub-box [s, r]])

#tests-run-the-update : "each step a check of the update, from a state with the made-up submittals: submit, review, resubmit as a new revision, filter, and a late one marked"
tests :
  latest samples each [r | r id] = ["submittal-001-r1", "submittal-002-r0", "submittal-003-r0", "submittal-004-r0"]
  samples each [r | ball r] = ["Stillwater Doors", "Lakeshore Architects", "", "Ridgeway Electrical", "Copperline Painting"]
  is-late [samples 2, "2026-12-05", "submitted"]
  is-late [samples 4, "2026-12-05", "submitted"] = false
  (update [start .. [subs : samples], [on : "submit"]]) note = "A submittal needs the spec section, what it is, the trade, the reviewer and a due back date."
  (s : update [start .. [subs : samples, draft : [section : "07 92 00", what : "Joint sealants, product data", trade : "Fenwick Drywall", reviewer : "Lakeshore Architects", due : "2026-12-19"]], [on : "submit"]], s subs last id = "submittal-005-r0" and (ball (s subs last) = "Lakeshore Architects"))
  (update [start .. [subs : samples], [on : "review", id : "submittal-003-r0", result : "approved"]]) subs 4 result = "approved"
  ball ((update [start .. [subs : samples], [on : "review", id : "submittal-001-r1", result : "revise and resubmit"]]) subs 2) = "Stillwater Doors"
  (update [start .. [subs : samples], [on : "resubmit", number : "submittal-004"]]) note = "Give the new revision a due back date first."
  (s : update [start .. [subs : samples, dues : [submittal-004 : "2026-12-16"]], [on : "resubmit", number : "submittal-004"]], [s subs last id, s subs last rev, s subs last status, s subs count] = ["submittal-004-r1", 1, "submitted", 6])
  earlier [samples, samples 2] each [r | r result] = ["revise and resubmit"]
  in-order (latest samples) each [r | r number] = ["submittal-001", "submittal-003", "submittal-004", "submittal-002"]
  shown (update [start .. [subs : samples], [on : "held", is : "Lakeshore Architects"]]) each [r | r number] = ["submittal-001"]
  shown (start .. [subs : samples, held : "Copperline Painting"]) each [r | r number] = ["submittal-004"]
  shown (start .. [subs : samples, status : "reviewed"]) count = 2
  (draw (start .. [subs : samples])) 1 2 text = "3 open"
  draw (start .. [subs : samples]) tag = "column"
