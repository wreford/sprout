title : "Submittals"
kind : "app"
about : "The submittals of the project in view, CORE's own (one store, decision 80): a trade submits shop drawings, product data or samples for a spec section; the reviewer gives a result (Approved, Approved as noted, Revise and resubmit, Rejected); one sent back is resubmitted as its next revision. A submittal is one record, as CORE keeps it; its earlier revisions are its earlier versions in CORE's change log, shown beneath it. Every change is kept in CORE's records, so CORE shows it too. Dates read DDMMMYYYY; one past its due date and not done is marked late. Each says who has to act next. The list can be shown as a grid, a board by status or a calendar by due date (a submittal dragged, or tapped then its new day tapped, moves it), and saved as CSV. One open on its own shows the schedule work it holds up. The project's home draws its chart: the submittals by where they stand, submitted to approved. The project, firms, people and submittals are CORE's demonstration: made up."
requires : ["save"]

#examples-for-tests : "three of CORE's demonstration submittals, as CORE keeps them (every field there, empty ones too), one of them resubmitted once, with its versions in the log, and two organizations, for the tests cell; the app reads CORE's own"
examples :
  [id : "submittal-03", project : "harbour-island", title : "Trailer anchorage", from : "organization-06", spec : "Temporary works", rev : 1, reviewer : "Rui Costa", submitted : "2027-04-14", due : "2027-04-16", reviewed : "", status : "Submitted", links : "rfi-006"]
  [id : "submittal-04", project : "harbour-island", title : "Lift plan, upper office", from : "organization-07", spec : "procedure-03", rev : 0, reviewer : "", submitted : "", due : "2027-04-20", reviewed : "", status : "Under review", links : "action-05"]
  [id : "submittal-06", project : "elsewhere", title : "Concrete mix designs", from : "", spec : "03 30 00", rev : 0, reviewer : "", submitted : "", due : "2027-08-02", reviewed : "", status : "Not yet due", links : ""]
log-for-tests : [[id : "submittal-03", rev : 0, status : "Submitted", reviewed : ""], [id : "submittal-03", rev : 0, status : "Revise and resubmit", reviewed : "2027-04-12"], [id : "submittal-03", rev : 1, status : "Submitted", reviewed : ""]]
orgs-for-tests : [[id : "organization-06", name : "Arcbridge Rentals", type : "Supplier"], [id : "organization-07", name : "Talon Crane", type : "Subcontractor"]]
view-for-tests : [project : "harbour-island", projects : [[id : "harbour-island", title : "Harbour Island", portfolio : ""], [id : "elsewhere", title : "Elsewhere", portfolio : ""]], portfolios : []]

start :
  today : "2027-04-19", waits : none, path-event : none, view : [project : "ALL", projects : [], portfolios : []], subs : [], log : [], orgs : [], reviewers : [], draft : [spec : "", title : "", from : "", reviewer : "", due : ""], dues : [], note : "", status : "all", held : "anyone", open : "", record : "", others : [], link : "", as : "list", activities : [], held-through : [], page : 1

#revisions-count : "CORE's demonstration gives no revision: it's rev 0"
rev-of : [r | if (r rev = "") [r .. [rev := 0], r]]
#who-reviews : "the contacts at the consultants (CORE's organizations and contacts)"
reviewers : [orgs contacts | firms : (orgs keep [o | o type = "Consultant"] each [o | o id]), contacts keep [c | (c org) is-in firms] each [c | c name]]

#first-open : "CORE's submittals and their versions in the log, the project in view, the firms and the reviewers"
opened : [s e | firms : "orgs" records, them : reviewers [firms, "contacts" records], forecast : (if ((e get "by" else "") = "") [[today : e today, project : e project, who : (e get "who" else "")], none]), ws : (if ((forecast != none) and (s record != "")) [path-waits forecast, none]), s .. [path-event := forecast, waits := ws, as := kept-as [s, e], today := e today, view := (e project view-of), subs := ("submittals" records each rev-of), log := ("submittals" history each rev-of), orgs := firms, reviewers := them]]

#firms : "a firm's name from its id (CORE's from field), and the firms that submit (subcontractors and suppliers)"
name-of : [s id | o : (s orgs keep [x | x id = id]), if (o count = 0) [id, o 1 name]]
trades : [s | s orgs keep [o | o type = "Subcontractor" or (o type = "Supplier")]]

#ball-in-court : "who has to act next: the reviewer while it waits for review, the firm when it's to be submitted or came back to be revised, the design team while it waits on design; nobody once it's done"
ball : [s r | r status match ["Submitted", if (r reviewer = "") ["the reviewer", r reviewer], "Under review", if (r reviewer = "") ["the reviewer", r reviewer], "Revise and resubmit", name-of [s, r from], "Rejected", name-of [s, r from], "Not yet due", name-of [s, r from], "Waiting on design", "the design team", any, ""]]
results : ["Approved", "Approved as noted", "Revise and resubmit", "Rejected"]

#a-change-is-saved : "a submittal kept in CORE's records (its new version in the log too), and the state holds it"
keep-sub :
  s r |
  "submittals" save r
  kept : held [s subs, r]
  s .. [subs := kept, log := s log .. [r], note := ""]

#open-one : "a submittal open on its own (its number tapped): every other kind's records, for its links both ways, and the schedule's activities and what work is held through (components, requirements)"
#what-waiting-costs : "what waiting on an open record costs, from PATH's own run as PATH works it out when it opens (decision 85; read, not driven: none of PATH's events are sent): worked out when a record detail is opened (not for the list, and not when another page opens it, as TODAY does); cached within the current page context, refreshed with the begin event; none when PATH isn't there"
path-waits : [e | p : ("path" begun-with [on : "begin", today : e today, who : (e get "who" else ""), project : e project]), plan : (p get "plan" else none), if (plan = none) [none, plan waits]]
show : [s id | kin : (record-kinds keep [k | k != "submittals"] each [k | k records] fold [[], [a x | a .. x]]), ws : (if ((s waits = none) and (s path-event != none)) [path-waits (s path-event), s waits]), s .. [record := id, waits := ws, others := kin, link := "", note := "", open := "", activities := "activities" records, held-through := [components : "components" records, requirements : "requirements" records]]]
#link-one : "the id typed linked from the submittal (ring 3's link-refusal says why not); Take off unlinks one"
add-link : [s id | r : (s subs find [x | x id = id]), other : (s link words join " "), why : link-refusal [s others .. (s subs), r, other], if (why = "") [(keep-sub [s, link-added [r, other]]) .. [link := ""], s .. [note := why]]]
take-off : [s id other | keep-sub [s, link-taken-off [s subs find [x | x id = id], other]]]
#delete-one : "a submittal deleted: saved marked removed (the host takes it out; the change log keeps its versions and who did it), and gone from the list"
delete-sub : [s id | "submittals" save ((s subs find [x | x id = id]) .. [removed : true]), s .. [subs := (s subs keep [x | x id != id]), record := "", open := "", note := "{id} deleted."]]

#a-submittal-needs : "a spec section, what it is, the firm submitting, the reviewer, and when it's due back; its number follows CORE's highest"
submit :
  s |
  d : s draft
  firm : (trades s keep [o | o name = (d from)])
  if (d spec words count = 0 or (d title words count = 0) or (firm count = 0) or (d reviewer = "") or (d due = ""))
    s .. [note := "A submittal needs the spec section, what it is, the firm, the reviewer and a due back date."]
    (r : [id : ("submittal" next-id (s subs each [x | x id])), project : project-for (s view), title : d title, from : (firm 1 id), spec : d spec, rev : 0, reviewer : d reviewer, submitted : s today, due : d due, reviewed : "", status : "Submitted"], (keep-sub [s, r]) .. [draft := start draft, note := "{r id} submitted.", open := ""])

#a-review-is-saved : "the reviewer's result on the revision in hand"
review : [s id result | keep-sub [s, (s subs find [x | x id = id]) .. [status := result, reviewed := s today]]]
#submitted-at-last : "one not yet due, or waiting on design, goes in"
send-in : [s id | keep-sub [s, (s subs find [x | x id = id]) .. [status := "Submitted", submitted := s today]]]

#resubmit-is-the-next-revision : "the firm sends it again: the same record, its next rev, due back on the date typed (kept in dues by id until then); the one before stays in the log"
resubmit :
  s id |
  back : (s dues get id)
  r : (s subs find [x | x id = id])
  if (back = none or (back = ""))
    s .. [note := "Give the new revision a due back date first."]
    (n : r .. [rev := (r rev + 1), submitted := s today, due := back, status := "Submitted", reviewed := ""], (keep-sub [s, n]) .. [dues := (s dues without id), note := "{id} rev {n rev} submitted."])

#what-is-shown : "the submittals of the project in view that the status and who holds it let through"
shown : [s | in-view [s subs, s view] keep [r | (s status = "all" or (r status = (s status))) and (s held = "anyone" or (ball [s, r] = (s held)))]]

#waiting-first : "waiting for review first, then back with the firm, then still to come, then done; each by its due date"
rank : [r | r status match ["Submitted", 1, "Under review", 1, "Revise and resubmit", 2, "Rejected", 2, "Not yet due", 3, "Waiting on design", 3, any, 4]]
in-order : [subs | subs sort-by [r | [rank r, r due]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is], page := 1]
    "draft", state .. [draft := (state draft with [event part, event text])]
    "pick", state .. [draft := (state draft with [event part, event is])]
    "submit", submit state
    "review", review [state, event id, event result]
    "send-in", send-in [state, event id]
    "due", state .. [dues := (state dues with [event id, event text])]
    "resubmit", resubmit [state, event id]
    "status", state .. [status := event is, page := 1]
    "held", state .. [held := event is, page := 1]
    "open", state .. [open := event is]
    "show", show [state, event id]
    "back", state .. [record := "", others := [], link := "", open := "", note := ""]
    "link-text", state .. [link := event text]
    "link", add-link [state, event id]
    "take-off", take-off [state, event id, event link]
    "delete", delete-sub [state, event id]
    "as", state .. [as := event is, page := 1]
    "page", state .. [page := event is]
    "set", keep-sub [state, (state subs find [x | x id = (event id)]) with [event part, said event]]
    any, state

#the-form : "a new submittal: its spec section and what it is, the firm and the reviewer picked from CORE's, and when it's due back"
new-sub :
  s |
  d : s draft
  box
    label "New submittal"
    text-box [text : d spec, on : [on : "draft", part : "spec"], hint : "Spec section"]
    text-box [text : d title, on : [on : "draft", part : "title"], hint : "What it is"]
    choices ["From", trades s each [o | o name], d from, [on : "pick", part : "from"]]
    choices ["Reviewer", s reviewers, d reviewer, [on : "pick", part : "reviewer"]]
    row [label "Due back", text-box [text : d due, on : [on : "draft", part : "due"], hint : "Due back", kind : "date"], button ["Submit", [on : "submit"]]]

#the-filters : "by status and by who holds it, as the project in view has them; the one in use is lit"
filters :
  s |
  mine : in-view [s subs, s view]
  box
    choices ["Status", ["all"] .. (mine each [r | r status] unique), s status, [on : "status"]]
    choices ["With", ["anyone"] .. (mine each [r | ball [s, r]] keep [b | b != ""] unique), s held, [on : "held"]]

#one-submittal : "a submittal: number, rev, what, its state and due back, who holds it; its earlier revisions' results beneath, from the log; what can be done next"
sub-box :
  s r |
  late : is-late [r, s today]
  typed : (s dues get (r id))
  box
    row [button [r id, [on : "show", id : r id]], label "rev {r rev}", chip (r status), due-chip [r due, late], late-chip late, ball-chip (ball [s, r])]
    para "{r spec} {r title}"
    para "{if (r from = "") ["No firm yet", name-of [s, r from]]}{if (r reviewer = "") ["", " to {r reviewer}"]}{if (r submitted = "") ["", ", submitted {r submitted ddmmmyyyy}"]}" .. [class : "quiet"]
    column (revisions-before [s log, r] each [x | para "rev {x rev}: {x status}{if (x reviewed = "") ["", ", {x reviewed ddmmmyyyy}"]}" .. [class : "quiet"]])
    r status match
      "Submitted", row ([label "Result"] .. (results each [x | button [x, [on : "review", id : r id, result : x]]]))
      "Under review", row ([label "Result"] .. (results each [x | button [x, [on : "review", id : r id, result : x]]]))
      "Revise and resubmit", row [label "Rev {r rev + 1} due", text-box [text : (typed else ""), on : [on : "due", id : r id], hint : "Due back", kind : "date"], button ["Resubmit", [on : "resubmit", id : r id]]]
      "Rejected", row [label "Rev {r rev + 1} due", text-box [text : (typed else ""), on : [on : "due", id : r id], hint : "Due back", kind : "date"], button ["Resubmit", [on : "resubmit", id : r id]]]
      "Not yet due", row [button ["Submitted", [on : "send-in", id : r id]]]
      "Waiting on design", row [button ["Submitted", [on : "send-in", id : r id]]]
      any, nothing

#one-on-its-own : "a submittal on its own: back to the list; the submittal; the schedule work it holds up; its links both ways; Delete (asked once)"
sub-view : [s r | column [row [button ["All submittals", [on : "back"]]], if (s note = "") [nothing, para (s note)], sub-box [s, r], holds-up ["submittals", r, s activities, s held-through, s waits], links-box [r, s others .. (s subs), s link, [x | if (s subs keep [y | y id = (x id)] count > 0) [[on : "show", id : x id], nothing]]], delete-ask [r id, s open = "delete"]]]

#the-table : "the submittals shown, as a grid, a board, a calendar and a CSV file are drawn from them: each field changed in place (the app's set), the firm by its name"
statuses : ["Not yet due", "Waiting on design", "Submitted", "Under review", "Revise and resubmit", "Rejected", "Approved", "Approved as noted"]
table : [s | [records : in-order (shown s), columns : [[field : "id", label : "Submittal", lock : true], [field : "title", label : "What"], [field : "spec", label : "Spec section"], [field : "rev", label : "Rev", lock : true], [field : "status", label : "Status", options : statuses], [field : "due", label : "Due back", kind : "date"], [field : "reviewer", label : "Reviewer"], [label : "From", step : [r | name-of [s, r from]]]], field : "status", what : ["submittal", "submittals"], on : [on : "set"], date : "due", today : s today, facts-of : [r | record-facts ["submittals", r, s today]]]]

#summary : "the submittals of the project in view in a few figures, for the project's home: open (someone has the ball) and late"
summary : [s | mine : in-view [s subs, s view], [[mine keep [r | ball [s, r] != ""] count, "open"], [mine keep [r | is-late [r, s today]] count, "late", late : true]]]

#chart : "the submittals of the project in view by where they stand, for the project's home's tile: four bars, how many are submitted, under review, returned (revise and resubmit, or rejected) and approved (as noted too), each against the biggest, then the buckets named; Nothing yet when none stands in those"
chart :
  s |
  mine : in-view [s subs, s view]
  of : [sts | mine keep [r | r status is-in sts] count]
  spark-chart [heights [of ["Submitted"], of ["Under review"], of ["Revise and resubmit", "Rejected"], of ["Approved", "Approved as noted"]], ["Submitted", "Under review", "Returned, Approved"]]

draw :
  s |
  mine : in-view [s subs, s view]
  waiting : (mine keep [r | ball [s, r] != ""])
  late : (mine keep [r | is-late [r, s today]])
  one : (s subs keep [r | r id = (s record)])
  ordered : in-order (shown s)
  page : (s page min ((ordered count + 59) / 60 floor max 1))
  visible : (ordered drop ((page - 1) * 60) take 60)
  paging : (if (ordered count > 60) [[row [if (page > 1) [button ["Previous", [on : "page", is : (page - 1)]], nothing], label "{(page - 1) * 60 + 1}–{page * 60 min (ordered count)} of {ordered count}", if (page * 60 < (ordered count)) [button ["Next", [on : "page", is : (page + 1)]], nothing]] .. [class : "register-pages"]], []])
  if (one count > 0)
    sub-view [s, one 1]
    column
      counts [title, counted [waiting count, "open"], late count, s today]
      project-pick (s view)
      if (s note = "") [nothing, para (s note)]
      folds [s open, new-sub s, filters-set [s, start, ["status", "held"]], filters s]
      (seen : shown s, if (seen count < (mine count)) [para "{seen count} of {mine count} shown" .. [class : "quiet"], nothing])
      row [view-as [s as, ["list", "grid", "board", "calendar"]], csv-export ["submittals", table s]]
      shown-as [s as, column (paging .. (visible each [r | record-row [r, s today, [on : "show", id : r id], [chip "rev {r rev}", ball-chip (ball [s, r])], []]]) .. paging), table s]

#tests-run-the-update : "each step a check of the update, from a state with CORE's submittals: submit, review, resubmit as the next revision with the one before in the log, the project in view, and a late one marked"
tests :
  (s : start .. [subs := examples, orgs := orgs-for-tests], examples each [r | ball [s, r]]) = ["Rui Costa", "the reviewer", ""]
  (s : start .. [subs := examples, orgs := orgs-for-tests], [ball [s, examples 2 .. [status := "Revise and resubmit"]], name-of [s, "organization-09"]]) = ["Talon Crane", "organization-09"]
  rev-of [rev : ""] rev = 0
  is-late [examples 1, "2027-04-19"]
  is-late [examples 3, "2027-04-19"] = false
  reviewers [[[id : "o2", type : "Consultant"], [id : "o5", type : "Supplier"]], [[name : "Aiko Tanaka", org : "o2"], [name : "Victor Silva", org : "o5"]]] = ["Aiko Tanaka"]
  (update [start .. [subs := examples], [on : "submit"]]) note = "A submittal needs the spec section, what it is, the firm, the reviewer and a due back date."
  (s : update [start .. [subs := examples, orgs := orgs-for-tests, view := view-for-tests, draft := [spec : "07 92 00", title : "Joint sealants, product data", from : "Talon Crane", reviewer : "Rui Costa", due : "2027-04-30"]], [on : "submit"]], [s subs last id, s subs last from, s subs last rev, ball [s, s subs last], s log count]) = ["submittal-07", "organization-07", 0, "Rui Costa", 1]
  (s : update [start .. [subs := examples, log := log-for-tests], [on : "review", id : "submittal-03", result : "Revise and resubmit"]], [s subs 1 status, s subs 1 reviewed, s log count]) = ["Revise and resubmit", "2027-04-19", 4]
  (update [start .. [subs := examples], [on : "resubmit", id : "submittal-03"]]) note = "Give the new revision a due back date first."
  (s : ([[on : "review", id : "submittal-03", result : "Rejected"], [on : "due", id : "submittal-03", text : "2027-04-28"], [on : "resubmit", id : "submittal-03"]] fold [start .. [subs := examples, log := log-for-tests], [t e | update [t, e]]]), [s subs 1 rev, s subs 1 status, s subs count, revisions-before [s log, s subs 1] each [x | x status]]) = [2, "Submitted", 3, ["Revise and resubmit", "Rejected"]]
  revisions-before [log-for-tests, examples 1] each [x | "{x rev} {x status}"] = ["0 Revise and resubmit"]
  (update [start .. [subs := examples], [on : "send-in", id : "submittal-06"]]) subs 3 status = "Submitted"
  in-order examples each [r | r id] = ["submittal-03", "submittal-04", "submittal-06"]
  shown (start .. [subs := examples, view := view-for-tests]) each [r | r id] = ["submittal-03", "submittal-04"]
  shown (update [start .. [subs := examples, view := view-for-tests], [on : "project", is : "elsewhere"]]) each [r | r id] = ["submittal-06"]
  shown (start .. [subs := examples, held := "Rui Costa"]) each [r | r id] = ["submittal-03"]
  shown (start .. [subs := examples, status := "Not yet due"]) count = 1
  (draw (start .. [subs := examples, orgs := orgs-for-tests, view := view-for-tests])) 1 2 text = "2 open"
  draw (start .. [subs := examples]) tag = "column"
  (s : update [start .. [subs := examples, link := "submittal-04"], [on : "link", id : "submittal-03"]], [s subs 1 links, linked-from [s subs, "submittal-04"] each [r | r id], (update [s, [on : "take-off", id : "submittal-03", link : "submittal-04"]]) subs 1 links]) = ["rfi-006, submittal-04", ["submittal-03"], "rfi-006"]
  (s : update [start .. [subs := examples, record := "submittal-03"], [on : "delete", id : "submittal-03"]], [s subs count, s record, s note]) = [2, "", "submittal-03 deleted."]
  (d : draw (start .. [subs := examples, orgs := orgs-for-tests, as := "calendar"]), m : d 7, s : update [start .. [subs := examples], (m on) .. [id : "submittal-04", part : m part, text : "2027-04-23"]], [m tag, m items each [i | i day], s subs 2 due, d 6 2 file, d 6 2 rows count, d 6 2 rows 1 cells 8 s]) = ["month", ["2027-04-16", "2027-04-20", "2027-08-02"], "2027-04-23", "submittals.csv", 3, "Arcbridge Rentals"]
  (s : start .. [subs := examples, activities := [[id : "activity-office", name : "Upper office set", start : "2027-04-22", pct : 0, wbs : ""]]], [(sub-view [s, examples 2 .. [links := "activity-office"]]) 4 2 text, (sub-view [s, examples 2 .. [links := "activity-office", status := "Approved"]]) 4 tag]) = ["activity-office Upper office set, starts 22APR2027", "nothing"]
  (c : chart (start .. [subs := examples, view := view-for-tests]), [c 1 count, c 1 2 class, c 1 4 class, c 2 3 text]) = [4, "b h8", "b h0", "Returned, Approved"]
  (chart start) 2 1 text = "Nothing yet"
