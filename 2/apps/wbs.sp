title : "SCOPE"
kind : "app"
about : "The work breakdown of the project in view, CORE's own records (one store, decision 80): the project, its elements of work (WBS), and under them Advanced Work Packaging: the construction work areas (CWA) in path-of-construction order, the construction work packages (CWP) in each, the engineering (EWP) and procurement (PWP) packages that feed a CWP, and the installation work packages (IWP) crews build from. Each node's discipline, owner, budget (rolled up from what's under it), status and the activities that do it. Open and fold the tree, find a node, open one to change its fields in place and see its activities, commitments and history. Every change is kept in CORE's records, so CORE shows it too. The projects and packages are CORE's demonstration: made up."
requires : ["save"]

#examples-for-tests : "a small breakdown as CORE keeps it (seq \"\" where CORE has none), an activity and a commitment, for the tests cell; the app reads CORE's own"
examples :
  [id : "p", parent : "", name : "Tower", type : "Project", discipline : "", owner : "Priya Raman", budget : 1000, status : "Construction", seq : "", project : "p"]
  [id : "p.2", parent : "p", name : "Substructure", type : "WBS", discipline : "Structural", owner : "Marc Tremblay", budget : 600, status : "Planned", seq : 2, project : "p"]
  [id : "p.1", parent : "p", name : "Early works", type : "WBS", discipline : "Civil", owner : "Marc Tremblay", budget : 400, status : "In progress", seq : 1, project : "p"]
  [id : "cwa-1", parent : "p.1", name : "Compound", type : "CWA", discipline : "", owner : "Marc Tremblay", budget : 400, status : "In progress", seq : 1, project : "p"]
  [id : "cwp-1", parent : "cwa-1", name : "Compound civil", type : "CWP", discipline : "Civil", owner : "Marc Tremblay", budget : 82, status : "In progress", seq : 1, project : "p"]
  [id : "iwp-1", parent : "cwp-1", name : "Gravel pad", type : "IWP", discipline : "Civil", owner : "Marc Tremblay", budget : 50, status : "Complete", seq : "", project : "p"]
  [id : "iwp-2", parent : "cwp-1", name : "Hoarding and gate", type : "IWP", discipline : "Civil", owner : "Marc Tremblay", budget : 20, status : "Constrained", seq : "", project : "p"]
  [id : "q", parent : "", name : "Pier", type : "Project", discipline : "", owner : "Luc Gagnon", budget : 90, status : "Closeout", seq : "", project : "q"]
acts-for-tests : [[id : "activity-pad", name : "Gravel pad", wbs : "iwp-1", start : "2027-04-05", finish : "2027-04-09", pct : 100]]
commits-for-tests : [[id : "commitment-01", title : "Gravel supply", wbs : "cwp-1", value : 48000, status : "Awarded"]]

#levels : "1.0's levels, each [its word, what it is]: the acronym is shown, the rest on hover"
levels : [["Project", "the whole job"], ["WBS", "work breakdown structure: an element of the work"], ["CWA", "construction work area: a piece of the site"], ["CWP", "construction work package: one discipline's scope in one area"], ["EWP", "engineering work package: the design a CWP needs"], ["PWP", "procurement work package: the materials a CWP needs"], ["IWP", "installation work package: one crew's week or two, released when its constraints are clear"], ["Task", "workface planning detail linked to its control activity; not another CPM activity"]]
level-note : [t | (levels find [l | l 1 = t] else ["", ""]) 2]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], nodes : [], acts : [], commits : [], projects : [], milestones : [], detail-count : 0, open : ["harbour-island"], find : "", visible-limit : 160, export-ready : false, record : "", log : [], note : "", others : [], link : ""

#first-open : "CORE's breakdown, its activities and commitments, and the project in view"
opened : [s e | all : "wbs" records, found : (all keep [n | n planningDetail != true]), a : "activities" records, c : "commitments" records, s .. [today := e today, view := (e project view-of), nodes := found, acts := a, commits := c, projects := ("projects" records), detail-count := ((all count) - (found count))]]

#the-tree : "a node's children in path-of-construction order (seq; none last), then by id; the roots are the nodes whose parent isn't shown"
seq-of : [n | if (n get "seq" = none or (n get "seq" = "")) [99, n seq]]
kids-of : [ns id | ns keep [n | n get "parent" = id] sort-by [n | [seq-of n, n id]]]
roots : [ns | ns keep [n | ns find [m | m id = (n get "parent")] = none] sort-by [n | [seq-of n, n id]]]
amount : [n | b : (n get "budget"), if (b = none or (b = "")) [0, b]]

#rolled-up : "a node's budget rolled up: what its children's roll up to, or its own when nothing under it carries a budget"
#scope-index : "Index children once per drawing, so a detailed breakdown does not scan every record at every recursive level. A budgetless detail does not replace the parent control-account budget."
index-of :
  ns |
  -- Planning detail has no independent cost: keep the master budget graph
  -- small even when the breakdown has hundreds of workface rows.
  master : (ns keep [n | n get "planningDetail" != true])
  by : ((master keep [n | (n get "parent" else "") != ""]) group [n | n parent])
  known : (master each [n | [n id, true]] from-pairs)
  rs : (master keep [n | p : (n get "parent" else ""), p = "" or (known has p = false)] sort-by [n | [seq-of n, n id]])
  walk : [n trail | if (n id is-in trail) [0, (k : (by get (n id) else []), t : (k total-of [c | walk [c, trail .. [n id]]]), if (k count = 0 or (t = 0)) [amount n, t])]]
  [records : ns, roots : rs, totals : (master each [n | [n id, walk [n, []]]] from-pairs)]
kids-indexed : [idx id | kids-of [idx records, id]]
rolled-indexed : [idx n | idx totals get (n id) else 0]
rolled : [ns n | rolled-indexed [index-of ns, n]]

#path : "the ids from a root down to a node's parent, for where a node sits"
path-of : [ns n | p : (ns find [m | m id = (n get "parent")]), if (p = none) [[], (path-of [ns, p]) .. [p name]]]

money : [n | if (n = none or (n = "")) ["—", n dollars]]
money-heading : [caption n | column [label caption, label (money n)] .. [class : "scope-stat"]]
formula-heading : [caption n p | column [label caption, label (money n) .. [formula : [kind : "wbs-rollup", project : p, record : "", value : n], hint : "Right-click or hold to edit this formula in Sprout"]] .. [class : "scope-stat"]]
budget-shown : [ns n | budget-indexed [index-of ns, n]]
budget-indexed : [idx n | r : rolled-indexed [idx, n], if (r = 0) [n get "budget", r]]
is-detail : [n | n get "planningDetail" = true]
budget-label : [idx n | if ((is-detail n) and (rolled-indexed [idx, n] = 0)) ["Included in parent", money (budget-indexed [idx, n])]]
control-of : [s n | s acts find [a | a id = (n get "control" else "")]]

#in-view : "the nodes of the project in view"
mine : [s | in-view [s nodes, s view]]

#found : "the nodes whose name, id, discipline, owner or status has the words typed (any case)"
found : [s | w : (s find small), mine s keep [n | ["name", "id", "discipline", "owner", "status", "type"] has-any [f | "{n get f else ""}" small includes w]]]

#a-change-is-saved : "a node's field changed in place, kept in CORE's records: its name can't be emptied, its budget and seq are numbers, its parent must be another node"
set-field :
  s id part v |
  n : (s nodes find [x | x id = id])
  num : v number
  a : control-of [s, n]
  outside : (if ((is-detail n) and (a != none) and (part is-in ["start", "finish"])) [v = "" or (v < (a start)) or (v > (a finish)) or (part = "start" and (v > (n finish))) or (part = "finish" and (v < (n start))), false])
  if ((is-detail n) and (part = "budget") and (num != 0))
    s .. [note := "Detail costs remain in the original control account. Allocate budget there, not to a duplicate workface."]
    if (outside)
      s .. [note := "Detail dates must stay within the linked control activity and in start-to-finish order."]
      set-normal [s, n, part, v, num]
set-normal :
  s n part v num |
  id : n id
  if (part = "name" and (v words count = 0))
    (s note := "A node needs a name.")
    (if ((part = "budget" or (part = "seq")) and (v != "") and (num = none))
      (s note := "{part capitalized} is a number.")
      (if (part = "parent" and (v != "") and (v = id or (s nodes find [x | x id = v] = none)))
        (s note := "The parent is another node's id.")
        (keep-node [s, n with [part, if ((part = "budget" or (part = "seq")) and (v != "")) [num, v]]])))
keep-node : [s r | "wbs" save r, s .. [nodes := held [s nodes, r], log := (if (s detail-count > 0) [[], ("wbs" history keep [h | h id = (r id)])]) .. [r], note := ""]]

fold-node : [s id | if (id is-in (s open)) [s .. [open := (s open keep [x | x != id])], s .. [open := s open .. [id]]]]

#open-one : "a node open on its own: its versions from the change log, and every other kind's records, for its links both ways"
show : [s id | kin : (if (s detail-count > 0) [[], (record-kinds keep [k | k != "wbs"] each [k | k records] fold [[], [a x | a .. x]])]), s .. [record := id, others := kin, log := (if (s detail-count > 0) [[], ("wbs" history keep [h | h id = id])]), note := "", link := ""]]
#link-one : "the id typed linked from the node (ring 3's link-refusal says why not); Take off unlinks one"
add-link : [s id | n : (s nodes find [x | x id = id]), other : (s link words join " "), why : link-refusal [s others .. (s nodes), n, other], if (why = "") [(keep-node [s, link-added [n, other]]) .. [link := ""], s .. [note := why]]]
take-off : [s id other | keep-node [s, link-taken-off [s nodes find [x | x id = id], other]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", (state view project := event is)
    "fold", fold-node [state, event id]
    "all", state .. [open := (if (event is = "open") [mine state each [n | n id], []]), visible-limit := 160]
    "find", state .. [find := event text, visible-limit := 160]
    "show-more", state .. [visible-limit := (state visible-limit + 160)]
    "prepare-export", state .. [export-ready := true]
    "show", show [state, event id]
    "back", state .. [record := "", log := [], others := [], link := "", note := ""]
    "link-text", (state link := event text)
    "link", add-link [state, event id]
    "take-off", take-off [state, event id, event link]
    "set", set-field [state, event id, event part, said event]
    any, state

#one-line : "A named WBS row; the adjacent roll-up is not the same as the recorded budget"
line : [s ns n depth | line-indexed [s, index-of ns, n, depth]]
line-indexed :
  s idx n depth |
  k : kids-indexed [idx, n id]
  a : (s acts keep [x | x get "wbs" = (n id)] count)
  expanded : (n id is-in (s open))
  status : (n get "status" else "")
  row [
    row [if (k count = 0 or (s find != "")) [label "" .. [class : "scope-toggle"], button [if (expanded) ["▾", "▸"], [on : "fold", id : n id]] .. [class : "scope-toggle", hint : "{if (expanded) ["Collapse", "Expand"]} {n name}"]], column [button [n name, [on : "show", id : n id]] .. [class : "scope-name", hint : "Open {n name}"], row [chip (n type) .. [hint : level-note (n type)], label (n id) .. [class : "scope-code"]]] .. [class : "scope-id"]] .. [class : "scope-work"]
    column [label (n get "owner" else "—"), label (n get "discipline" else "")] .. [class : "scope-owner"]
    label (budget-label [idx, n]) .. [class : "scope-money", formula : [kind : "wbs-rollup", project : n project, record : n id, value : (budget-indexed [idx, n])], hint : "WBS budget roll-up (CAD) · Right-click or hold to edit the formula"]
    column [if (status = "") [nothing, chip status .. [class : "scope-status"]], if (a = 0) [nothing, label "{a} activit{if (a = 1) ["y", "ies"]}" .. [class : "scope-code"]]] .. [class : "scope-state"]
  ] .. [class : "scope-item scope-depth-{if (depth > 6) [6, depth]}"]

#the-rows : "the tree as rows, each open node's children under it"
rows : [s ns n depth | rows-indexed [s, index-of ns, n, depth]]
rows-indexed : [s idx n depth | tree-nodes [s, idx, n, depth] each [x | line-indexed [s, idx, x node, x depth]]]
tree-nodes : [s idx n depth | [[node : n, depth : depth]] .. (if (n id is-in (s open)) [kids-indexed [idx, n id] fold [[], [x c | x .. (tree-nodes [s, idx, c, depth + 1])]], []])]

#one-node : "a node: where it sits, every field changed in place (level and status as buttons), what's under it, the activities that do it, the commitments against it, and its history"
one :
  s n |
  ns : s nodes
  idx : index-of ns
  k : kids-indexed [idx, n id]
  r : rolled-indexed [idx, n]
  control : control-of [s, n]
  gates : (s milestones keep [g | (g get "planningDetail" else false) and ((g wbs = (n id)) or (k has-any [c | c id = (g wbs)]))])
  ed : [l f kind | field-edit [l, n get f, [on : "set", id : n id, part : f], kind]]
  column
    row [button ["← Back to scope", [on : "back"]], if (is-detail n) [nothing, link ["scope-path.html?project={n project}&wbs={n id}", [label "Estimate against PATH"]]]] .. [class : "scope-back"]
    column [para ((path-of [ns, n]) join " › ") .. [class : "scope-kicker"], heading (n name), row [chip (n type) .. [hint : level-note (n type)], label (n id) .. [class : "scope-code"], chip (n get "status" else "")]] .. [class : "scope-header"]
    if (is-detail n) [box [label "Planning detail · included in master budget", para "No separate budget, crew demand, or independent CPM activity is added by this detail. Verify scope, progress and release through the controlling package."], row [money-heading ["Assigned budget", n get "budget"], money-heading ["WBS budget roll-up", budget-indexed [idx, n]]] .. [class : "scope-stats"]]
    heading "Package details" .. [class : "scope-section"]
    if (s note = "") [nothing, para (s note)]
    box [ed ["Name", "name", ""], choices ["Level", levels each [l | l 1], n type, [on : "set", id : n id, part : "type"]], ed ["Parent", "parent", ""], ed ["Discipline", "discipline", ""], ed ["Owner", "owner", ""], if (is-detail n) [label "Budget included in parent account", ed ["Budget", "budget", "number"]], pick ["Status", statuses s each [t | [t, t]], n get "status" else "", [on : "set", id : n id, part : "status"]], ed ["Path of construction", "seq", "number"], ed ["Planned start", "start", "date"], ed ["Planned finish", "finish", "date"], ed ["Notes", "notes", ""]]
    if (is-detail n)
      box
        label "Linked master schedule and detail window"
        if (control = none) [para "The control activity link is missing; this detail is not independently scheduled.", link ["schedule-studio.html?project={n project}&activity={control id}", [label (control name)]] .. [class : "v-button"]]
        if (control = none) [nothing, para "Master planned {control start ddmmmyyyy} to {control finish ddmmmyyyy} · {control pct}% master progress"]
        para "Detail baseline {n get "bstart" else "—" ddmmmyyyy} to {n get "bfinish" else "—" ddmmmyyyy} · {n get "fastest" else "—"}–{n get "slowest" else "—"} working-day planning range."
        para (n get "detailBasis" else "") .. [class : "quiet"]
        if ((n get "after" else "") = "") [nothing, para "Suggested review sequence follows {n after}; not a separate CPM relationship."]
      nothing
    if (gates count = 0) [nothing, box ([label "Planned detail review gates · {gates count}", para "Review dates inside the linked control activity, not independent CPM milestones or proof of acceptance." .. [class : "quiet"]] .. (gates each [g | row [label (g title), label (g date ddmmmyyyy), chip (if (g get "done" else false) ["Master complete", "Review due"])]]))]
    heading "Child packages" .. [class : "scope-section"]
    if (k count = 0) [para "Nothing under it." .. [class : "quiet"], column (k each [c | row [chip (c type) .. [hint : level-note (c type)], button [c name, [on : "show", id : c id]], label (budget-label [idx, c]) .. [class : "n"], chip (c get "status" else "")]])]
    heading "Activities" .. [class : "scope-section"]
    (a : (s acts keep [x | x get "wbs" = (n id)]), if (a count = 0) [para (if (is-detail n) ["No independent CPM activity; the linked master above controls the schedule.", "No activity does it yet."]) .. [class : "quiet"], column (a each [x | row [label (x id), label (x name), label "{x get "start" else "" ddmmmyyyy} to {x get "finish" else "" ddmmmyyyy}" .. [class : "quiet"], label "{x get "pct" else 0}%" .. [class : "n"]]])])
    heading "Commitments and invoices" .. [class : "scope-section"]
    (c : (s commits keep [x | x get "wbs" = (n id)]), if (c count = 0) [para "No commitment against it." .. [class : "quiet"], column (c each [x | row [label (x id), label (x get "title" else ""), label "Committed {money (x get "value")}" .. [class : "scope-money"], label "Invoiced {money (x get "invoiced")}" .. [class : "scope-money"], chip (x get "status" else "")]])])
    if (s detail-count > 0) [link ["scope-detail.html?project={n project}&show={n id}", [label "Explore linked work details, gates and sources"]], links-box [n, s others .. ns, s link, [x | if (ns keep [y | y id = (x id)] count > 0) [[on : "show", id : x id], nothing]]]]
    if (s detail-count > 0) [link ["atlas.html?project={n project}#rec=wbs/{n id}", [label "Full source history in CORE"]], history-view (history-of [s log, [name : "Name", type : "Level", parent : "Parent", discipline : "Discipline", owner : "Owner", budget : "Budget", status : "Status", seq : "Path of construction", start : "Planned start", finish : "Planned finish", notes : "Notes"]])]

#statuses : "the statuses CORE's nodes use (1.0 keeps no fixed list for them)"
statuses : [s | s nodes each [n | n get "status" else ""] keep [t | t != ""] unique]

#summary : "the breakdown of the project in view in a few figures, for the project's home: work areas, construction packages, installation packages, constrained ones"
summary : [s | m : mine s, i : (m keep [n | n type = "IWP"]), [[m keep [n | n type = "CWA"] count, "CWA"], [m keep [n | n type = "CWP"] count, "CWP"], [i count, "IWP"], [i keep [n | n status = "Constrained"] count, "constrained", late : true]]]

#budget-summary : "Compare like with like: project budget/forecast are recorded project figures, separate from the WBS roll-up. Package invoices are not project actual cost."
budget-summary : [s m | budget-summary-indexed [s, m, index-of m]]
project-rollup : [idx | idx roots total-of [n | rolled-indexed [idx, n]]]
budget-summary-indexed :
  s m idx |
  p : (s projects find [p | p id = (s view project)])
  total : project-rollup idx
  row ([if (p = none or (m count = 0)) [money-heading ["WBS budget roll-up", if (m count = 0) [none, total]], formula-heading ["WBS budget roll-up", total, p id]]] ..
    (if (p = none) [[], [money-heading ["Project budget", p get "budget"], money-heading ["Project forecast", p get "forecast"]]])) .. [class : "scope-stats"]

draw :
  s |
  if (s record != "")
    ((one [s, s nodes find [n | n id = (s record)]]) .. [class : "scope-app scope-detail"])
    (
      m : mine s
      i : (m keep [n | n type = "IWP"])
      held-up : (i keep [n | n status = "Constrained"] count)
      f : (if (s find = "") [[], found s])
      idx : index-of m
      visible : (if (s find != "") [f each [n | [node : n, depth : 0]], idx roots fold [[], [x n | x .. (tree-nodes [s, idx, n, 0])]]])
      shown : (visible take (s visible-limit))
      column [
        column [label "WORK BREAKDOWN STRUCTURE" .. [class : "scope-kicker"], heading title, para "Follow the budget from project to work package." .. [class : "quiet"], link ["scope-path.html?project={s view project}", [label "Time-phased estimate · Estimate"]]] .. [class : "scope-header"]
        if ((s detail-count > 0) and ((s view project) is-in ["ALL", "harbour-island"])) [link ["scope-detail.html?project={s view project}", [label "Detailed work planning · {s detail-count} records"]] .. [class : "v-button"], nothing]
        budget-summary-indexed [s, m, idx]
        para "CAD. WBS roll-ups use child budgets where available; they are not actual spend. Right-click or hold a calculated amount to try its formula in Sprout." .. [class : "scope-basis quiet"]
        row [heading "Work packages" .. [class : "scope-section"], label "{m count} control nodes" .. [class : "quiet"], if (held-up = 0) [nothing, chip "{held-up} IWP constrained" .. [class : "scope-status"]]] .. [class : "scope-list-head"]
        row [text-box [text : s find, on : [on : "find"], hint : "Find work by name, code or owner", live : true], if (s find = "") [nothing, button ["Clear search", [on : "find", text : ""]]], button ["Expand all", [on : "all", is : "open"]] .. [class : "scope-tree-tool"], button ["Collapse all", [on : "all", is : "fold"]] .. [class : "scope-tree-tool"], if (m count > 250 and (s export-ready = false)) [button ["Prepare CSV", [on : "prepare-export"]], csv-export ["wbs", table-indexed [m, idx]]]] .. [class : (if (s find = "") ["scope-tools", "scope-tools scope-searching"])]
        if (s find = "") [nothing, para "{f count} results" .. [class : "quiet"]]
        if ((s find != "" and (f count = 0)) or (m count = 0))
          (para (if (m count = 0) ["No work packages in this project.", "No matches. Try the package name, code, owner, discipline or status."]) .. [class : "scope-empty"])
          (column ([row [label "Work breakdown", label "Owner / discipline", label "WBS budget (CAD)", label "Status"] .. [class : "scope-columns"]] .. (shown each [x | line-indexed [s, idx, x node, x depth]])) .. [class : "scope-ledger"])
        if (visible count > (shown count)) [row [label "Showing {shown count} of {visible count} rows", button ["Show 160 more", [on : "show-more"]]], nothing]
      ] .. [class : "scope-app"]
    )

#the-table : "the nodes of the project in view, as a CSV file is drawn from them, each with its budget rolled up from what's under it"
table : [s | m : mine s, table-indexed [m, index-of m]]
table-indexed : [m idx | [records : m, columns : [[field : "id", label : "Id", lock : true], [field : "name", label : "Name", lock : true], [field : "type", label : "Level", lock : true], [field : "parent", label : "Parent", lock : true], [field : "discipline", label : "Discipline", lock : true], [field : "owner", label : "Owner", lock : true], [field : "status", label : "Status", lock : true], [field : "budget", label : "Budget", kind : "number", lock : true], [label : "Rolled up", step : [n | rolled-indexed [idx, n]]], [field : "control", label : "Master activity", lock : true], [field : "start", label : "Detail planned start", lock : true], [field : "finish", label : "Detail planned finish", lock : true]], what : ["node", "nodes"], on : [on : "set"]]]

#tests-run-the-update : "the tree, rolled-up budgets, find, folding, and a field changed (and refused) through the update"
tests :
  roots examples each [n | n id] = ["p", "q"]
  kids-of [examples, "p"] each [n | n id] = ["p.1", "p.2"]
  rolled [examples, examples 1] = 670
  rolled [examples, examples 2] = 600
  path-of [examples, examples 6] = ["Tower", "Early works", "Compound", "Compound civil"]
  (rows [start .. [open := ["p"]], examples, examples 1, 0]) count = 3
  (rows [start .. [open := ["p", "p.1", "cwa-1", "cwp-1"]], examples, examples 1, 0]) count = 7
  (update [start .. [nodes := examples], [on : "fold", id : "p"]]) open last = "p"
  (update [start .. [nodes := examples, open := ["p"]], [on : "fold", id : "p"]]) open count = 0
  found (start .. [nodes := examples, find := "HOARD"]) each [n | n id] = ["iwp-2"]
  (update [start .. [nodes := examples], [on : "set", id : "iwp-2", part : "status", is : "Released"]]) nodes 7 status = "Released"
  (update [start .. [nodes := examples], [on : "set", id : "iwp-2", part : "budget", text : "25"]]) nodes 7 budget = 25
  (update [start .. [nodes := examples], [on : "set", id : "iwp-2", part : "budget", text : "lots"]]) note = "Budget is a number."
  (update [start .. [nodes := examples], [on : "set", id : "iwp-2", part : "name", text : " "]]) note = "A node needs a name."
  (update [start .. [nodes := examples], [on : "set", id : "iwp-2", part : "parent", text : "nowhere"]]) note = "The parent is another node's id."
  (draw (start .. [nodes := examples])) class = "scope-app"
  (budget-summary [start, examples]) 1 2 text = "$760.00"
  money 50 = "$50.00"
  (draw (start .. [nodes := examples, acts := acts-for-tests, commits := commits-for-tests, record := "cwp-1"])) tag = "column"
  summary (start .. [nodes := examples]) each [f | f 1] = [1, 1, 2, 1]
  (s : update [start .. [nodes := examples, link := "activity-pad", others := acts-for-tests], [on : "link", id : "cwp-1"]], [(s nodes find [n | n id = "cwp-1"]) links, linked-from [s nodes, "activity-pad"] each [n | n id], (update [s, [on : "take-off", id : "cwp-1", link : "activity-pad"]]) nodes find [n | n id = "cwp-1"] get "links"]) = ["activity-pad", ["cwp-1"], ""]
  (c : table (start .. [nodes := examples]), [c records count, (csv-export ["wbs", c]) rows 1 cells 9 v]) = [8, 670]
