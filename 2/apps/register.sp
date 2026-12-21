title : "Register"
kind : "app"
about : "Any plain register (issues, risks, decisions, permits, assumptions, safety, lessons, contacts and the rest), as one page: the app's name picks the register from the table below, generated from the app table (tools/registers/build.mjs). Open ones first; add one; find and filter them (owner, area or work package, status, due date, who it's waiting on), the filter kept as the view changes; save them as a CSV file; change any field in place, as a list, a grid or a board by status (a grid's columns chosen, kept in this browser); as a calendar by its date (a record dragged, or tapped then its new day tapped, moves it); its few figures at the top; open one to see every field, the schedule work it holds up, its links both ways (an id typed links it), its history, and Delete (asked once). The records are CORE's demonstration: made up."

#which : "the register this page is running: the app's name (its begin's self) picks the row; one this table lacks runs as issues"
which : [name | registers find [x | x name = name] else (registers find [x | x name = "issues"])]

start :
  today : "2027-04-19", waits : none, path-event : none, c : registers 1, view : [project : "ALL", projects : [], portfolios : []], items : [], filter : no-filter, open : "", as : "list", record : "", log : [], draft : "", due : "", note : "", others : [], link : "", hidden : [], activities : [], held-through : [], page : 1

#labels : "the register's field labels as a cell (field : label), for the record's view and its history in sentences"
labels : [c | c fields fold [[], [a f | a with [f 1, f 2]]]]

#status-field : "the field that holds a record's status: the register's field of type status (stage for modules and opportunities), else status"
status-field : [c | f : (c fields find [x | x 3 = "status"]), if (f = none) ["status", f 1]]
status-of : [c r | said-of [r, status-field c]]
#is-open : "Open register work is not synonymous with a positive status. Fleet locations remain operational, commitments remain active until closed, and received materials remain in the inventory register until issued. These are presentation rules, not readiness or release rules."
is-open : [c r | status : status-of [c, r], c name match ["fleet", true, "commitments", status != "Closed", "inventory", status != "Issued", any, status is-in (c done) = false]]
#is-late-in : "late by the register's own date field (verify, expires, …), read by the gene dated through due-field; a record without that field isn't late"
is-late-in : [c r today | if (c name = "permits") [permit-review [r, today] = "Expiry passed", if (c name = "fleet") [fleet-review [r, today] = "Location date passed", c due != "" and (r has (c due)) and (r with ["status", status-of [c, r]] .. [due-field : c due] is-late today)]]]
said-of : [r f | "{r get f else ""}"]
#review-date : "A recorded date must round trip to a real calendar date. Missing and invalid are not evidence of expiry, validity or completion."
review-date : [d | if (d count = 10 and (d split "-" count = 3)) [(d day-number date) = d, false]]
permit-review : [r today | status : said-of [r, "status"], issued : said-of [r, "issued"], expires : said-of [r, "expires"], authority : said-of [r, "authority"], applied : said-of [r, "applied"],
  if (status != "Issued") ["Not issued",
    if (review-date expires and (expires < today)) ["Expiry passed",
      if (review-date issued = false or (issued > today) or (expires != "" and (review-date expires = false or (expires < issued))) or (applied != "" and (review-date applied = false or (applied > issued)))) ["Check recorded dates",
        if (expires = "") ["Expiry not recorded",
          if (authority words count = 0) ["Authority not recorded",
            if (today days-to expires <= 30) ["Expiry within 30 days", "Dates recorded"]]]]]]]
permit-review-open : [r today | permit-review [r, today] != "Dates recorded"]
permit-review-order : [r today | permit-review [r, today] match ["Expiry passed", 1, "Check recorded dates", 2, "Expiry within 30 days", 3, "Not issued", 4, "Expiry not recorded", 5, "Authority not recorded", 6, any, 7]]
permit-note : "Register entries and dates are for review only. Confirm the actual approval, its scope, conditions and work authorization with the responsible authority."
permit-chip : [s r | status : permit-review [r, s today], chip status .. [class : (if (status = "Expiry passed" or (status = "Check recorded dates")) ["risk", ""])]]
permit-row : [s r | row [button [r id, [on : "show", id : r id]], label (name-of r), chip (status-of [s c, r]), permit-chip [s, r], label (if (said-of [r, "expires"] = "") ["Expiry not recorded", "Expiry: {said-of [r, "expires"]}"]) .. [class : "quiet"]] .. [class : "box calm"]]
#fleet-review : "The date describes a planned location or rental movement, not a permit or an actual move. Yard assets may have no movement date."
fleet-review : [r today | until : said-of [r, "until"], since : said-of [r, "since"], status : said-of [r, "status"],
  if (until = "") [if (status = "In the yard") ["No move date", "Location date not recorded"],
    if (review-date until = false or (since != "" and (review-date since = false or (since > until)))) ["Check recorded dates",
      if (until < today) ["Location date passed", if (today days-to until <= 60) ["Location date within 60 days", "Location date recorded"]]]]]
fleet-chip : [s r | value : fleet-review [r, s today], chip value .. [class : (if (value is-in ["Location date passed", "Check recorded dates"]) ["risk", ""])]]
fleet-note : "Location and movement dates are recorded plans. Confirm any actual transfer or off-hire separately; the register does not end a rental."
fleet-row : [s r | row [button [r id, [on : "show", id : r id]], label (name-of r), chip (status-of [s c, r]), fleet-chip [s, r], label (if (said-of [r, "until"] = "") ["No date recorded", "Through: {said-of [r, "until"]}"]) .. [class : "quiet"]] .. [class : "box calm"]]
review-register : [c | c name is-in ["permits", "fleet"]]
name-of : [r | ["title", "name", "summary"] each [f | said-of [r, f]] find [t | t != ""] else ""]

opened : [s e | reg : which (e self), found : (reg kind records), forecast : (if ((e get "by" else "") = "" and (reg kind is-in holding-kinds)) [[today : e today, project : e project, who : (e get "who" else "")], none]), ws : (if ((forecast != none) and (s record != "")) [path-waits forecast, none]), s .. [path-event := forecast, waits := ws, as := (if (review-register reg and (kept-as [s, e] = "calendar")) ["list", kept-as [s, e]]), today := e today, c := reg, view := (e project view-of), items := found, filter := (if (review-register reg and (e get "again" else false) = false) [s filter .. [status := "any"], s filter]), hidden := (e get "columns" else [])]]

#as-listed : "a record as the shared list reads it: its status from the register's own field (stage for some), its due date from the date that can be late (due-field; a register without one leaves it out)"
as-listed : [c r | (r with ["status", status-of [c, r]]) .. (if (c due = "") [[], [due-field : c due]])]
#facts : "what the filter reads of a record (record-facts), open by the register's own rule (is-open; with, as a copy made with .. works late out again and stops on the compiled engine); late as is-late-in has it"
facts : [s r | f : (record-facts [s c kind, as-listed [s c, r], s today] with ["open", is-open [s c, r]]), if (s c name = "permits") [f .. [open := (permit-review-open [r, s today]), late := (is-late-in [s c, r, s today]), soon := (review-date (said-of [r, "expires"]) and (said-of [r, "expires"] >= (s today)) and ((s today) days-to (said-of [r, "expires"]) <= 7))], if (s c name = "fleet") [f .. [late := (is-late-in [s c, r, s today]), soon := (review-date (said-of [r, "until"]) and (said-of [r, "until"] >= (s today)) and ((s today) days-to (said-of [r, "until"]) <= 7))], f]]]

#what-is-shown : "the records of the project in view that the filter lets through (kept-by), open ones first then by due date"
shown :
  s |
  c : s c
  (kept-by [in-view [s items, s view], s filter, [r | facts [s, r]]]) sort-by [r | [c name match ["permits", permit-review-order [r, s today], "fleet", fleet-review [r, s today] match ["Location date passed", 1, "Check recorded dates", 2, "Location date not recorded", 3, "Location date within 60 days", 4, any, 5], any, if (is-open [c, r]) [1, 2]], said-of [r, c due]]]

#date-field : "the date a register's records go on a calendar by: the one that can be late, else the first date its list shows, else its first date; \"\" for a register without one"
date-field : [c | dates : (c fields keep [f | f 3 = "date"] each [f | f 1]), listed : (c columns keep [k | k is-in dates]) .. dates, if (c due != "") [c due, if (listed count = 0) ["", listed 1]]]

#figures : "the headline figures for each register (its kpis, 2/demo/apps.js), of the records in view, each [value, words]; none for a register the table gives none"
figures :
  c records today |
  how-many : [test | records keep test count]
  with-status : [status | how-many [r | status-of [c, r] = status]]
  amount : [r f | v : (r get f else ""), if (v = "") [0, v]]
  total : [some f | some fold [0, [sum r | sum + (amount [r, f])]]]
  soon : [r f days | d : said-of [r, f], d != "" and (d >= today) and (today days-to d <= days)]
  open-risk : [r | status-of [c, r] != "Closed"]
  site : [r | (r id starts-with "need-" or (r id starts-with "standard-requirement-")) = false]
  framework : [r | said-of [r, "kind"] is-in ["Master agreement", "Standing offer"]]
  own : (records keep [r | framework r = false])
  ships : (records each [r | said-of [r, "ship"]] keep [d | d != ""] sort-by [d | d])
  c name match
    "fleet", [[with-status "On site", "on site"], [with-status "In the yard", "spare"], [with-status "In repair", "in repair"], [how-many [r | fleet-review [r, today] = "Location date within 60 days"], "location date within 60 days"], [total [records, "rate"] to-the-100, "rent a month"]]
    "modules", [[records count, "modules"], [how-many [r | status-of [c, r] is-in ["First article", "In production", "Factory inspection"]], "in the factory"], [with-status "Set", "set on site"], [if (ships count = 0) ["—", ships 1 ddmmmyyyy], "first ships"]]
    "requirements", [[how-many [r | site r and (status-of [c, r] = "Not met")], "not met"], [how-many [r | site r and (status-of [c, r] is-in ["Open", "Revising"])], "awaiting verification"], [how-many [r | site r and (status-of [c, r] = "Met")], "met, of {how-many site} on site"], [how-many [r | r id starts-with "standard-requirement-"], "in the library"]]
    "assumptions", [[with-status "Open", "open"], [how-many [r | status-of [c, r] = "Open" and (said-of [r, "verify"] != "") and (said-of [r, "verify"] < today)], "past their date"], [with-status "Validated", "validated"]]
    "packages", [[how-many [r | said-of [r, "forecast"] > (said-of [r, "planned"]) and (said-of [r, "planned"] != "")], "late to plan"], [with-status "In revision", "in revision"], [with-status "Issued for construction", "issued for construction"]]
    "actions", [[with-status "Open", "open"], [how-many [r | is-late-in [c, r, today]], "late"], [with-status "Done", "done"]]
    "inventory", [[how-many [r | amount [r, "received"] < (amount [r, "ordered"]) and (said-of [r, "need"] != "") and (said-of [r, "need"] <= (today day-number + 7 date))], "short for the work"], [with-status "On hold", "on hold"], [how-many [r | amount [r, "received"] > (amount [r, "issued"])], "on site"]]
    "permits", [[how-many [r | status-of [c, r] != "Issued"], "not issued"], [how-many [r | permit-review [r, today] = "Expiry passed"], "expiry passed"], [how-many [r | permit-review [r, today] = "Expiry within 30 days"], "expiry within 30 days"], [how-many [r | (status-of [c, r] = "Issued") and (permit-review [r, today] is-in ["Check recorded dates", "Expiry not recorded", "Authority not recorded"])], "missing or inconsistent details"]]
    "field-reports", [[records count, "reports"], [how-many [r | said-of [r, "fix"] != "" or (said-of [r, "photo"] includes "latitude")], "placed"], [how-many [r | said-of [r, "type"] is-in ["hazard", "near-miss"]], "safety"]]
    "commitments", [[total [own, "value"] to-the-100, "committed of {total [own, "budget"] to-the-100} budget"], [how-many framework, "frameworks"], [how-many [r | amount [r, "value"] > (amount [r, "budget"])], "over budget"], [how-many [r | status-of [c, r] is-in ["On hold", "Late"]], "on hold or late"]]
    "risks", [[how-many [r | open-risk r and (amount [r, "p"] * (amount [r, "i"]) >= 15)], "high"], [records keep open-risk fold [0, [sum r | sum + (amount [r, "cost"] * (risk-chance (amount [r, "p"])))]] to-the-100, "exposure"], [how-many [r | open-risk r and (said-of [r, "trend"] = "up")], "rising"]]
    "pipeline", [[records keep [r | status-of [c, r] != "Won"] fold [0, [sum r | sum + (amount [r, "value"] * (amount [r, "chance"]))]] to-the-100, "weighted pipeline"], [how-many [r | status-of [c, r] != "Won" and (said-of [r, "close"] != "") and (said-of [r, "close"] <= (today day-number + 60 date))], "closing in 60 days"], [with-status "Won", "won"]]
    any, []

#prefix : "the word before a record's number (risk in risk-07), from the register's own ids"
prefix : [s | ids : (s items each [r | r id]), if (ids count = 0) [s c name, (ids 1 split "-") take ((ids 1 split "-") count - 1) join "-"]]

#fresh : "a new record's status: the first that counts as open (open, warn or not started), else flagged, else the first"
fresh : [c | o : c open .. (c bad) .. (c statuses), if (o count = 0) ["", o 1]]

add :
  s |
  if (s draft words count = 0)
    (s note := "Write what it is first.")
    (key : (s c fields 1 1), r : ([id : (prefix s next-id (s items each [x | x id])), project : project-for (s view)] with [status-field (s c), fresh (s c)] with [key, s draft]) .. (if (s due = "" or (s c due = "")) [[], [] with [s c due, s due]]), s c kind save r, s .. [items := s items .. [r], draft := "", due := "", note := "{r id} added."])

#add-rows : "rows pasted into the grid as new records (its paste: lines below the last record, or under a line of the columns' headings), each made as Add makes one (the next id, the project in view, a fresh status) with the fields pasted over it, and all saved in one turn, so TRACE names who and undoing that turn (Time) takes the whole paste back; a row without what it is (the register's first field) left out, and said"
add-rows :
  s rows |
  key : (s c fields 1 1)
  ok : (rows keep [x | (x get key else "") words count > 0])
  made : (ok fold [[], [made x | fresh-id : (prefix s next-id ((s items .. made) each [r | r id])), made .. [x pairs fold [[id : fresh-id, project : project-for (s view)] with [status-field (s c), fresh (s c)], [r p | r with [p 1, p 2]]]]]])
  saved : (made each [r | s c kind save r])
  left : (rows count - (ok count))
  s .. [items := s items .. made, note := "{made count} added from the paste{if (left = 0) ["", "; {left} left out, with no {s c fields 1 2}"]}."]

#keep-one : "a changed record kept: saved through the loop (TRACE names who), the list holding the new one, its history read again when it's the one open"
keep-one :
  s r |
  s c kind save r
  s .. [items := (s items each [x | if (x id = (r id)) [r, x]]), log := (if (s record = (r id)) [s c kind history keep [h | h id = (r id)], s log]), note := ""]

set-field :
  s id part v |
  r : (s items find [x | x id = id])
  legal : ((r get "legalReference" else "") != "")
  if (legal and (part = "legalApplicability") and (v = "Not applicable") and ((r get "legalBasis" else "") words count = 0))
    (s .. [note := "Enter the basis for non-applicability first."])
    (if (legal and (part = "status") and (v = "Met") and (((r get "legalApplicability" else "") != "Applicable") or ((r get "legalBasis" else "") words count = 0) or ((r get "owner" else "") words count = 0) or ((r get "verify" else "") = "") or ((r get "have" else "") words count = 0) or ((r get "have" else "") includes "Applicability and verification not assessed")))
      (s .. [note := "Record applicability, basis, accountable owner, verification method and supporting evidence first. TRACE does not certify compliance."])
      keep-one [s, r with [part, v]])

#open-one : "a record open on its own: every other kind's records (for its links both ways), its versions from the change log, and, for a kind that can hold work, the schedule's activities and what work is held through (components, requirements), read as it opens"
#what-waiting-costs : "what waiting on an open record costs, from PATH's own run as PATH works it out when it opens (decision 85; read, not driven: none of PATH's events are sent): worked out when a record detail is opened (not for the list, and not when another page opens it, as TODAY does); cached within the current page context, refreshed with the begin event; none when PATH isn't there"
path-waits : [e | p : ("path" begun-with [on : "begin", today : e today, who : (e get "who" else ""), project : e project]), plan : (p get "plan" else none), if (plan = none) [none, plan waits]]
show : [s id | selected : (s items find [x | x id = id]), named : (link-ids selected), kin : (record-kinds keep [k | k != (s c kind)] each [k | got : (try [k related [id : id, ids : named]]), if (got get "ok" = none) [k records, got ok]] fold [[], [a x | a .. x]]), holds : (s c kind is-in holding-kinds), ws : (if ((s waits = none) and (s path-event != none)) [path-waits (s path-event), s waits]), s .. [record := id, waits := ws, others := kin, log := (s c kind history keep [h | h id = id]), note := "", link := "", open := "", activities := (if (holds) ["activities" records, []]), held-through := (if (holds) [[components : "components" records, requirements : "requirements" records], []])]]

#link-one : "the id typed linked from the record (ring 3's link-refusal says why not)"
add-link : [s id | r : (s items find [x | x id = id]), other : (s link words join " "), candidate : (if ((s others .. (s items)) has-any [x | x id = other]) [[], (record-kinds keep [k | k != (s c kind)] each [k | got : (try [k related [id : "", ids : [other]]]), got get "ok" else []] fold [[], [a x | a .. x]])]), why : link-refusal [s others .. candidate .. (s items), r, other], if (why = "") [(keep-one [s .. [others := (s others .. (candidate keep [x | (s others find [y | y id = (x id)]) = none]))], link-added [r, other]]) .. [link := ""], s .. [note := why]]]
take-off : [s id other | keep-one [s, link-taken-off [s items find [x | x id = id], other]]]

#delete-one : "a record deleted: saved marked removed (the host takes it out; the change log keeps its versions and who did it, for undo), and gone from the list"
delete-one : [s id | s c kind save ((s items find [x | x id = id]) .. [removed : true]), s .. [items := (s items keep [x | x id != id]), record := "", open := "", note := "{id} deleted."]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is], page := 1]
    "filter", state .. [filter := (state filter with [event part, said event]), page := 1]
    "unfilter", state .. [filter := (no-filter .. [status := "any"]), page := 1]
    "as", state .. [as := event is, page := 1]
    "page", state .. [page := event is]
    "open", (state open := event is)
    "draft", (state draft := event text)
    "due", (state due := event text)
    "add", add state
    "set", set-field [state, event id, event part, said event]
    "add-rows", add-rows [state, event rows]
    "show", show [state, event id]
    "back", state .. [record := "", log := [], others := [], link := "", open := "", note := ""]
    "link-text", (state link := event text)
    "link", add-link [state, event id]
    "take-off", take-off [state, event id, event link]
    "delete", delete-one [state, event id]
    "columns", (state hidden := event is)
    any, state

#columns : "the list as a grid and a board: the register's own columns from the table, each changed in place; statuses and choices as options; and where the register has a date that can be late, Late as a formula (the board's red chip, as the punch list has it)"
columns : [s | c : s c, [[field : "id", label : "Id", lock : true]] .. (c columns each [k | f : (c fields find [x | x 1 = k]), if (f = none) [[field : k, label : k], (f 3 match ["choice", [field : k, label : f 2, options : f 4], "status", [field : k, label : f 2, options : c statuses], "date", [field : k, label : f 2, kind : "date"], "number", [field : k, label : f 2, kind : "number"], "money", [field : k, label : f 2, kind : "number"], any, [field : k, label : f 2] .. (if (k = "owner") [[face : true], []])])]]) .. (if (c due = "") [[], [[label : "Late", step : [r | if (is-late-in [c, r, s today]) ["late", ""]]]]])]

#add-form : "a new record: what it is (the register's first field), its date that can be late when it has one, and Add"
add-form : [s | c : s c, box [row [text-box [text : s draft, on : [on : "draft"], hint : "New: {c fields 1 2}"], if (c due = "") [nothing, text-box [text : s due, on : [on : "due"], hint : (c name match ["permits", "Expiry", "fleet", "Location through", any, "Due"]), kind : "date"]], button ["Add", [on : "add"]]]]]

#trace-view : "TRACE keeps the real requirement status visible; an unknown owner stays unassigned until someone enters it."
trace-status : [c r | status : status-of [c, r], chip status .. [class : (if (status = "Not met") ["trace-status risk", if (status = "Met") ["trace-status met", "trace-status"]])]]
trace-owner : [r | owner : said-of [r, "owner"], if (owner = "") ["Unassigned", owner]]
trace-row : [s r | row [column [button [name-of r, [on : "show", id : r id]] .. [class : "trace-name", hint : "Open {r id}"], label (r id) .. [class : "trace-muted"], if (said-of [r, "source"] = "") [nothing, label (said-of [r, "source"]) .. [class : "trace-muted"]]] .. [class : "trace-identity"], column [trace-status [s c, r], label "Owner: {trace-owner r}" .. [class : "trace-muted"], if ((r get "legalReference" else "") != "") [label "Applicability: {r get "legalApplicability" else "Unassessed"}" .. [class : "trace-muted"], nothing]] .. [class : "trace-assigned"]] .. [class : "trace-row"]]
trace-title : [text | link ["trace-legal.html", [label text]] .. [class : "trace-law-link", hint : "Ontario OHSA and ESA requirements library"]]
trace-fields : [c names edit | names each [k | edit (c fields find [f | f 1 = k])]]

#one-record : "one record: every field under its label, each changed in place (a status or a choice as buttons), the schedule work it holds up, its links both ways, its history, then Delete (asked once)"
one :
  s r |
  c : s c
  edit : [f | f 3 match ["status", choices [f 2, c statuses, said-of [r, f 1], [on : "set", id : r id, part : f 1]], "choice", choices [f 2, f 4, said-of [r, f 1], [on : "set", id : r id, part : f 1]], "date", field-edit [f 2, r get (f 1), [on : "set", id : r id, part : f 1], "date"], "number", field-edit [f 2, r get (f 1), [on : "set", id : r id, part : f 1], "number"], "money", field-edit [f 2, r get (f 1), [on : "set", id : r id, part : f 1], "number"], any, field-edit [f 2, r get (f 1), [on : "set", id : r id, part : f 1], ""]]]
  column
    row [button [if (c name = "requirements") ["← Back to TRACE", "Back"], [on : "back"]]]
    if (c name = "requirements")
      (column [label (r id) .. [class : "trace-kicker"], heading (name-of r), row [trace-status [c, r], label "Owner: {trace-owner r}" .. [class : "trace-muted"]]] .. [class : "trace-head"])
      (heading "{r id} {name-of r}")
    if (s note = "") [nothing, para (s note)]
    if (c name = "requirements")
      (column [
        box ([heading "Ownership and status", para "Status is a person’s assessment, not an automatic certification. Record the verification method and link supporting records." .. [class : "quiet"]] .. (trace-fields [c, ["status", "owner", "expected"], edit]))
        box ([heading "Source, need and design", if ((r get "legalReference" else "") != "") [link [r legalReference, [label "Read the cited Ontario provision and edition ↗"]], nothing]] .. (trace-fields [c, ["title", "source", "from", "need", "have", "verify"], edit]))
        if ((r get "legalReference" else "") != "") [box [heading "Legal applicability", para "Assess whether this provision applies; this does not establish compliance." .. [class : "quiet"], field-edit ["Applicability basis", r get "legalBasis" else "", [on : "set", id : r id, part : "legalBasis"], "text"], choices ["Applicability", ["Unassessed", "Applicable", "Not applicable"], r get "legalApplicability" else "Unassessed", [on : "set", id : r id, part : "legalApplicability"]]], nothing]
        box ([heading "Cost and effort to close"] .. (trace-fields [c, ["answerHours", "answerCost"], edit]))
      ] .. [class : "trace-sections"])
      (box ((if (c name = "permits") [[row [permit-chip [s, r], label "Stored status: {status-of [c, r]}"], para permit-note .. [class : "quiet"]], if (c name = "fleet") [[row [fleet-chip [s, r]], para fleet-note .. [class : "quiet"]], []]]) .. (c fields keep [f | f 1 != "project"] each [f | edit f])))
    holds-up [c kind, r, s activities, s held-through, s waits]
    if (c name = "requirements") [heading "Linked records and history" .. [class : "trace-linked"], nothing]
    links-box [r, s others .. (s items), s link, [x | if (s items keep [y | y id = (x id)] count > 0) [[on : "show", id : x id], nothing]]]
    history-view (history-of [s log, labels c])
    delete-ask [r id, s open = "delete"]

#summary : "the register in a few figures for the project's home: open, late, and the ones the table marks bad"
summary : [s | c : s c, mine : in-view [s items, s view], [[mine keep [r | (is-open [c, r])] count, "open"], [mine keep [r | is-late-in [c, r, s today]] count, "late", late : true], [mine keep [r | status-of [c, r] is-in (c bad)] count, "flagged"]]]

draw :
  s |
  c : s c
  if (s record != "")
    ((one [s, (s items find [r | r id = (s record)])]) .. [class : (if (c name = "requirements") ["register-workspace register-detail trace-app trace-detail", "register-workspace register-detail"])])
    (seen : shown s, page : page-list [seen, s page, 24], visible : page rows, pager : page-nav page, mine : in-view [s items, s view], late : (summary s 2 1), figured : figures [c, mine, s today], dated : date-field c, listed : [records : seen, columns : columns s, field : status-field c, what : ["record", "records"], on : [on : "set"], adds : [on : "add-rows"], date : dated, today : s today, facts-of : [r | facts [s, r]]], shown-columns : columns-shown [columns s, s hidden], top : counts [if (c name = "requirements") ["TRACE", c title], counted [mine keep [r | if (c name = "permits") [permit-review-open [r, s today], is-open [c, r]]] count, c name match ["permits", "to review", "fleet", "assets", "commitments", "active", any, "open"]], late, s today], column [if (c name = "requirements") [row [top, trace-title "Legal library"] .. [class : "trace-head trace-mast"], if (c name = "permits") [column [top, para permit-note .. [class : "quiet"]], if (c name = "fleet") [column [top, para fleet-note .. [class : "quiet"]], top]]], if (figured count = 0) [nothing, headline (figured keep [f | f 2 is-in ["open", "late"] = false])], if (s note = "") [nothing, para (s note)], row [folds [s open, add-form s, filters-set [s filter, no-filter, ["find", "type", "owner", "place", "status", "due", "waiting"]], filter-bar [s filter, filter-choices [mine each [r | facts [s, r]], []], c statuses, c due != ""]], shown-line [seen, mine]] .. [class : "register-actions"], view-bar [s as, ["list", "grid", "board"] .. (if (dated = "" or (review-register c)) [[], ["calendar"]]), listed, s hidden, s open = "columns", c name], shown-as [s as, column (pager .. (visible each [r | if (c name = "requirements") [trace-row [s, r], if (c name = "permits") [permit-row [s, r], if (c name = "fleet") [fleet-row [s, r], record-row [as-listed [c, r], s today, [on : "show", id : r id], if (status-of [c, r] is-in (c bad)) [[chip "flagged" .. [class : "risk"]], []], []]]]]]) .. pager), listed .. [columns := shown-columns]]] .. [class : (if (c name = "requirements") ["register-workspace trace-app", "register-workspace"])])

tests :
  [is-open [which "fleet", [status : "On site"]], is-open [which "fleet", [status : "In the yard"]], is-open [which "commitments", [status : "Committed"]], is-open [which "commitments", [status : "Closed"]], is-open [which "inventory", [status : "Received"]], is-open [which "inventory", [status : "Issued"]], is-open [which "actions", [status : "Done"]]] = [true, true, true, false, true, false, false]
  [[status : "In the yard"], [status : "On site"], [status : "On site", until : "2027-04-18"], [status : "On site", until : "2027-02-29"], [status : "Reserved", until : "2027-04-19"], [status : "On site", until : "2028-04-19"], [status : "On site", since : "2028-03-01", until : "2027-04-19"]] each [r | fleet-review [r, "2027-04-19"]] = ["No move date", "Location date not recorded", "Location date passed", "Check recorded dates", "Location date within 60 days", "Location date recorded", "Check recorded dates"]
  (s : start .. [c := which "fleet", items := [[id : "asset-a", status : "On site", until : "2027-04-18"], [id : "asset-b", status : "On site", until : "2027-07-19"], [id : "asset-c", status : "In the yard"]]], [shown s each [r | r id], (facts [s, s items 1]) late, (facts [s, s items 2]) late]) = [["asset-a", "asset-c", "asset-b"], true, false]
  [review-date "2028-02-29", review-date "2027-02-29", review-date "", review-date "2027-13-01"] = [true, false, false, false]
  [[status : "Issued", issued : "2027-03-01", expires : "2027-04-18", authority : "A"], [status : "Issued", issued : "2027-04-20", expires : "2027-05-01"], [status : "Issued", issued : "2027-03-01"], [status : "Issued", issued : "2027-03-01", expires : "2027-12-31"], [status : "Issued", issued : "2027-03-01", expires : "2027-04-19", authority : "A"], [status : "Issued", issued : "2027-03-01", expires : "2027-12-31", authority : "A"], [status : "In review"]] each [r | permit-review [r, "2027-04-19"]] = ["Expiry passed", "Check recorded dates", "Expiry not recorded", "Authority not recorded", "Expiry within 30 days", "Dates recorded", "Not issued"]
  (s : start .. [c := which "permits", items := [[id : "issued-expired", title : "Expired", status : "Issued", issued : "2027-01-01", expires : "2027-04-18"], [id : "issued-missing", title : "Missing", status : "Issued"], [id : "issued-documented", title : "Documented", status : "Issued", authority : "A", issued : "2027-01-01", expires : "2027-12-31"]]], [shown s each [r | r id], (facts [s, s items 1]) late]) = [["issued-expired", "issued-missing"], true]
  trace-owner [id : "requirement-1"] = "Unassigned"
  trace-owner [owner : "Priya"] = "Priya"
  (figures [which "requirements", [[id : "requirement-a", status : "Revising"], [id : "requirement-b", status : "Open"]], "2027-04-19"]) 2 = [2, "awaiting verification"]
  (trace-row [start .. [c := which "requirements"], [id : "requirement-1", title : "Fit the beam", status : "Not met", owner : "Priya"]]) 2 1 text = "Not met"
  which "risks" kind = "risks"
  (s : add-rows [start .. [c := which "actions", items := [[id : "action-01", title : "Walk the line", status : "Done"]]], [[title : "Book the crane", owner : "Ben Morrow", due : "2027-04-30"], [owner : "No title"], [title : "Order mats"]]], [s items each [r | r id], s items 2 owner, s items 2 status, s items 3 status, s note]) = [["action-01", "action-02", "action-03"], "Ben Morrow", "Open", "Open", "2 added from the paste; 1 left out, with no Action."]
  ((columns (start .. [c := which "actions"])) find [k | k get "field" = "owner"]) get "face" = true
  [kept-as [start, [as : "board"]], kept-as [start, [as : "board", by : "today"]], kept-as [start .. [as := "grid"], [as : "board", again : true]], kept-as [start, [on : "begin"]]] = ["board", "list", "grid", "list"]
  which "nothing-like-it" name = "issues"
  labels (which "issues") title = "Issue"
  is-open [which "issues", [status : "Open"]]
  is-open [which "issues", [status : "Resolved"]] = false
  [is-open [which "permits", [status : "To apply"]], is-open [which "pipeline", [stage : "Lead"]], is-open [which "permits", [status : "Issued"]]] = [true, true, false]
  prefix (start .. [items := [[id : "risk-07"], [id : "risk-12"]]]) = "risk"
  (s : add (start .. [c := which "issues", items := [[id : "issue-04", title : "x", status : "Open"]], draft := "Crane mat short"]), [s items last id, s items last title, s items last status]) = ["issue-05", "Crane mat short", "Open"]
  (add (start .. [c := which "issues"])) note = "Write what it is first."
  name-of [name : "Jo"] = "Jo"
  [is-late-in [which "assumptions", [status : "Open", verify : "2027-04-01"], "2027-04-19"], is-late-in [which "assumptions", [status : "Open"], "2027-04-19"]] = [true, false]
  shown (start .. [c := which "issues", items := [[id : "issue-01", status : "Resolved"], [id : "issue-02", status : "Open"], [id : "issue-03", status : "Open"]], filter := (no-filter .. [status := "any"])]) each [r | r id] = ["issue-02", "issue-03", "issue-01"]
  (s : update [start .. [c := which "issues", items := [[id : "issue-01", title : "a", status : "Open"], [id : "issue-02", title : "b", status : "Open"]], link := "issue-02"], [on : "link", id : "issue-01"]], [s items 1 links, links-to [s items, s items 1] each [x | x id], linked-from [s items, "issue-02"] each [x | x id], (update [s, [on : "take-off", id : "issue-01", link : "issue-02"]]) items 1 links]) = ["issue-02", ["issue-02"], ["issue-01"], ""]
  (update [start .. [c := which "issues", items := [[id : "issue-01", status : "Open"]], link := "issue-09"], [on : "link", id : "issue-01"]]) note = "There is no other record called issue-09 to link to."
  (s : update [start .. [c := which "issues"], [on : "columns", is : ["owner"]]], [s hidden, columns-shown [columns s, s hidden] each [k | k field]]) = [["owner"], ["id", "title", "priority", "status"]]
  (late : (columns (start .. [c := which "actions"])) last, [late label, (late step) [status : "Open", due : "2027-04-01"], (late step) [status : "Done", due : "2027-04-01"], (columns (start .. [c := which "issues"])) last label]) = ["Late", "late", "", "Status"]
  (s : start .. [c := which "actions"], m : month-view [records : [[id : "a", title : "Late one", status : "Open", due : "2027-04-01"], [id : "b", title : "Done one", status : "Done", due : "2027-04-02"], [id : "c", title : "Ahead", status : "Open", due : "2027-05-01"]], date : "due", today : s today, on : [on : "set"], facts-of : [r | facts [s, r]]], m items each [x | [x late, x done]]) = [[true, false], [false, true], [false, false]]
  (s : update [start .. [c := which "issues", items := [[id : "issue-01", status : "Open"], [id : "issue-02", status : "Open"]], record := "issue-01", open := "delete"], [on : "delete", id : "issue-01"]], [s items each [r | r id], s record, s note]) = [["issue-02"], "", "issue-01 deleted."]
  (one [start .. [c := which "issues", items := [[id : "issue-01", title : "a", status : "Open"]], open := "delete"], [id : "issue-01", title : "a", status : "Open"]]) last 1 text = "Delete issue-01?"
  (s : start .. [c := which "pipeline", items := [[id : "opportunity-01", stage : "Proposal"], [id : "opportunity-02", stage : "Won"]]], [status-field (s c), shown s each [r | r id], (shown (s .. [filter := (no-filter .. [status := "Won"])])) each [r | r id]]) = ["stage", ["opportunity-01"], ["opportunity-02"]]
  (s : update [update [start .. [c := which "issues", items := [[id : "issue-01", title : "a", owner : "Ann", status : "Open"], [id : "issue-02", title : "b", owner : "Bo", status : "Open"]]], [on : "filter", part : "owner", is : "Bo"]], [on : "as", is : "grid"]], [s as, s filter owner, shown s each [r | r id], filters-set [s filter, no-filter, ["find", "owner", "status"]]]) = ["grid", "Bo", ["issue-02"], 1]
  (s : start .. [c := which "issues", items := [[id : "issue-01", title : "a", owner : "Ann", status : "Open"], [id : "issue-02", title : "b", owner : "Bo", status : "Resolved"], [id : "issue-03", title : "c", owner : "Bo", status : "Open"]], open := "filter"], d : draw s, all : update [s, d 4 2 2 on], [d 4 1 2 1 keep [part | part tag != "nothing"] each [part | part hint], d 4 2 each [part | part text], d 6 1 keep [part | part tag != "nothing"] each [part | part text], shown all count]) = [["Find", "Owner", "Status", "Waiting on"], ["2 of 3 shown", "Show all"], ["issue-01", "a", "Open", "with Ann", "flagged"], 3]
  [draw (start .. [c := which "contacts", items := [[id : "contact-01", name : "Rui Costa", org : "organization-02"]]]), draw (start .. [c := which "permits", items := [[id : "permit-01", title : "Road occupancy", status : "To apply"]]])] each [d | d 6 1 keep [part | part tag != "nothing"] each [part | part text]] = [["contact-01", "Rui Costa"], ["permit-01", "Road occupancy", "To apply", "Not issued", "Expiry not recorded"]]
  (s : start .. [c := which "assumptions"], [facts [s, [id : "a", status : "Open", verify : "2027-04-01"]], facts [s, [id : "b", status : "Validated", verify : "2027-04-01"]]] each [f | [f open, f late, is-late-in [s c, [status : f status, verify : f due], s today]]]) = [[true, true, true], [false, false, false]]
  (d : draw (start .. [c := which "assumptions", items := [[id : "assumption-01", title : "Soil is clay", status : "Open", verify : "2027-04-30"]], as := "calendar"]), m : d 6, s : update [start .. [c := which "assumptions", items := [[id : "assumption-01", title : "Soil is clay", status : "Open", verify : "2027-04-30"]]], (m on) .. [id : (m items 1 id), part : m part, text : "2027-05-03"]], [m tag, m part, m items 1 day, m items 1 text, d 5 1 each [segment | segment text], s items 1 verify]) = ["month", "verify", "2027-04-30", "Soil is clay", ["List", "Sheet", "Board", "Calendar"], "2027-05-03"]
  [date-field (which "fleet"), date-field (which "packages"), date-field (which "risks")] = ["until", "planned", ""]
  figures [which "fleet", [[id : "a", status : "On site", rate : 1000, until : "2027-05-01"], [id : "b", status : "In repair", rate : 520, until : ""]], "2027-04-19"] each [f | "{f 1} {f 2}"] = ["1 on site", "0 spare", "1 in repair", "1 location date within 60 days", "$1,500 rent a month"]
  figures [which "field-reports", [[id : "a", type : "hazard", fix : [latitude : 43.6], photo : ""], [id : "b", type : "deficiency", fix : "", photo : ""]], "2027-04-19"] each [f | "{f 1} {f 2}"] = ["2 reports", "1 placed", "1 safety"]
  [(draw (start .. [c := which "actions", items := [[id : "action-01", status : "Open", due : "2027-04-01"], [id : "action-02", status : "Done"]]])) 2 each [l | l text], (draw (start .. [c := which "decisions"])) 2 tag] = [["1 done"], "nothing"]
  (s : start .. [c := which "permits", activities := [[id : "activity-pad", name : "Gravel pad", start : "2027-04-21", pct : 0, wbs : ""], [id : "activity-done", name : "Survey", start : "2027-04-01", pct : 100, wbs : ""]]], held : [id : "permit-01", title : "Road occupancy", status : "In review", links : "activity-pad, activity-done"], [(one [s, held]) 5 2 text, (one [s, held .. [status := "Issued"]]) 5 tag]) = ["activity-pad Gravel pad, starts 21APR2027", "nothing"]

#registers : "the plain registers, generated from 2.0's own app table (2/demo/apps.js; decision 138) by tools/registers/build.mjs: change that table, run the build. Each: name (the app), kind (the records), title, about, fields [key, label, type, options], columns (the list's), statuses (open, done, bad), due (the date that can be late)"
registers :
  [name : "fleet", kind : "fleet", title : "Trailer fleet", about : "Every site trailer the company has, one record wherever it goes: which area has it, until when, what it costs a month and where it goes next.", fields : [["title", "Trailer", "text", []], ["project", "Project", "text", []], ["kind", "Kind", "choice", ["Office", "Washroom"]], ["size", "Size", "text", []], ["owner", "Rented from", "text", []], ["at", "Where", "text", []], ["since", "There since", "date", []], ["until", "Planned location through", "date", []], ["rate", "Rent a month", "money", []], ["status", "Status", "status", []], ["next", "Goes next to", "text", []]], columns : ["title", "at", "until", "rate", "status", "next"], statuses : ["In the yard", "In repair", "Reserved", "On site"], open : ["In the yard", "In repair", "Reserved"], done : ["On site"], bad : [], due : "until"]
  [name : "modules", kind : "modules", title : "Offsite modules", about : "Modules made in a factory, certified there to CSA A277, shipped and set on site: each one from shop drawings to set, tied to the activity that sets it.", fields : [["title", "Module", "text", []], ["project", "Project", "text", []], ["type", "Kind", "choice", ["Office", "Washroom", "Lunchroom", "First aid"]], ["standard", "Standard item", "text", []], ["floor", "Storey", "choice", ["Ground", "Upper"]], ["factory", "Factory", "text", []], ["stage", "Stage", "status", []], ["ship", "Ships", "date", []], ["set", "Set by", "text", []], ["certified", "CSA A277 label", "text", []]], columns : ["title", "type", "floor", "stage", "ship", "set"], statuses : ["Waiting on approval", "Shop drawings", "First article", "In production", "Factory inspection", "Ready to ship", "On site", "Set"], open : ["Waiting on approval", "Shop drawings", "First article", "In production", "Factory inspection", "Ready to ship", "On site"], done : ["Set"], bad : [], due : "ship"]
  [name : "standards", kind : "standards", title : "Standard items", about : "What the company builds the same way every time. Each repeat costs less than the last (the learning curve), so the more a standard is used, the cheaper the next one.", fields : [["title", "Standard item", "text", []], ["project", "Project", "text", []], ["unit", "Unit", "text", []], ["first", "First unit", "money", []], ["labour", "Labour share", "percent", []], ["built", "Built so far", "number", []]], columns : ["title", "unit", "first", "built"], statuses : [], open : [], done : [], bad : [], due : ""]
  [name : "factors", kind : "factors", title : "Estimating factors", about : "What every estimate is adjusted by: weather, crew proficiency, location, the learning curve, escalation, contingency, and the corrections closed jobs say our estimates need.", fields : [["title", "Factor", "text", []], ["project", "Project", "text", []], ["kind", "Kind", "choice", ["Weather", "Crew proficiency", "Estimator correction", "Location", "Learning curve", "Escalation", "Contingency"]], ["applies", "Applies to", "text", []], ["value", "Value", "number", []], ["basis", "Basis", "long", []]], columns : ["title", "kind", "applies", "value"], statuses : [], open : [], done : [], bad : [], due : ""]
  [name : "requirements", kind : "requirements", title : "Requirements", about : "What the codes, acts and standards ask, traced to the needs they serve and weighed against the design. Flagged, never fixed behind your back.", fields : [["title", "Requirement", "text", []], ["project", "Project", "text", []], ["source", "Source", "text", []], ["verify", "Verification method", "choice", ["Analysis", "Inspection", "Test", "Demonstration", "Review"]], ["need", "Needs", "text", []], ["have", "The design has", "text", []], ["owner", "Owner", "text", []], ["status", "Status", "status", []], ["from", "Serves", "text", []], ["expected", "Expected to clear", "date", []], ["answerHours", "Hours to clear it", "number", []], ["answerCost", "Cost to clear it ($)", "money", []]], columns : ["title", "project", "source", "need", "have", "owner", "status"], statuses : ["Open", "Revising", "Not met", "Met", "In the standard"], open : ["Open", "Revising"], done : ["Met", "In the standard"], bad : ["Not met"], due : ""]
  [name : "assumptions", kind : "assumptions", title : "Assumptions", about : "What the plan and the estimate take as true, until someone checks. Each has a basis, an owner, a date to verify by, and what happens if it's wrong.", fields : [["title", "Assumption", "text", []], ["project", "Project", "text", []], ["basis", "Basis", "long", []], ["owner", "Owner", "text", []], ["made", "Made", "date", []], ["verify", "Verify by", "date", []], ["status", "Status", "status", []], ["ifwrong", "If it's wrong", "long", []]], columns : ["title", "owner", "verify", "status"], statuses : ["Open", "Invalidated", "Validated"], open : ["Open"], done : ["Validated"], bad : ["Invalidated"], due : "verify"]
  [name : "decisions", kind : "decisions", title : "Decisions", about : "What was decided, by whom, when, and why: the record a project argues from later.", fields : [["title", "Decision", "text", []], ["project", "Project", "text", []], ["by", "By", "text", []], ["on", "On", "date", []], ["why", "Why", "long", []]], columns : ["title", "by", "on"], statuses : [], open : [], done : [], bad : [], due : ""]
  [name : "packages", kind : "packages", title : "Design packages", about : "The design deliverables, package by package: revision, status, and the date each is planned and forecast to be issued for construction.", fields : [["title", "Package", "text", []], ["project", "Project", "text", []], ["discipline", "Discipline", "text", []], ["firm", "Design firm", "text", []], ["rev", "Revision", "text", []], ["status", "Status", "status", []], ["planned", "Planned IFC", "date", []], ["forecast", "Forecast IFC", "date", []], ["cwp", "Feeds", "text", []], ["expected", "Expected to clear", "date", []], ["answerHours", "Hours to clear it", "number", []], ["answerCost", "Cost to clear it ($)", "money", []]], columns : ["title", "discipline", "rev", "status", "planned", "forecast"], statuses : ["Issued for review", "In design", "In revision", "Issued for construction", "Issued for tender"], open : ["Issued for review", "In design", "In revision"], done : ["Issued for construction", "Issued for tender"], bad : [], due : ""]
  [name : "actions", kind : "actions", title : "Action log", about : "One owner, one date, done or not. Actions come out of meetings, RFIs and requirements, and say where they came from.", fields : [["title", "Action", "text", []], ["project", "Project", "text", []], ["owner", "Owner", "text", []], ["due", "Due", "date", []], ["status", "Status", "status", []], ["from", "From", "text", []]], columns : ["title", "owner", "due", "status"], statuses : ["Open", "Done"], open : ["Open"], done : ["Done"], bad : [], due : "due"]
  [name : "issues", kind : "issues", title : "Issues", about : "Problems in hand now, unlike risks, which might happen.", fields : [["title", "Issue", "text", []], ["project", "Project", "text", []], ["owner", "Owner", "text", []], ["raised", "Raised", "date", []], ["status", "Status", "status", []], ["priority", "Priority", "choice", ["High", "Medium", "Low"]], ["expected", "Expected to clear", "date", []], ["answerHours", "Hours to clear it", "number", []], ["answerCost", "Cost to clear it ($)", "money", []]], columns : ["title", "owner", "priority", "status"], statuses : ["Open", "Resolved"], open : [], done : ["Resolved"], bad : ["Open"], due : ""]
  [name : "inventory", kind : "inventory", title : "Inventory", about : "Materials from order to installation: what's ordered, received and issued, where it lies, and the work that needs it.", fields : [["title", "Material", "text", []], ["project", "Project", "text", []], ["unit", "Unit", "text", []], ["ordered", "Ordered", "number", []], ["received", "Received", "number", []], ["issued", "Issued", "number", []], ["location", "Location", "text", []], ["pwp", "Procurement package", "text", []], ["po", "Commitment", "text", []], ["need", "Needed on site", "date", []], ["status", "Status", "status", []], ["expected", "Expected to clear", "date", []], ["answerHours", "Hours to clear it", "number", []], ["answerCost", "Cost to clear it ($)", "money", []]], columns : ["title", "ordered", "received", "issued", "need", "status"], statuses : ["Not ordered", "Partly issued", "In transit", "On order", "On hold", "Late", "Issued", "Received"], open : ["Partly issued", "In transit", "On order", "On hold", "Not ordered"], done : ["Issued", "Received"], bad : ["Late"], due : "need"]
  [name : "permits", kind : "permits", title : "Permits", about : "Track recorded approvals, issuing authorities and expiry dates. A register entry does not authorize work.", fields : [["title", "Permit", "text", []], ["project", "Project", "text", []], ["authority", "Authority", "text", []], ["applied", "Applied", "date", []], ["issued", "Issued", "date", []], ["expires", "Expires", "date", []], ["status", "Status", "status", []], ["expected", "Expected to clear", "date", []], ["answerHours", "Hours to clear it", "number", []], ["answerCost", "Cost to clear it ($)", "money", []]], columns : ["title", "authority", "applied", "issued", "expires", "status"], statuses : ["To apply", "In review", "Waiting on agreement", "Issued"], open : ["In review", "Waiting on agreement", "To apply"], done : ["Issued"], bad : [], due : "expires"]
  [name : "field-reports", kind : "field-reports", title : "Field reports", about : "RFIs, hazards, deficiencies, progress, deliveries and the rest, as PULSE reported them from the field: who, when, the level and location typed, and the GPS fix with how sure it was, kept as they came. Reports sent by text message paste in here.", fields : [["title", "Report", "text", []], ["project", "Project", "text", []], ["type", "Type", "text", []], ["at", "When", "text", []], ["by", "By", "text", []], ["level", "Level", "text", []], ["location", "Location, as typed", "text", []], ["notes", "Notes, as sent", "long", []]], columns : ["title", "type", "at", "level", "location", "fix"], statuses : [], open : [], done : [], bad : [], due : ""]
  [name : "commitments", kind : "commitments", title : "Commitments", about : "Subcontracts, purchase orders and rentals against their budgets: what's committed, what's been invoiced, and what's left.", fields : [["title", "Commitment", "text", []], ["project", "Project", "text", []], ["vendor", "Vendor", "text", []], ["kind", "Kind", "choice", ["Subcontract", "Purchase order", "Rental", "Master agreement", "Standing offer", "Call-up", "Lease", "Letter of intent", "Tender"]], ["wbs", "Work package", "text", []], ["budget", "Budget", "money", []], ["value", "Committed", "money", []], ["invoiced", "Invoiced", "money", []], ["status", "Status", "status", []], ["awarded", "Awarded", "date", []], ["expected", "Expected to clear", "date", []], ["answerHours", "Hours to clear it", "number", []], ["answerCost", "Cost to clear it ($)", "money", []]], columns : ["title", "vendor", "budget", "value", "invoiced", "status"], statuses : ["Pending", "On hold", "In tender", "Late", "Committed", "Closed"], open : ["Pending", "On hold", "In tender"], done : ["Committed", "Closed"], bad : ["Late"], due : ""]
  [name : "risks", kind : "risks", title : "Risks", about : "The risk register: cause, effect, likelihood and impact (1 to 5), exposure, owner and response. The heat map opens each square.", fields : [["title", "Risk", "text", []], ["project", "Project", "text", []], ["cause", "Cause", "long", []], ["effect", "Effect", "long", []], ["owner", "Owner", "text", []], ["p", "Likelihood (1–5)", "number", []], ["i", "Impact (1–5)", "number", []], ["cost", "Cost if it happens", "money", []], ["days", "Days if it happens", "number", []], ["response", "Response", "long", []], ["status", "Status", "status", []], ["trend", "Trend", "choice", ["up", "flat", "down"]]], columns : ["title", "owner", "p", "i", "cost", "status"], statuses : ["Watch", "Open", "Closed"], open : ["Watch"], done : ["Closed"], bad : ["Open"], due : ""]
  [name : "safety", kind : "safety", title : "Safety", about : "Observations, near misses and incidents: the leading indicators come first.", fields : [["title", "What", "text", []], ["project", "Project", "text", []], ["kind", "Kind", "choice", ["Observation", "Near miss", "First aid", "Medical aid", "Lost time"]], ["on", "On", "date", []], ["by", "By", "text", []], ["status", "Status", "status", []]], columns : ["title", "kind", "on", "status"], statuses : ["Open", "Closed"], open : ["Open"], done : ["Closed"], bad : [], due : ""]
  [name : "lessons", kind : "lessons", title : "Lessons learned", about : "What happened, what we learned, and where it has been applied since, from every project in the company. A lesson nobody applied isn't learned yet.", fields : [["title", "Lesson", "text", []], ["project", "Project", "text", []], ["happened", "What happened", "long", []], ["learned", "What we do now", "long", []], ["category", "Category", "choice", ["Procurement", "Planning", "Estimating", "Design", "Safety", "Quality"]], ["applied", "Applied on", "text", []]], columns : ["title", "project", "category", "applied"], statuses : [], open : [], done : [], bad : [], due : ""]
  [name : "orgs", kind : "orgs", title : "Organizations", about : "Clients, consultants, trades, suppliers, authorities and prospects: one record each, linked to everything they're part of.", fields : [["name", "Name", "text", []], ["type", "Type", "choice", ["Client", "Consultant", "Subcontractor", "Supplier", "Authority", "Utility", "Prospect"]], ["city", "City", "text", []], ["relationship", "Relationship", "text", []], ["owner", "Owner", "text", []], ["notes", "Notes", "long", []]], columns : ["name", "type", "city", "owner"], statuses : [], open : [], done : [], bad : [], due : ""]
  [name : "contacts", kind : "contacts", title : "Contacts", about : "People at those organizations, and when we last spoke.", fields : [["name", "Name", "text", []], ["org", "Organization", "text", []], ["role", "Role", "text", []], ["email", "Email", "text", []], ["phone", "Phone", "text", []], ["last", "Last contact", "date", []]], columns : ["name", "org", "role", "last"], statuses : [], open : [], done : [], bad : [], due : ""]
  [name : "pipeline", kind : "opportunities", title : "Opportunities", about : "The pipeline: work we're pursuing, its stage, value and chance.", fields : [["title", "Opportunity", "text", []], ["org", "Client", "text", []], ["stage", "Stage", "status", []], ["value", "Value", "money", []], ["chance", "Chance", "percent", []], ["close", "Decision expected", "date", []], ["owner", "Owner", "text", []], ["next", "Next step", "text", []]], columns : ["title", "org", "stage", "value", "chance", "close"], statuses : ["Lead", "Prequalification", "Proposal", "Negotiation", "Lost", "Won"], open : ["Lead", "Prequalification", "Proposal", "Negotiation"], done : ["Won"], bad : ["Lost"], due : ""]
  [name : "interactions", kind : "interactions", title : "Interactions", about : "Calls, meetings and emails with clients and partners, linked to what they were about.", fields : [["summary", "Summary", "long", []], ["on", "On", "date", []], ["org", "Organization", "text", []], ["contact", "Contact", "text", []], ["kind", "Kind", "choice", ["Call", "Meeting", "Email", "Site visit"]], ["by", "By", "text", []]], columns : ["summary", "org", "kind", "on"], statuses : [], open : [], done : [], bad : [], due : ""]
