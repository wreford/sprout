title : "Schedule"

kind : "app"

requires : ["save", "later", "apps"]

about : "Schedule, 1.0's Gantt and its Interactive Planning in one app: the activities of the project in view (CORE's own records), worked out by ring 3's schedule core (the forward and backward pass, as PATH does), drawn as bars over a date axis. Enable Edit dates to drag a bar to move it or its end to change its working days: the change is saved as this app's own event (the loop, the change log) and what follows it moves at once. Each bar shows its baseline and the variance in days, its float, whether it's critical, and the P50 to P80 finish from PATH's Monte Carlo runs. Opened on an area (a bar of Portfolio schedule), only its activities show, until All areas. Pull plan: notes per trade on a wall of weeks, dragged into place, a constraint marked, then committed into activities. The project's home draws its chart: the people on site by week for the twelve weeks ahead, from the activities' sizes."

view-for-tests : [project : "harbour-island", projects : [[id : "harbour-island", title : "Harbour Island", portfolio : ""]], portfolios : []]

#examples-are-cores : "three of CORE's activities (data.js) as the store gives them, their links trimmed to these three and a baseline on the last: a done one, one started, one that waits for both, and a milestone after it"
examples :
  [id : "activity-pad", project : "harbour-island", name : "Gravel pad", start : "2027-04-06", finish : "2027-04-13", pct : 100, crew : "site crew", after : "", bstart : "2027-04-06", bfinish : "2027-04-13"]
  [id : "activity-wash", project : "harbour-island", name : "Washroom trailer and portable toilets", start : "2027-04-19", finish : "2027-04-20", pct : 20, crew : "site crew", after : "activity-pad", bstart : "2027-04-19", bfinish : "2027-04-20"]
  [id : "activity-power", project : "harbour-island", name : "Temporary power and propane", start : "2027-04-21", finish : "2027-04-23", pct : 0, crew : "electrician", after : "activity-pad, activity-wash", bstart : "2027-04-19", bfinish : "2027-04-21"]
  [id : "activity-inspect", project : "harbour-island", name : "Inspection, site offices", start : "2027-04-26", finish : "2027-04-26", pct : 0, crew : "", after : "activity-power", bstart : "2027-04-26", bfinish : "2027-04-26"]

start :
  loading : false, load-refs : [], load-ks : [], load-step : 0
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], acts : [], open : [], begin : [], who : "", sel : "", note : "", nodes : [], components : [], requirements : [], scope-nodes : [], selected-context : [], area : ""
  zoom : "month", only : "all", tab : "gantt", gen : 0, odds : [], ran : false, menu : false, key : false, trace-more : false, logic-more : false
  plan : [rows : [], finish : "", base : ""]
  wall : [notes : [], trade : "", text : "", days : "5", picked : "", weeks : 8, confirm : []]
  iap : []

#field-or : "a record's field, or d when it hasn't one or it's empty"
field-or : [a k d | v : (a get k), if (v = none or (v = "")) [d, v]]

#working-days : "an activity's working days, as 1.0's engine counts them (PATH's rule): from its start to its finish on the weekdays calendar, 1 at least; 0 for a milestone (one day, no crew)"
days-of : [a | if (milestone-of a) [0, weekdays index (a finish) - (weekdays index (a start)) + 1 max 1]]

#a-length : "an activity with a new length in working days: its start kept, its finish moved to match"
with-days : [a n | if (started-of a) [if (a has "remaining-days") [a .. [remaining-days := n], a .. [remaining-days : n]], a .. [finish := (weekdays add [a start, n - 1 max 0])]]]

#links : "the ids an activity's after or with names (with commas), only those ids has (a lookup made once, each id : true)"
links-of : [activity field ids | written : field-or [activity, field, ""], (written words join "") split "," keep [link | ids has link]]

#as-the-engine-reads-them : "the activities as the schedule's core takes them (PATH's rule): days, percent done, fastest and slowest when both are given, after and with, and held-until, the latest day an open item holding it clears"
network-of : [acts today items |
  ids : (acts each [activity | [activity id, true]] from-pairs)
  range : [a | if (field-or [a, "fastest", ""] != "" and (field-or [a, "slowest", ""] != "")) [[low : a fastest, high : a slowest], []]]
  held : [a | items keep [i | i date != "" and (i holds keep [h | h = (a id)] count > 0)] fold ["", [m i | if (i date > m) [i date, m]]]]
  network [acts each [a | [id : a id, start : (actual-start-of a), days : (actual-days-of a), milestone : ((a get "activity-type" else "") = "Milestone"), started : (started-of a), retained : ((a get "progress-mode" else "") = "Retained logic" and ((a get "actual-start" else "") != "") and ((a get "actual-start" else "") <= today)), remaining-days : (a get "remaining-days" else ""), done : field-or [a, "pct", 0], after : links-of [a, "after", ids], with : links-of [a, "with", ids], finish-after : links-of [a, "finish-after", ids], finish-with : links-of [a, "finish-with", ids], lag : (a get "lag" else []), not-before : (a get "not-before" else ""), finish-by : (a get "finish-by" else ""), held-until : held a] .. (range a)], weekdays, today]
]

#the-plan : "the activities in view worked out: each one's dates by the forward pass (no sooner than its own start, nor than what it waits for), its float and whether it's critical by the backward pass, its baseline and the variance (working days its finish is past the baseline's), the working days its logic pushed it past its own start (pushed), and its links to those in view; earliest first"
plan-of :
  mine today items |
  net : network-of [mine, today, items]
  sch : schedule net
  by : (mine group [a | a id])
  ids : (mine each [activity | [activity id, true]] from-pairs)
  wd : [d | weekdays index d]
  rows : (sch activities count times [k |
    r : (sch activities k), a : (by get (r id) 1)
    bs : field-or [a, "bstart", a start], bf : field-or [a, "bfinish", a finish]
    was : (weekdays date-at (net acts k start))
    [id : r id, name : a name, project : a project, crew : field-or [a, "crew", ""], wbs : field-or [a, "wbs", ""], start : r start, finish : r finish, was : was, bstart : bs, bfinish : bf, late-start : r late-start, late-finish : r late-finish, days : r days, remaining : r remaining, retained : r retained, resume : r resume, logic-at : r logic-at, logic-days : r logic-days, started : (started-of a), float : r float, critical : (r critical and (field-or [a, "pct", 0] < 100)), milestone : (r days = 0), pct : field-or [a, "pct", 0], pushed : (r logic-at - (net acts k start) max 0), variance : (wd (r finish) - (wd bf)), after : (links-of [a, "after", ids] each [x | [x, "fs"]]) .. (links-of [a, "with", ids] each [x | [x, "ss"]]) .. (links-of [a, "finish-after", ids] each [x | [x, "ff"]]) .. (links-of [a, "finish-with", ids] each [x | [x, "sf"]]), constraint : field-or [a, "constraint", ""], p50 : "", p80 : "", chance : 0]
  ])
  base : (rows fold ["", [m r | if (r bfinish > m) [r bfinish, m]]])
  [rows : (rows sort [x y | if (x start = (y start)) [x finish < (y finish), x start < (y start)]]), finish : sch finish, base : base]

#planned : "the plan worked out again for the activities in view, and PATH's runs asked for in the background (odds), the newer asking replacing an older"
planned :
  s |
  mine : (in-view [s acts, s view] each [a | a .. [length : days-of a]])
  g : (s gen + 1)
  t : (if (mine count = 0) [s .. [gen := g, ran := false, odds := [], plan := start plan], s .. [gen := g, ran := false, odds := [], plan := plan-of [mine, s today, s open]]])
  (go : [on : "odds", gen : g] later, t)

#scope-lookup : "Only the WBS IDs directly assigned to scheduled activities and their exact parent chain, read in batches through the common store. In fixture/pure contexts without related, the same ancestor closure operates on the provided rows."
scope-lookup : [nodes ids |
  gather : [wanted kept depth |
    if (wanted count = 0 or (depth >= 64)) [kept, (got : (try ["wbs" related [ids : wanted]]), selected : (if ((got get "ok") = none) [nodes keep [n | (n id) is-in wanted], got ok]), seen : (kept .. selected each [n | n id]), parents : (selected each [n | n get "parent" else ""] keep [p | p != "" and (p is-in seen = false)] unique), gather [parents, kept .. selected, depth + 1])]
  ]
  gather [ids unique, [], 0]
]

#first-open : "CORE's activities, the open items holding them, the WBS (its areas), today, who and the project in view"
opened : [s e | found : "activities" records, g : (s gen + 1), go : [on : "load-scope", gen : g] later, s .. [loading := true, gen := g, today := e today, who := e who, begin := e, view := (e project view-of), acts := found, open := [], plan := start plan, ran := false, odds := [], sel := "", selected-context := [], load-step := 0, load-ks := [], load-refs := []]]

-- Exact candidates are selected in SQLite, then the same native hold resolver
-- verifies links. The host already deduplicates reference IDs with a Set; do not
-- run Sprout unique (quadratic) over all component/requirement IDs first.
-- One read per event keeps startup out of the 5s turn limit.
near-records : [kind refs | if (refs count = 0) [[], (got : (try [kind related [references : refs, holding : (kind = "wbs")]]), if ((got get "ok") = none) [kind records, got ok])]]
load-scope : [s e |
  if (e gen != (s gen)) [s, (
    ws : (s acts each [a | a get "wbs" else ""] keep [w | w != ""] unique), refs : hold-scope-refs (s acts)
    scope : scope-lookup [[], ws]
    cs : near-records ["components", refs]
    go : [on : "load-requirements", gen : s gen] later
    s .. [nodes := scope, scope-nodes := scope, components := cs, load-refs := (hold-extend-refs [refs, cs])]
  )]
]
load-requirements : [s e |
  if (e gen != (s gen)) [s, (
    qs : near-records ["requirements", s load-refs]
    go : [on : "load-hold-kind", gen : s gen] later
    s .. [requirements := qs, load-refs := (hold-extend-refs [s load-refs, qs]), load-ks := [components : s components, requirements : qs], load-step := 1]
  )]
]
load-hold-kind : [s e |
  if (e gen != (s gen)) [s, (
    k : s load-step
    if (k > (holding-kinds count)) [
      (t : planned (s .. [loading := false, open := (open-items [s load-ks, s acts]), iap := "iap-proposals" records, load-ks := [], load-refs := []]), if (t sel = "") [t, selected [t, t sel]])
      (kind : holding-kinds k, rows : near-records [kind, s load-refs], ks : (s load-ks with [kind, rows]), go : [on : "load-hold-kind", gen : s gen] later, s .. [load-ks := ks, load-step := (k + 1)])
    ]
  )]
]


#an-area : "an id shown (?show=, as Portfolio schedule's bars open it): an area of the project (a WBS node) draws only the activities under it, until All areas; an activity is picked, as a tap picks it"

show-of : [s id | local : (s nodes keep [n | n id = id]), ns : (if (local count > 0) [local, (try ["wbs" related [ids : [id]]] get "ok" else [])]), if (ns count > 0) [s .. [area := id, sel := "", selected-context := [], menu := false, trace-more := false], if (act-of [s, id] = none) [s, selected [s, id]]]]
area-name : [s | found : (s nodes keep [n | n id = (s area)]), if (found count = 0) ["", found 1 get "name" else (s area)]]

#odds-from-path : "Each activity’s P50/P80 and criticality from the same native schedule network, risk placement, hold inputs and PATH’s first dice (500 runs); no second full PATH page opening. An asking from an older plan is let go."
odds-in : [s e | if (e gen != (s gen)) [s, (mine : (in-view [s acts, s view] each [a | a .. [length : days-of a]]), if (mine count = 0) [s, (net : hedge [network-of [mine, s today, s open], risks-in [in-view ["risks" records, s view], mine], [base : 0, per-day : 0, planned : s today]], o : odds-of [activity-odds [net acts, net risks, 500, draws 7], net acts, net calendar], s .. [ran := true, odds := (net ids count times [k | [net ids k, o k]]) from-pairs])])]]

act-of : [s id | found : (s acts keep [x | x id = id]), if (found count = 0) [none, found 1]]
row-of : [s id | found : (s plan rows keep [x | x id = id]), if (found count = 0) [none, found 1]]
plural : [n | if (n = 1 or (n = -1)) ["", "s"]]

#moved-to : "an activity dragged by d calendar days on the Gantt: by its end (part \"end\"), its finish moves and so its working days (1 at least), its start kept; else its start moves (to the next working day when that's a weekend or a holiday) and its length is kept. r is its row: where the schedule has it now"
moved-to :
  a r part d |
  if (part = "end" and (r days > 0))
    (f : (r finish day-number + d date), a .. [start := r start, finish := (weekdays add [r start, weekdays working-days [r start, f] max 1 - 1])])
    (s0 : (r start day-number + d date), st : (if (weekdays is-working s0) [s0, weekdays add [s0, 1]]), a .. [start := st, finish := (if (r days = 0) [st, weekdays add [st, r days - 1]])])

#a-drag : "a bar let go: the activity saved with its new dates (the app's own event, so the loop keeps it and the change log names who), the plan worked out again at once, and what it pushed said: each activity after it whose dates moved. A done one stays where it was"
dragged :
  s e |
  a : act-of [s, e id], r : row-of [s, e id]
  if (a = none or (r = none) or (e days = 0))
    s
    if (r pct >= 100) [s .. [note := "{a name} is done: it stays where it was."], if (r started and (e part != "end")) [s .. [note := "{a name} has started: it runs on from today. Drag its end to change remaining days."], if (r started and (r milestone = false)) [(f : (r finish day-number + (e days) date), shifted [s, a, with-days [a, weekdays working-days [if (r retained) [r resume, s today], f] max 1]]), shifted [s, a, moved-to [a, r, e part, e days]]]]]

#shifted : "an activity saved with new dates and the plan worked out again; the note says where it went and what moved with it"
shifted :
  s a b |
  saved : ("activities" save b)
  t : planned (s .. [acts := held [s acts, b]])
  before : ((s plan rows each [y | [y id, y]]) from-pairs)
  moved : (t plan rows keep [x | y : (before get (x id)), x id != (a id) and (y != none) and ((y start != (x start)) or (y finish != (x finish)))])
  r : row-of [t, a id]
  t .. [note := "{a name}: {r start ddmmmyyyy} to {r finish ddmmmyyyy}, {r days} working day{plural (r days)}.{if (moved count = 0) ["", " Moved with it: {moved each [x | x name] join ", "}."]}"]

#a-new-length : "working days typed for the activity picked: its finish moves to match; a whole number of 1 or more, or nothing changes"
change-days :
  s id text |
  n : text number
  a : act-of [s, id]
  if (a = none or (n = none) or (n < 1) or (n != (n floor)))
    s .. [note := "Working days are a whole number, 1 or more: \"{text}\" isn't one. Example: 5."]
    if (field-or [a, "pct", 0] >= 100) [s .. [note := "{a name} is done: it stays where it was."], if (days-of a = 0) [s .. [note := "{a name} is a milestone: move its date instead."], shifted [s, a, with-days [a, n]]]]

#a-step : "the sheet's steppers: an activity moved by n working days (its length kept), or its working days changed by n (its start kept, 1 at least); a done one stays, a started one only changes its days"
stepped :
  s e |
  a : act-of [s, e id], r : row-of [s, e id]
  if (a = none or (r = none))
    s
    if (r pct >= 100) [s .. [note := "{a name} is done: it stays where it was."], if (e part = "end") [if (r remaining + (e n) < 1) [s .. [note := "{a name}: 1 working day is the least."], shifted [s, a, with-days [if (r started) [a, a .. [start := r start]], r remaining + (e n)]]], if (r started) [s .. [note := "{a name} has started: it runs on from today. Change its days instead."], (st : (weekdays add [r start, e n]), shifted [s, a, a .. [start := st, finish := (weekdays add [st, r days - 1 max 0])]])]]]

#pull-planning : "Interactive planning (1.0's plan.html, the room's wall): notes per trade on a wall of weeks from this week's Monday, each a piece of work and its working days, dragged to the week and trade it belongs in, a constraint marked on any (what must clear first), then committed: each note becomes an activity of the project in view, starting the Monday of its week (the next working day when that's a holiday), after the trade's note before it, its baseline the same dates"
week-start : [s k | monday-of (s today) day-number + (k - 1 * 7) date]
trades-of : [s | cs : (in-view [s acts, s view] each [a | field-or [a, "crew", ""]]) .. ((s wall notes each [n | n trade]) keep [c | c != ""] unique), if (cs count = 0) [["site crew"], cs]]
note-of : [s id | found : (s wall notes keep [n | n id = id]), if (found count = 0) [none, found 1]]
with-note : [s id f | s .. [wall := s wall .. [notes := (s wall notes each [n | if (n id = id) [f n, n]])]]]

#a-note : "a note added to the wall, in the first week: its words and its working days (a whole number, 1 or more), for the trade chosen"
add-note :
  s |
  w : s wall, n : (w days number), tr : (if (w trade = "") [trades-of s 1, w trade])
  if (w text words count = 0)
    s .. [note := "Write the work on the note first (as: Form and pour the pad)."]
    if (n = none or (n < 1) or (n != (n floor))) [s .. [note := "Working days are a whole number, 1 or more: \"{w days}\" isn't one. Example: 5."], s .. [note := "", wall := w .. [text := "", notes := w notes .. [[id : ("note" next-id (w notes each [x | x id])), trade : tr, text : (w text words join " "), week : 1, days : n, constraint : ""]]]]]

#crew-proposals : "IAP proposals are source records, not schedule edits. Only a planner places one into the draft wall; its source stays pending until the confirmed commit saves both."
proposal-week : [s r | ks : ((s wall weeks times [k | k]) keep [k | (week-start [s, k]) = (r date)]), if (ks count = 0) [0, ks 1]]
pending-proposals : [s | s iap keep [r | r project = (s view project) and (r status = "pending") and (proposal-week [s, r] > 0)]]
proposal-notes : [s | s wall notes keep [n | (n get "proposal") != none]]
accept-proposal :
  s id |
  p : (pending-proposals s find [r | r id = id])
  if (p = none)
    s .. [note := "Proposal is unavailable for this project and wall. Refresh the room."]
    if ((proposal-notes s keep [n | n proposal = id] count) > 0)
      s .. [note := "This proposal is already on the draft wall."]
      (w : s wall, n : [id : ("note" next-id (w notes each [x | x id])), trade : p trade, text : p text, week : (proposal-week [s, p]), days : p days, constraint : p constraint, proposal : p id, project : p project, proposer : p proposer, source-proposal : p], s .. [tab := "wall", note := "Proposal added to the draft wall. Review its position and constraints before committing.", wall := w .. [notes := w notes .. [n], confirm := []]])
room-link : [s | "iap-room.html?project={s view project}&week={week-start [s, 1]}"]
room-panel :
  s |
  rs : pending-proposals s
  box
    row [label "Crew room · same browser", link [room-link s, [label "Open / join room"]], button ["Refresh proposals", [on : "refresh-iap"]]] .. [class : "sched-room-head"]
    para "Proposals are drafts. Open the room in a new tab to retain this wall; review before committing." .. [class : "quiet"]
    if (rs count = 0) [para "No pending proposals for these eight weeks." .. [class : "quiet"], column (rs each [p | row [label "{p trade} · {p proposer} · Room {p room}", para "{p text} · {p days}d · {p date ddmmmyyyy}{if (p constraint = "") ["", " · {p constraint}"]}", if ((proposal-notes s keep [n | n proposal = (p id)] count) > 0) [chip "On draft wall", button ["Add to wall", [on : "accept-iap", id : p id]]]]])]
planner-needed : [s | (proposal-notes s count) > 0 and (s who words count = 0)]
name-planner : [s n | name : (n words join " "), if (name = "") [s, s .. [who := ((name split "" take 80) join ""), wall := s wall .. [confirm := []], note := "Planner named. Review the wall before confirming."]]]
confirm-ready : [s | (planner-needed s = false) and (s wall notes count > 0) and (s wall notes = (s wall confirm))]
request-commit : [s | if (planner-needed s) [s .. [note := "Enter your name before reviewing a crew proposal commit.", wall := s wall .. [confirm := []]], if ((project-for (s view)) = "" or (s wall notes count = 0)) [s .. [note := "Pick a project and add at least one note before committing."], s .. [wall := s wall .. [confirm := (s wall notes)], note := "Review: this creates {s wall notes count} activities in the selected project. Confirm to save, or cancel to keep editing."]]]]
#commit : "the notes on the wall committed into activities of the project in view (one turn: each saved, the change log naming who), in week order, each after the one before it in its trade; then the wall is cleared and the Gantt shows them"
commit :
  s |
  if (planner-needed s)
    s .. [note := "Enter your name before committing crew proposals."]
    if (confirm-ready s) [if ((proposal-notes s count) = 0) [commit-with [s, []], commit-with [s .. [acts := "activities" records], "iap-proposals" records]], s .. [note := "Review and confirm the current wall before committing."]]
commit-with :
  s fresh |
  todo : (s wall notes sort [x y | if (x week = (y week)) [x id < (y id), x week < (y week)]])
  p : project-for (s view)
  if (todo count = 0 or (p = "") or (planner-needed s))
    s .. [note := (if (planner-needed s) ["Enter your name before committing crew proposals.", if (p = "") ["Pick a project first: committed notes become its activities.", "Nothing on the wall to commit: add a note first."]])]
    (invalid : (proposal-notes s keep [n | (fresh keep [r | r id = (n proposal) and (r project = p) and (r status = "pending") and (r = (n source-proposal))]) count != 1]), if (invalid count > 0)
      s .. [note := "A crew proposal changed or was already committed. Remove that note, refresh proposals and review again.", wall := s wall .. [confirm := []]]
      (made : notes-as-activities [s, todo, p], saved : (made each [a | "activities" save a]), done : (todo count times [i | n : todo i, if ((n get "proposal") = none) [none, (r : (fresh find [q | q id = (n proposal)]), changed : r .. [status := "committed", activity := (made i id), committed-by := s who], "iap-proposals" save changed, changed)]]), t : planned (s .. [iap := (s iap each [r | c : (done find [q | q != none and ((q get "id") = (r id))]), if (c = none) [r, c]]), acts := s acts .. made, tab := "gantt", wall := s wall .. [notes := [], picked := "", confirm := []]]), t .. [note := "Committed {made count} note{plural (made count)} as activities: {made each [a | a name] join ", "}."]))

notes-as-activities :
  s todo p |
  ids : (s acts each [a | a id])
  todo fold [[], [acc n |
    k : ("activity" next-id (ids .. (acc each [a | a id])))
    st0 : week-start [s, n week], st : (if (weekdays is-working st0) [st0, weekdays add [st0, 1]])
    prev : (acc keep [a | a crew = (n trade)])
    fin : (weekdays add [st, n days - 1])
    acc .. [[id : k, project : p, name : n text, start : st, finish : fin, pct : 0, crew : n trade, wbs : "", after : (if (prev count = 0) ["", prev last id]), with : "", fastest : "", slowest : "", bstart : st, bfinish : fin, constraint : n constraint, owner : s who]]
  ]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "load-scope", load-scope [state, event]
    "load-requirements", load-requirements [state, event]
    "load-hold-kind", load-hold-kind [state, event]
    "project", (t : (state .. [view := state view .. [project := event is], odds := [], ran := false, sel := "", selected-context := [], wall := state wall .. [notes := (state wall notes keep [n | (n get "proposal") = none]), picked := "", confirm := []]]), if (state loading) [t, planned t])
    "odds", odds-in [state, event]
    "zoom", state .. [zoom := event is, menu := false]
    "only", state .. [only := event is, menu := false]
    "show", show-of [state, event id]
    "all-areas", state .. [area := ""]
    "tab", state .. [tab := event is, note := ""]
    "pick", if (state sel = (event id)) [state .. [sel := "", selected-context := [], note := "", trace-more := false], selected [state, event id]]
    "trace-more", state .. [trace-more := (state trace-more = false)]
    "logic-more", state .. [logic-more := (state logic-more = false)]
    "logic-pick", selected [state .. [area := "", only := "all", tab := "gantt"], event id]
    "drag", dragged [state, event]
    "days", change-days [state, event id, event text]
    "step", stepped [state, event]
    "menu", state .. [menu := (state menu = false)]
    "key", state .. [key := (state key = false), menu := false]
    "note-text", state .. [wall := state wall .. [text := event text]]
    "note-days", state .. [wall := state wall .. [days := event text]]
    "note-trade", state .. [wall := state wall .. [trade := event is]]
    "add-note", add-note state
    "place", with-note [state, event id, [n | n .. [week := event week, trade := event trade]]] .. [note := ""]
    "pick-note", state .. [wall := state wall .. [picked := (if (state wall picked = (event id)) ["", event id])]]
    "constraint", with-note [state, state wall picked, [n | n .. [constraint := (event text words join " ")]]]
    "remove-note", state .. [wall := state wall .. [notes := (state wall notes keep [n | n id != (state wall picked)]), picked := ""]]
    "planner-name", name-planner [state, event text]
    "refresh-iap", state .. [iap := "iap-proposals" records, note := "Crew proposals refreshed."]
    "accept-iap", accept-proposal [state, event id]
    "commit", request-commit state
    "cancel-commit", state .. [wall := state wall .. [confirm := []], note := "Review the draft wall."]
    "confirm-commit", commit state
    any, state

#shown : "the rows the Gantt draws: all, or the look-ahead (not done, working in the next three weeks), of the area shown or every one, with PATH's P50, P80 and how often critical once the runs are in"
shown : [s |
  ahead : (s today day-number + 21 date)
  inside : (if (s area = "") [[], (relevant : (if (s scope-nodes count = 0) [wbs-ancestor-closure [s nodes, (s acts each [a | a get "wbs" else ""])], s scope-nodes]), wbs-subtree-ids [relevant, s area])])
  mine : (if (s area = "") [s plan rows, s plan rows keep [r | act-of [s, r id] get "wbs" else "" is-in inside]])
  rs : (if (s only = "ahead") [mine keep [r | r pct < 100 and (r start <= ahead) and (r finish >= (s today))], mine])
  rs each [r | o : (if (s ran) [s odds get (r id), none]), if (o = none or (r pct >= 100)) [r, r .. [p50 := o p50, p80 := o p80, chance := o critical]]]
]

#package-lineage : "Follow only the selected activity's WBS parent chain, with a cycle and depth guard. The former inverse subtree scan was quadratic with thousands of work-detail records and exceeded the five-second UI budget."
package-lineage : [nodes p id seen |
  if (id = "" or (id is-in seen) or (seen count >= 64)) [[], (
    n : (nodes find [q | (q id) = id and ((q get "project") = p)])
    if (n = none) [[], (rest : package-lineage [nodes, p, field-or [n, "parent", ""], seen .. [id]], rest .. (if ((n get "type") is-in ["IWP", "CWP"]) [[n], []]))]
  )]
]

#activity-context : "Native links only. A selection reads exact relation candidates from the shared store; the draw uses the small result, not thousands of unrelated records."
touches-activity : [q a ids |
  named : (link-ids q) .. ((["wbs", "cwp", "pwp"] each [k | field-or [q, k, ""]]) keep [k | k != ""])
  w : field-or [a, "wbs", ""]
  (q get "project") = (a project) and (((a id) is-in named) or (w != "" and (w is-in (named .. [q id]))) or ((link-ids q) has-any [id | ids has id]))
]

context-of : [s a queried |
  p : a project
  w : field-or [a, "wbs", ""]
  candidates : (if (queried) [("components" related [references : [a id]]), s components])
  mapped : (candidates keep [c | (c get "project") = p and ((c get "activity") = (a id))])
  ids : ((mapped each [c | [c id, true]]) from-pairs)
  refs : (([a id, w] .. (mapped each [c | c id])) keep [id | id != ""] unique)
  near : (if (queried) [("requirements" related [references : refs]), s requirements])
  packages : package-lineage [(if (s scope-nodes count = 0) [s nodes, s scope-nodes]), p, w, []]
  qs : (near keep [q | touches-activity [q, a, ids]])
  [id : a id, mapped : mapped count, packages : packages, qs : (qs each [q | [id : q id]])]
]

selected : [s id | a : act-of [s, id], if (a = none) [s, (got : (try [context-of [s, a, true]]), ctx : (if ((got get "ok") = none) [context-of [s, a, false], got ok]), s .. [sel := id, selected-context := ctx, note := "", trace-more := false, logic-more := false])]]

activity-context : [s r |
  a : act-of [s, r id]
  p : a project
  ctx : (if ((s selected-context get "id" else "") = (a id)) [s selected-context, context-of [s, a, false]])
  mapped : ctx mapped
  packages : ctx packages
  qs : ctx qs
  trace-links : (qs each [q | link [(if (p = "harbour-island") ["requirements.html?show={q id}", "atlas.html?project={p}#rec=requirements/{q id}"]), [label "TRACE · {q id}"]] .. [class : "v-button"]])
  row ([
    if (mapped = 0) [nothing, link ["site-path.html?project={p}&date={s today}&activity={a id}&from=path", [label "SITE · geometry"]] .. [class : "v-button"]]
  ] .. (packages each [n | link ["pack.html?project={p}&type={n type}&show={n id}", [label "PACK · {n name}"]] .. [class : "v-button"]]) .. (if (qs count <= 1) [trace-links, [button [(if (s trace-more) ["TRACE · close", "TRACE · {qs count}"]), [on : "trace-more"]]]]) .. [
    link ["pulse-path.html?project={p}&activity={a id}", [label "PULSE · timeline"]] .. [class : "v-button"]
  ] .. (if (qs count > 1 and (s trace-more)) [trace-links, []])) .. [class : "sched-context"]
]

#logic-rows : "Exact relationship direction, type and signed working-day lag. Read the successor's lag field for either incoming or outgoing edges. No extra records or schedule edits."
logic-rows : [s r |
  label-of : [kind | kind match ["fs", "FS", "ss", "SS", "ff", "FF", "sf", "SF", any, kind]]
  edge : [successor predecessor target kind direction |
    a : (act-of [s, successor]), target-row : (row-of [s, target])
    lags : (field-or [a, "lag", []]), lag : (lags get predecessor else 0)
    [id : target, name : (if (target-row = none) [target, target-row name]), kind : (label-of kind), lag : lag, direction : direction]
  ]
  incoming : (r after each [l | edge [r id, l 1, l 1, l 2, "Predecessor"]])
  outgoing : (s plan rows each [x | x after keep [l | l 1 = (r id)] each [l | edge [x id, r id, x id, l 2, "Successor"]]] fold [[], [acc ls | acc .. ls]])
  incoming .. outgoing
]
logic-panel : [s r |
  edges : logic-rows [s, r]
  if (edges count = 0) [nothing, column ([button [(if (s logic-more) ["Hide dependency details", "Inspect {edges count} dependencies"]), [on : "logic-more"]]] .. (if (s logic-more) [edges each [e | button ["{e direction} · {e kind}{if (e lag = 0) ["", " · {if (e lag > 0) ["+", ""]}{e lag} wd"]} · {e name}", [on : "logic-pick", id : e id]]], []])) .. [class : "sched-logic"]]
]

#one-activity : "the activity tapped, as a sheet at the bottom: its dates against the baseline, float or critical, what pushed it, what it waits on and what waits on it, PATH's P50 and P80, its constraint, and big steppers to move it or change its days (enable Edit dates to drag bars)"
detail :
  s r |
  name-of : [id | x : row-of [s, id], if (x = none) [id, x name]]
  waits : (r after each [l | name-of (l 1)])
  waited : (s plan rows keep [x | x after keep [l | l 1 = (r id)] count > 0] each [x | x name])
  said : [xs | if (xs count = 0) ["nothing", xs join ", "]]
  dock
    row [label (r name), if (r pct >= 100) [chip "done", if (r critical) [chip "critical" .. [class : "critical"], chip "float {r float}"]], if (r milestone) [chip "milestone", chip "{r pct}% done"], button ["Close", [on : "pick", id : r id]] .. [key : "Escape"]]
    para "{r start ddmmmyyyy} to {r finish ddmmmyyyy}{if (r milestone) ["", ", {r days} working day{plural (r days)}"]}; baseline {r bfinish ddmmmyyyy}, {if (r variance = 0) ["on it", if (r variance > 0) ["{r variance} working day{plural (r variance)} late", "{0 - (r variance)} working day{plural (r variance)} early"]]}.{if (r pushed > 0) [" Pushed {r pushed} working day{plural (r pushed)} by what it waits on.", ""]}"
    para "Waits on {said waits}. Waited on by {said waited}.{if (r constraint = "") ["", " Constraint: {r constraint}."]}{if (r started and (r pct < 100)) [" {r remaining} working days remaining from {if (r retained) [r resume ddmmmyyyy, s today ddmmmyyyy]}.{if (r retained) [" Incoming logic retained; earlier actual start unchanged.", ""]}", ""]}" .. [class : "quiet"]
    link ["schedule-studio.html?project={act-of [s, r id] project}&date={s today}&activity={r id}", [label "Edit logic & preview"]] .. [class : "v-button"]
    activity-context [s, r]
    logic-panel [s, r]
    if (r p50 = "") [nothing, para "PATH's runs: P50 {r p50 ddmmmyyyy}, P80 {r p80 ddmmmyyyy}; critical in {r chance * 100 + 0.5 floor}% of runs." .. [class : "quiet"]]
    if (r pct >= 100) [nothing, column [if (r started) [nothing, row [label "Move", button ["◀ 1 day earlier", [on : "step", id : r id, part : "move", n : -1]], button ["1 day later ▶", [on : "step", id : r id, part : "move", n : 1]]] .. [class : "steppers"]], if (r milestone) [nothing, row [label (if (r started) ["Remaining days", "Change days"]), button ["− 1 day", [on : "step", id : r id, part : "end", n : -1]], button ["+ 1 day", [on : "step", id : r id, part : "end", n : 1]]] .. [class : "steppers"]], para "In Edit dates mode, the bar's middle moves it and its right end changes its days." .. [class : "quiet"]]]

#finish-line : "the schedule's finish against the baseline's in a few words, and how late (working days)"
lateness : [p | if (p finish = "" or (p base = "")) [0, weekdays index (p finish) - (weekdays index (p base))]]
finish-said : [p | late : lateness p, if (p finish = "") ["No activities", "Finish {p finish ddmmmyyyy} · {if (late = 0) ["on baseline", if (late > 0) ["+{late} wd vs baseline", "−{0 - late} wd vs baseline"]]}"]]

gantt-view :
  s |
  rs : shown s
  pick : row-of [s, s sel]
  column
    if (rs count = 0) [para (if (s loading) ["Loading schedule and linked constraints…", if (s only = "ahead") ["Nothing working in the next three weeks.", "No activities with this project in view."]]), gantt [rows : rs, scope-nodes : (s scope-nodes each [n | [id : n id, name : field-or [n, "name", n id], parent : field-or [n, "parent", ""], type : field-or [n, "type", ""]]]), zoom : s zoom, zooms : ["quarter", "month", "week", "day"], today : s today, sel : s sel, hint : true, on : [on : "drag"], tap : [on : "pick"], pinch : [on : "zoom"]]]
    if (pick = none) [nothing, detail [s, (rs keep [r | r id = (s sel)] .. [pick]) 1]]

wall-view :
  s |
  w : s wall
  ts : trades-of s
  picked : note-of [s, w picked]
  column
    para "Pull planning: write each piece of work on a note for its trade, drag it to its week, mark what must clear first, then commit the wall into the schedule." .. [class : "quiet"]
    box
      row [pick ["Trade", ts each [t | [t, t]], if (w trade = "") [ts 1, w trade], [on : "note-trade"]], text-box [text : w days, on : [on : "note-days"], hint : "Working days", kind : "number"]]
      text-box [text : w text, on : [on : "note-text"], hint : "The work (as: Form and pour the pad)"]
      button ["Add note", [on : "add-note"]]
    if ((project-for (s view)) = "") [para "Select a project to open its crew room.", room-panel s]
    wall [trades : ts, weeks : (w weeks times [k | [k, week-start [s, k]]]), notes : w notes, picked : w picked, on : [on : "place"], tap : [on : "pick-note"]]
    if (picked = none) [nothing, box [label picked text, text-box [text : picked constraint, on : [on : "constraint"], hint : "Constraint: what must clear first (as: RFI 12 answered)"], row [button ["Remove note", [on : "remove-note"]]]]]
    if (planner-needed s) [box [label "Name required to commit crew proposals", text-box [text : "", on : [on : "planner-name", me : true], hint : "Planner name"]], if ((proposal-notes s count) > 0) [para "Committing as {s who}" .. [class : "quiet"], nothing]]
    dock [row [chip "{w notes count} note{plural (w notes count)}", if (confirm-ready s) [row [button ["Confirm: create activities", [on : "confirm-commit"]], button ["Cancel", [on : "cancel-commit"]]], button ["Review schedule commit", [on : "commit"]]]]]

#the-key : "what the Gantt's marks mean, one line behind the Key button"
key-line : "Red: critical. Thin line after a bar: its float. Grey line under it: the baseline (+3d: late against it). Hatched: PATH's P50 to P80 finish. Dashed: where it would start but for what it waits on."

#one-line-and-one-bar : "the page as a phone wants it (the frame's header has the project picker): one line with the title, the finish against the baseline and the counts; one slim bar with Gantt or Pull plan, a View menu (the zoom and the look-ahead) and Key; then the chart"
#figures : "1.0's headline figures for the activities in view: how many, critical and not done, in progress, and starting in the next two weeks"
figures : [s | rows : (s plan rows), fortnight : (s today day-number + 14 date), [[rows count, "activities"], [rows keep [r | r critical] count, "critical"], [rows keep [r | r started and (r pct < 100)] count, "in progress"], [rows keep [r | r start >= (s today) and (r start <= fortnight)] count, "start in the next two weeks"]]]
#heights : "heights counts: each count as a bar's height for a spark, 1 to 8 against the biggest, 0 for none"
heights : [ns | top : (ns fold [0, [m n | m max n]]), ns each [n | if (n = 0) [0, n * 7 / top + 0.5 floor + 1]]]
#spark-chart : "spark-chart [heights, labels]: a small chart for the project's home's tile, drawn as the home draws the finish: one bar a height (0 to 8), then a quiet row of short labels naming the ends or the buckets; an empty spark saying Nothing yet when no bar has a height"
spark-chart :
  hs labels |
  if (hs keep [h | h > 0] count = 0)
    column [row [] .. [class : "spark"], row [label "Nothing yet" .. [class : "quiet"]] .. [class : "quiet"]]
    column [row (hs each [h | label "" .. [class : "b h{h}"]]) .. [class : "spark"], row (labels each [t | label t .. [class : "quiet"]]) .. [class : "quiet"]]
#chart : "the people on site by week for the twelve weeks from this week's Monday, for the project's home's tile: each week's bar the sum of the size of the activities in view running in it (as People on site counts by day; one with no size counts nobody), against the busiest week, then the first and last Monday; Nothing yet when nobody is on site in them"
people-by-week : [s | acts : (in-view [s acts, s view] keep [a | a get "size" else 0 > 0]), 12 times [k | from : week-start [s, k], to : (week-start [s, k + 1] day-number - 1 date), acts fold [0, [t a | if (a start <= to and (a finish >= from)) [t + (a size), t]]]]]
chart : [s | spark-chart [heights (people-by-week s), [week-start [s, 1] ddmmmyyyy, "12 weeks", week-start [s, 12] ddmmmyyyy]]]

#the-table : "the activities in view, as a CSV file is drawn from them: each one's plan as worked out"
table : [s | [records : (s plan rows), columns : [[field : "id", label : "Activity", lock : true], [field : "name", label : "Name", lock : true], [field : "crew", label : "Crew", lock : true], [field : "start", label : "Start", kind : "date", lock : true], [field : "finish", label : "Finish", kind : "date", lock : true], [field : "days", label : "Working days", kind : "number", lock : true], [field : "float", label : "Float", kind : "number", lock : true], [field : "pct", label : "% done", kind : "number", lock : true], [label : "Critical", step : [r | if (r critical) ["critical", ""]]], [field : "constraint", label : "Constraint", lock : true]], what : ["activity", "activities"], on : [on : "set"]]]

draw :
  s |
  p : s plan
  gantt-on : (s tab != "wall")
  column
    row [heading title, label (finish-said p) .. [class : (if (lateness p > 0) ["late", ""])], today-label (s today)] .. [class : "sched-head"]
    headline (figures s)
    row [segments [[["gantt", "Gantt"], ["wall", "Pull plan"]], s tab, [on : "tab"]], menu [button [(if (gantt-on) ["View{if (s only = "ahead") [" · ahead", ""]}", "More"]), [on : "menu"]], s menu, [if (gantt-on) [segments [[["all", "All"], ["ahead", "Look-ahead"]], s only, [on : "only"]], nothing], if (gantt-on) [button [(if (s key) ["Hide key", "Show key"]), [on : "key"]] .. [active : s key], nothing], link ["path-controls.html?project={s view project}&date={s today}&activity={s sel}", [label "Schedule controls"]] .. [class : "v-button"], link ["schedule-studio.html?project={s view project}&date={s today}&activity={s sel}&mode=status", [label "Status updates"]] .. [class : "v-button"], button ["Close", [on : "menu"]] .. [key : "Escape"]]], csv-export ["schedule", table s]] .. [class : "sched-bar"]
    if (s key and gantt-on) [para key-line .. [class : "quiet"], nothing]
    if (s area = "" or (gantt-on = false)) [nothing, row [chip (area-name s), button ["All areas", [on : "all-areas"]]] .. [class : "area"]]
    if (s note = "") [nothing, para (s note)]
    if (gantt-on) [gantt-view s, wall-view s]

#tests-run-the-update : "each step a check, from three of CORE's activities: the forward pass, the baseline's variance, a drag that pushes what follows, an end dragged, a done one kept, the look-ahead, notes on the wall committed"
s0 : planned (start .. [acts := examples, view := view-for-tests])
sent : [s es | es fold [s, [t e | update [t, e]]]]
tests :
  (t : planned (s0 .. [ran := true, odds := [["stale", true]]]), [t ran, t odds count]) = [false, 0]
  (edges : logic-rows [s0, s0 plan rows 3], edges each [e | [e id, e kind, e direction, e lag]]) = [["activity-pad", "FS", "Predecessor", 0], ["activity-wash", "FS", "Predecessor", 0], ["activity-inspect", "FS", "Successor", 0]]
  (t : s0 .. [acts := (s0 acts each [a | if (a id = "activity-power") [a .. [lag : [activity-pad : -2]], a]])], edges : logic-rows [t, t plan rows 1], hit : (edges find [e | e id = "activity-power"]), [hit direction, hit lag]) = ["Successor", -2]
  [s0 plan rows 3 finish, s0 plan rows 3 critical, s0 plan rows 3 variance, s0 plan rows 3 after count] = ["2027-04-23", true, 2, 2]
  (t : update [s0, [on : "drag", id : "activity-power", part : "move", days : 7]], [t acts 3 start, t plan rows 4 start, t plan rows 4 pushed, t plan rows 4 milestone, t note]) = ["2027-04-28", "2027-05-03", 5, true, "Temporary power and propane: 28APR2027 to 30APR2027, 3 working days. Moved with it: Inspection, site offices."]
  (update [s0, [on : "drag", id : "activity-wash", part : "move", days : 7]]) note starts-with "Washroom trailer and portable toilets has started"
  (t : update [s0, [on : "drag", id : "activity-power", part : "end", days : 4]], [t acts 3 finish, t plan rows 3 days]) = ["2027-04-27", 5]
  (update [s0, [on : "drag", id : "activity-pad", part : "move", days : 3]]) note = "Gravel pad is done: it stays where it was."
  (update [s0, [on : "days", id : "activity-pad", text : "10"]]) note = "Gravel pad is done: it stays where it was."
  (update [s0, [on : "days", id : "activity-inspect", text : "3"]]) note = "Inspection, site offices is a milestone: move its date instead."
  shown (update [s0, [on : "only", is : "ahead"]]) count = 3
  (t : update [s0 .. [nodes := [[id : "area-a", parent : "harbour-island", name : "Site offices"], [id : "area-a.1", parent : "area-a", name : "The pad"]], acts := (s0 acts each [a | a .. [wbs : (if (a id = "activity-pad") ["area-a.1", ""])]])], [on : "show", id : "area-a"]], [shown t each [r | r id], (draw t) 5 1 text, shown (update [t, [on : "all-areas"]]) count]) = [["activity-pad"], "Site offices", 4]
  [(update [s0, [on : "show", id : "activity-power"]]) sel, (update [s0, [on : "show", id : "nothing-here"]]) sel] = ["activity-power", ""]
  (t : sent [s0, [[on : "note-text", text : "Trench for power"], [on : "note-days", text : "3"], [on : "note-trade", is : "electrician"], [on : "add-note"], [on : "place", id : "note-001", week : 2, trade : "electrician"], [on : "pick-note", id : "note-001"], [on : "constraint", text : "locates done"], [on : "commit"], [on : "confirm-commit"]]], [t acts count, t acts 5 start, t acts 5 finish, t acts 5 constraint, t tab]) = [5, "2027-04-26", "2027-04-28", "locates done", "gantt"]
  (update [s0, [on : "add-note"]]) note = "Write the work on the note first (as: Form and pour the pad)."
  [(draw s0) 1 1 text, (draw s0) 1 2 text] = ["Schedule", "Finish 26APR2027 · on baseline"]
  (t : update [s0, [on : "step", id : "activity-power", part : "move", n : 1]], [t acts 3 start, t acts 3 finish, t plan rows 4 start]) = ["2027-04-22", "2027-04-26", "2027-04-27"]
  (t : update [s0, [on : "step", id : "activity-power", part : "end", n : -1]], [t acts 3 finish, (update [t, [on : "step", id : "activity-wash", part : "move", n : 1]]) note starts-with "Washroom"]) = ["2027-04-22", true]
  (d : detail [s0, s0 plan rows 3], [d 3 text, d 4 go, d count]) = ["Waits on Gravel pad, Washroom trailer and portable toilets. Waited on by Inspection, site offices.", "schedule-studio.html?project=harbour-island&date=2027-04-19&activity=activity-power", 8]
  (package-lineage [[[id : "a", project : "harbour-island", type : "IWP", parent : "b"], [id : "b", project : "harbour-island", type : "CWP", parent : "a"]], "harbour-island", "a", []] each [n | n id]) = ["b", "a"]
  (u : s0 .. [acts := (s0 acts each [a | if (a id = "activity-power") [a .. [wbs : "iwp-test"], a]]), nodes := [[id : "iwp-test", project : "harbour-island", name : "Test workface", type : "IWP"]], components := [[id : "comp-test", project : "harbour-island", activity : "activity-power"]], requirements := [[id : "req-test", project : "harbour-island", links : "comp-test"]]], c : activity-context [u, u plan rows 3], [c 1 go, c 2 go, c 3 go, c 4 go]) = ["site-path.html?project=harbour-island&date=2027-04-19&activity=activity-power&from=path", "pack.html?project=harbour-island&type=IWP&show=iwp-test", "requirements.html?show=req-test", "pulse-path.html?project=harbour-island&activity=activity-power"]
  ((draw s0) 2 each [l | l text]) = ["4 activities", "3 critical", "1 in progress", "3 start in the next two weeks"]
  (c : ((draw s0) 3 last), [c tag, c file, c rows count, c rows 3 cells 9 s]) = ["csv", "schedule.csv", 4, "critical"]
  (c : chart (start .. [acts := (examples each [a | a .. [size : 4]]), view := view-for-tests]), [c 1 count, c 1 1 class, c 1 2 class, c 1 3 class, c 2 1 text, c 2 3 text]) = [12, "b h8", "b h5", "b h0", "19APR2027", "05JUL2027"]
  (chart s0) 2 1 text = "Nothing yet"
  (t : update [s0 .. [iap := [proposal-example]], [on : "accept-iap", id : "iap-proposal-1"]], [t wall notes 1 week, t wall notes 1 text, t wall notes 1 days, t acts count]) = [2, "Route temporary power", 3, 4]
  (t : update [s0 .. [iap := [proposal-example]], [on : "accept-iap", id : "iap-proposal-1"]], u : update [t, [on : "accept-iap", id : "iap-proposal-1"]], [u wall notes count, (update [t, [on : "confirm-commit"]]) acts count]) = [1, 4]
  (t : update [s0 .. [iap := [proposal-example]], [on : "accept-iap", id : "iap-proposal-1"]], named : update [t, [on : "planner-name", text : "Priya Raman"]], u : update [named, [on : "commit"]], v : commit-with [u, [proposal-example]], [confirm-ready u, v acts count, v acts 5 name, v acts 5 constraint, v iap 1 status, v iap 1 activity, v iap 1 committed-by]) = [true, 5, "Route temporary power", "Locates done", "committed", "activity-0000001", "Priya Raman"]
  (t : update [s0 .. [iap := [proposal-example]], [on : "accept-iap", id : "iap-proposal-1"]], u : update [t .. [who := "Priya Raman"], [on : "commit"]], v : commit-with [u, [proposal-example .. [status := "committed"]]], [v acts count, v wall notes count, confirm-ready v]) = [4, 1, false]

  (t : update [s0 .. [iap := [proposal-example]], [on : "accept-iap", id : "iap-proposal-1"]], u : update [t .. [who := "Priya Raman"], [on : "commit"]], v : commit-with [u, [proposal-example .. [text := "Changed work"]]], [v acts count, v wall notes count, confirm-ready v]) = [4, 1, false]
  (t : update [s0 .. [iap := [proposal-example]], [on : "accept-iap", id : "iap-proposal-1"]], u : update [t, [on : "commit"]], v : update [u, [on : "confirm-commit"]], [planner-needed t, confirm-ready u, v acts count, v wall notes count, v note]) = [true, false, 4, 1, "Enter your name before committing crew proposals."]
  (t : update [s0 .. [iap := [proposal-example]], [on : "accept-iap", id : "iap-proposal-1"]], u : update [t, [on : "planner-name", text : "  "]], [planner-needed u, u who]) = [true, ""]
  (a : [id : "a", project : "harbour-island", wbs : "work", start : "2027-04-19"], cs : [[id : "c", project : "harbour-island", activity : "a"]], ids : (cs each [c | [c id, true]]) from-pairs, qs : [[id : "q1", project : "harbour-island", links : "c"], [id : "q2", project : "harbour-island", wbs : "work"], [id : "q3", project : "harbour-island", cwp : "a"], [id : "q4", project : "harbour-island", links : "not-c"], [id : "q5", project : "harbour-island", from : "a"]], (qs keep [q | touches-activity [q, a, ids]] each [q | q id])) = ["q1", "q2", "q3", "q5"]

#IAP-regression : "accepted suggestions use the same wall and become activities only after explicit confirmation; a stale proposal never creates an activity."
proposal-example : [id : "iap-proposal-1", project : "harbour-island", room : "ABCD", status : "pending", date : "2027-04-26", days : 3, trade : "electrician", text : "Route temporary power", constraint : "Locates done", proposer : "Crew lead", activity : "", committed-by : ""]
