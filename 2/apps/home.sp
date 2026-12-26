title : "Project home"

kind : "app"

requires : ["save", "apps", "later"]

about : "One page for the project in view: a dashboard of live tiles you arrange (the owner, 19DEC2026: tiles moved and resized like windows). Each tile opens its app and shows its numbers now: how it fits together (a short loop drawn by the host: records of every kind into one store as one shape, PATH's runs spreading the finish on the schedule's bars, the bars raising Harbour Island on its plan with the plan's finish, P50 and P80), the finish (P50 to P80 from PATH's runs as a small chart, against the baseline), the cost at P80 against the budget, the share done with the areas, what waiting costs (ring 3's cost of waiting for every open item holding work, PATH's own figures), what needs you today (by TODAY's own rules, five at most, each opening its record), the critical path, the next three weeks, the line for the wall, and any app's own figures and chart from its own page (RFIs by age, milestones ahead, risks, safety, the crew). Arrange: drag a tile by its body to move it (a long press first on a phone), drag its corner to resize it on the grid (12 columns at a desk, 6 on a tablet, 2 on a phone; 2 to 12 columns wide, 1 to 4 rows tall, how it fits together at least 4 by 3), the cross takes it off, Add tile puts one on, Reset puts the default back; a tile picked (a tap, or Enter) has Move earlier, Move later, Small, Medium, Wide and Tall; by keyboard the arrows move the tile in focus, shift and the arrows resize it, Delete takes it off. Done keeps the layout (each tile's place and size) as one record for you alone. What changed since you last looked is one quiet line under the head; a tap unfolds the list, where Mark read clears it. The page draws at once and fills in after: the finish and waiting, then the apps' figures, then the areas. Everything updates when anything is written, here or in another tab. Late is red; nothing is ranked. The project, people and records are CORE's demonstration: made up."

#receipt : "the home writes two things of its own, the reader's mark (seen) and their arrangement of the tiles (layouts), neither the person's change to the project; the rest written in its turns is other apps' pages keeping the demonstration's records as they first open (Site's model, its place and laydown; the daily reports; the toolbox talks): bookkeeping, never shown in the time bar as the person's change, nor what Undo takes back. Project summary (announcements) is the person's: it shows"
receipt : [quiet : ["seen", "layouts", "model-elements", "model-sites", "laydown", "daily", "toolbox-talks"]]

view-for-tests : [project : "harbour-island", projects : [[id : "harbour-island", title : "Harbour Island", portfolio : ""], [id : "elsewhere", title : "Elsewhere", portfolio : ""]], portfolios : []]
#log-for-tests : "the change log as the host's changes-since gives it: two changes, one to a record of another project"
log-for-tests : [last : 812, more : 0, kinds : [[kind : "rfis", project : "harbour-island", how-many : 3], [kind : "punch", project : "elsewhere", how-many : 1], [kind : "daily", project : "harbour-island", how-many : 1]], changes : [[n : 812, at : "19APR2027 14:05", kind : "rfis", id : "rfi-004", title : "Ramp length for 1 in 15 within the pad", project : "harbour-island", who : "Priya Raman", added : false, gone : false], [n : 811, at : "19APR2027 13:40", kind : "punch", id : "punch-09", title : "Core wall patch", project : "elsewhere", who : "Priya Raman", added : true, gone : false]]]
#activities-for-tests : "made-up activities for the look-ahead from Monday 19APR2027: one under way, one starting this week, one in the week after next, one beyond 21 days, one done"
activities-for-tests : [[id : "a-1", project : "harbour-island", name : "Washroom trailer", crew : "site crew", start : "2027-04-15", finish : "2027-04-20", pct : 20], [id : "a-2", project : "harbour-island", name : "Temporary power", crew : "electrician", start : "2027-04-21", finish : "2027-04-23", pct : 0], [id : "a-3", project : "harbour-island", name : "Inspection", crew : "", start : "2027-05-04", finish : "2027-05-04", pct : 0], [id : "a-4", project : "harbour-island", name : "Fit-out", crew : "carpenters", start : "2027-05-11", finish : "2027-05-14", pct : 0], [id : "a-5", project : "harbour-island", name : "Gravel pad", crew : "site crew", start : "2027-04-06", finish : "2027-04-13", pct : 100]]

#the-dashboard : "the tiles (the owner, 19DEC2026: the dashboard that could be moved around like windows was better): the home's own (own-tiles, each its name and title), then any app whose page gives a summary or a chart, its figures and chart as a tile of its own (a few under a title of what they show). The default layout: what needs you, the finish, the cost and the share done, what waiting costs, the critical path, RFIs by age, the next three weeks, milestones ahead, risks, safety, the crew and the line for the wall; each tile's size as [columns of 12, rows]"
own-tiles : [[name : "site-model", title : "SITE model"], [name : "fits", title : "Project overview"], [name : "finish", title : "Finish forecast"], [name : "forecast", title : "Schedule and cost forecast"], [name : "needs", title : "Actions for today"], [name : "cost", title : "Cost"], [name : "done", title : "Progress"], [name : "waiting", title : "Cost of waiting"], [name : "critical", title : "Critical path"], [name : "ahead", title : "Next three weeks"], [name : "notice", title : "Display notice"]]
brief-tiles : [[name : "field-captures", title : "Field captures"], [name : "work-packages", title : "Installation packages"], [name : "walkdowns", title : "Planned walkdowns"], [name : "requirements-gap", title : "Requirements needing attention"], [name : "deliverables", title : "Contract deliverables"]]
app-titles : [portfolio : "Milestones ahead", daily : "The crew"]
default-layout : [order : ["site-model", "needs", "safety", "work-packages", "forecast", "ahead"], sizes : [site-model : [8, 4], forecast : [6, 2], fits : [12, 3], finish : [4, 2], needs : [4, 4], cost : [3, 1], done : [3, 1], waiting : [4, 2], critical : [4, 2], rfi : [4, 2], ahead : [6, 3], portfolio : [3, 2], risks : [3, 2], safety : [3, 1], daily : [3, 1], notice : [6, 1], field-captures : [3, 1], work-packages : [3, 1], walkdowns : [3, 1], requirements-gap : [3, 2], deliverables : [3, 2]]]

#dashboard-presets : "Presets change the draft layout only; Done saves the person's chosen arrangement."
presets : [overview : default-layout order, field : ["field-captures", "work-packages", "walkdowns", "safety", "needs", "ahead", "daily", "notice"], controls : ["finish", "cost", "done", "waiting", "critical", "ahead", "portfolio", "risks"], assurance : ["requirements-gap", "deliverables", "rfi", "submittals", "actions", "safety", "needs"]]
preset-layout : [name | new-order : (presets get name), if (new-order = none) [default-layout, default-layout .. [order := new-order]]]

start :
  today : "2027-04-19", who : "", view : [project : "ALL", projects : [], portfolios : []], begin : [on : "begin"], apps : [], catalogue : [], tiles : [], briefing : [], site-rows : [], site-context : [], looked : 0, log : [last : 0, more : 0, kinds : [], changes : []], unfolded : false, todo : [], path : [ready : false], areas : [], arranging : false, adding : false, picked : "", layout : default-layout, activities : [], line : "", notice : [text : "", who : "", at : ""]

#a-tools-figures : "an app's few figures now and, when its page has a word chart, its chart, both from the same state (its own page once begun with the project in view, its summary and chart); none for a page with neither, and no figures for one with a chart alone"
figured : [s name | a : name app, summed : (a get "summary" != none), if (summed or (a get "chart" != none)) [(st : (name begun-with (s begin with ["project", s view project])), [figures : (if (summed) [a summary st, []]), chart : charted [a, st]]), [figures : [], chart : nothing]]]
#a-tiles-chart : "charted [page, state]: the page's chart word sent its state, for its tile; nothing when the page has no chart word, or its chart is another kind of thing (the org chart's takes two inputs) or fails: a tile's chart never stops the home"
charted : [a st | if (a get "chart" = none) [nothing, (c : (try [a chart st]), if (c get "ok" = none) [nothing, c ok])]]
#ids-of-a-person : "the person's part of the ids of what the home keeps for them: their name in small words, or someone"
person-id : [who | if (who = "") ["someone", who small words join "-"]]
looked-id : [who | "looked-{person-id who}"]
layout-id : [who | "layout-{person-id who}"]
migrated-layout : [kept | if (kept get "sizes" = none) [default-layout, (order : (kept order keep [x | x != "intro"]), [order : (if ((kept get "site-model-layout") = true or ("site-model" is-in order)) [order, ["site-model"] .. order]), sizes : kept sizes])]]
announcement-id : [project | "announcement-{project}"]

#first-open : "the list of apps, who is using it, the project in view, what needs them (needs-you), the reader's mark (the change log's number when they last looked) and the changes since, their layout of the tiles (one kept before tiles had sizes is left for the default), the activities (for the look-ahead and the critical path) and the project's line for the wall, drawn at once; then, a turn each so the page is never held: the finish and what waiting costs (knows), the figures of the apps on the page (figures), the areas (areas)"
opened :
  s e |
  mark : ("seen" records keep [x | x id = (looked-id (e who))])
  arrangement : ("layouts" records keep [x | x id = (layout-id (e who))])
  go : [on : "knows"] later
  t : s .. [today := e today, who := e who, view := (e project view-of), begin := e, apps := (if (e get "apps" = none) [[], e apps]), looked := (if (mark count = 0) [0, mark 1 n]), layout := (if (arrangement count = 0) [default-layout, migrated-layout (arrangement 1)]), activities := "activities" records, notice := announced (e project)]
  needing : needs-you t
  t .. [log := changes-since (t looked), todo := needing, briefing := briefing-for t, site-rows := site-rows-for t, site-context := []]
#tiles-of-apps : "what needs the person read again with the apps' figures (so a change of project or a record written elsewhere shows there too); the apps that can be a tile (catalogue: a page of its own, or a register the shared page keeps, that gives a summary or a chart), and the figures of only those on the page (the rest are worked out when added: all of them in one turn took the home past its time)"
tileable : [x | a : (x name app), (a get "summary" != none or (a get "chart" != none)) and (a get "title" != "Register" or (((a get "registers") else []) has-any [r | r name = (x name)]))]
refreshed : [s | needing : needs-you s, can : (s apps keep [x | x name is-in (s layout order) and (tileable x)]), ts : (can each [x | f : (if (x name = "path" and (s path ready)) [[figures : (s path sum), chart : (s path chart)], figured [s, x name]]), [name : x name, title : ((app-titles get (x name)) else (x title)), figures : f figures, chart : f chart]]), s .. [tiles := ts, briefing := briefing-for s, site-rows := site-rows-for s, log := changes-since (s looked), todo := needing]]

#rec-name : "a record's title, or its name, or nothing"
rec-name : [r | t : (r get "title"), n : (r get "name"), if (t = none or (t = "")) [n else "", t]]

#needs-you : "what needs the person now, by TODAY's own words, not a copy of its rules: its asks (RFIs with you or late, submittals waiting on review, punch items to check, changes to decide, a meeting's actions due), its needing, and its waiting (so what they put away until later is left out, as TODAY leaves it); each with its app, id, title, how many days late (0 when it isn't) and the word for what to do; none when TODAY isn't there"
-- Filter obvious non-candidates before constructing a dashboard row. The
-- exact TODAY ask predicate still decides inclusion (in particular RFI ball
-- and due-date logic); TODAY's rich card descriptions/rank are unnecessary
-- for the five-row dashboard. Status filters stay in SQLite when possible.
home-candidates-fallback : [kind | kind match
  "rfis", ("rfis" records keep [r | r status != "Closed"])
  "submittals", ("submittals" records keep [r | r status = "Submitted" or (r status = "Under review")])
  "punch", ("punch" records keep [r | r status = "Done"])
  "changes", ("changes" records keep [r | r status = "Pending"])
  "actions", ("actions" records keep [r | r status = "Open"])
  any, kind records
]
home-candidates : [kind s |
  if (s view project = "harbour-island")
    (near : (try [kind related [dashboardNeeds : true, today : s today]]), if ((near get "ok") = none) [home-candidates-fallback kind, near ok])
    (home-candidates-fallback kind)
]
needs-you :
  s |
  today-page : "today" app
  pages : ((s begin get "pages") else [])
  if (today-page get "asks" = none)
    []
    (laters : ("later" records keep [l | l who = (s who) and (l until > (s today))] each [l | l record]),
     found : (today-page asks keep [ask | (ask app) is-in pages] fold [[], [cards ask | cards .. ((in-view [home-candidates [ask kind, s], s view]) keep [r | (ask needs [r, s today]) and (r id is-in laters = false)] each [r | [app : ask app, id : r id, title : rec-name r, late : days-late [r, s today], word : to-do [r : r, app : ask app]]])]]),
     soon : ((s path get "at-risk") else []),
     protected : (found keep [f | f id is-in soon]),
     normal : (found keep [f | f id is-in soon = false] sort-by [f | 0 - (f late)] take 5),
     protected .. normal)
#days-late : "how many days past its due date a record is (its own is-late), 0 when it isn't late or has no due date"
days-late : [record today | due : (record get "due"), if (due = none or (due = "")) [0, if (record is-late today) [0 - (today days-to due), 0]]]
#to-do : "the one word for what to do, as its app's own button says it: an RFI sent (Send a draft, Close one answered), a submittal reviewed, a punch item checked, a change decided, a meeting's action done"
to-do : [card | card app match ["rfi", (card r status match ["Draft", "Send", "Answered", "Close", any, "Answer"]), "submittals", "Review", "punch", "Check", "change-orders", "Decide", any, "Do"]]

#what-path-knows : "the finish and what waiting costs, from PATH's own page run with the project in view (one definition: decision 85, as the monthly report reads it): its critical path and first runs (500, the same as PATH's tile below shows: one P80 on the page), and what waiting on each open item holding work costs (ring 3's cost of waiting, PATH's own figures). Kept: the P10 to P90 finish, where the runs land as PATH's own 24 bars (finish-bars: each a height 1 to 8, and whether it is before the P50, from P50 to P80, or after), the baseline (the latest baseline finish of the activities in view, as the report takes it) and how many working days the critical path's finish is past it, today's figure in words, what a day of delay costs, and the items still holding work to begin, the one whose float runs out first on top, each with its title, who holds it (its ball in court), what it holds and through what, and what waiting on it costs (the library's words, as PATH and TODAY print them); and PATH's tile's figures and chart (sum, chart), from the same run; and, for Action required and the weeks ahead, the activities on the critical path not done (on-path), the open items with the activities each holds (holding), and the items whose float has run out or runs out within a week (at-risk)"
knows :
  s |
  a : "path" app
  if (a get "update" = none)
    s .. [path := [ready : true, has : false, sum : [], chart : nothing]]
    (t : (a update [a start, s begin with ["project", s view project]]), p : t plan, pic : (charted [a, t]), s .. [path := (if (p said runs = 0) [[ready : true, has : false, sum : (a summary t), chart : pic], (known [t, p]) .. [sum : (a summary t), chart : pic]])])
-- PATH was begun in this same native turn. Its candidate source records are
-- the exact snapshot used to calculate these holds; do not re-read each register.
hold-record : [t x | ks : (t get "kinds"), rs : (if (ks = none) [none, ks get (x kind)]), if (rs = none) [(x kind records keep [r | r id = (x id)]), rs keep [r | r id = (x id)]]]
known :
  t p |
  i50 : (weekdays index (p said p50))
  i80 : (weekdays index (p said p80))
  bars : (p bars)
  base : (in-view [t acts, t view] fold ["", [m x | if (x get "bfinish" != none and (x bfinish > m)) [x bfinish, m]]])
  ws : p waits
  waits : (ws items keep [x | x under-way = false] sort-by [x | x free] each [x | r : hold-record [t, x], [id : x id, title : (if (r count = 0) ["", rec-name (r 1)]), who : (if (r count = 0) ["", r 1 ball]), holds : holds-said [x, p acts], line : wait-line [x, ws]]])
  [ready : true, has : true, finish : p finish, p10 : (p said p10), p50 : (p said p50), p80 : (p said p80), p90 : (p said p90), runs : (p said runs), bars : bars, base : base, slip : (if (base = "") [0, weekdays index (p finish) - (weekdays index base)]), slip50 : (if (base = "") [0, i50 - (weekdays index base)]), slip80 : (if (base = "") [0, i80 - (weekdays index base)]), priced : p cost, held : (ws items count), costing : (ws items keep [x | x costing] count), figure : wait-today ws, day : money-range [ws day p50, ws day p80], next : ws next, rows : (waits take 3), more : (waits count - 3 max 0), cost80 : (if (p cost) [p said cost p80, 0]), budget : (bud : (t projects keep [x | x id = (t view project)]), if (bud count = 0) [0, (bud 1 get "budget") else 0]), wait80 : (ws today p80), on-path : (p rows keep [x | x critical and (x pct < 100)] each [x | x id]), holding : (p items each [item | [id : item id, holds : item holds]]), at-risk : (ws items keep [item | item under-way = false and (item free <= (t today day-number + 7 date))] each [item | item id])]

#the-areas-now : "the project's areas as Portfolio's bars (its own page, begun with the project in view): each area's share done and how far its finish is from the baseline"
areas-now : [s | a : "portfolio" app, if (a get "rows-of" = none) [[], a rows-of ("portfolio" begun-with (s begin with ["project", s view project])) keep [r | r get "group" = none]]]

#seen : "the changes marked read: the reader's mark kept (the log's number now), and the list empties"
seen : [s | "seen" save [id : looked-id (s who), who : s who, n : (s log last)], s .. [looked := (s log last), log := s log .. [changes := [], more := 0, kinds := []], unfolded := false]]

#arranging : "the layout: the tiles on the page in their order and each one's size, the default's for any it doesn't say; changed while arranging (moved earlier or later, dropped on another tile's place, resized, taken off, added at the end, or the default put back) and kept on Done, one record a person (layouts)"
#least : "the smallest a tile can be, [columns, rows]: how it fits together four by three, so their words can be read; any other 2 by 1"
least : [fits : [4, 3], site-model : [4, 2]]
fit : [name w h | low : ((least get name) else [2, 1]), [w max (low 1) min 12, h max (low 2) min 4]]
size-of : [l name | was : ((l sizes get name) else ((default-layout sizes get name) else [4, 2])), fit [name, was 1, was 2]]
resized : [l name w h | l .. [sizes := (l sizes with [name, fit [name, w, h]])]]
#moved : "moved [names, name, by]: the names with one moved a place earlier (by -1) or later (by 1); at an end, or not there, they stay as they are"
moved : [names name by | i : (names place-of [x | x = name]), j : (if (i = none) [0, i + by]), if (j < 1 or (j > (names count))) [names, names count times [k | if (k = i) [names j, if (k = j) [names i, names k]]]]]
#placed : "placed [names, name, to]: the names with that one taken out and put in place to (1, 2, …), the place of the tile it was dropped on, so it takes that tile's place"
placed : [names name to | rest : (names keep [x | x != name]), (rest take (to - 1 max 0)) .. [name] .. (rest drop (to - 1 max 0))]
layout-kept : [s l | "layouts" save [id : layout-id (s who), who : s who, order : l order, sizes : l sizes, site-model-layout : true], s .. [layout := l]]
#title-of : "a tile's title: the home's own, an app's under the title of what its tile shows, else the app's own title"
title-of : [s name | t : ((own-tiles .. brief-tiles .. (s apps)) find [x | x name = name]), (app-titles get name) else (if (t = none) [name, t title])]
#offered : "what Add tile offers: the home's own tiles and the apps' that are not on the page"
offered : [s | (own-tiles .. (s catalogue) .. brief-tiles) keep [t | t name is-in (s layout order) = false] each [t | [name : t name, title : title-of [s, t name]]]]

#the-line-for-the-wall : "the project's announcement (announcements, one a project): the line as typed (line), and the one kept (notice: text, who, at), read when the home opens and when the project changes; Post saves it with who posted it and when (today at the time now) and shows it; an empty line posts nothing"
announced : [project | found : ("announcements" records keep [x | x id = (announcement-id project)]), if (found count = 0) [[text : "", who : "", at : ""], found 1]]
posted : [s at | n : [id : announcement-id (s view project), project : (s view project), text : s line, who : s who, at : at], "announcements" save n, s .. [notice := n, line := ""]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "knows", (go : [on : "figures"] later, knows state)
    "figures", (go : [on : "areas"] later, refreshed state)
    "areas", (found : (if ("done" is-in (state layout order)) [areas-now state, []]), go : [on : "site-context"] later, state .. [areas := found])
    "site-context", (if ("site-model" is-in (state layout order)) [state .. [site-context := site-context-for state], state .. [site-context := []]])
    "project", (go : [on : "knows"] later, state .. [view := state view .. [project := event is], path := start path, site-rows := [], site-context := [], notice := announced (event is)])
    "since", state .. [unfolded := (state unfolded = false)]
    "seen", seen state
    "arrange", state .. [arranging := true]
    "done", layout-kept [state .. [arranging := false, adding := false, picked := ""], state layout]
    "adding", (go : (if (state adding = false) [[on : "catalogue"] later, []]), state .. [adding := (state adding = false)])
    "catalogue", state .. [catalogue := (state apps keep [x | tileable x] each [x | [name : x name, title : ((app-titles get (x name)) else (x title))]])]
    "add", (go : [on : "figures"] later, state .. [layout := state layout .. [order := (state layout order .. [event name]) unique], adding := false, picked := event name])
    "remove", state .. [layout := state layout .. [order := (state layout order keep [x | x != (event name)])], picked := ""]
    "reset", (go : [on : "figures"] later, state .. [layout := default-layout, picked := ""])
    "preset", (go : [on : "figures"] later, state .. [layout := preset-layout (event is), picked := "", adding := false])
    "pick", state .. [picked := (if (state picked = (event name)) ["", event name])]
    "earlier", state .. [layout := state layout .. [order := moved [state layout order, event name, -1]]]
    "later", state .. [layout := state layout .. [order := moved [state layout order, event name, 1]]]
    "place", state .. [layout := state layout .. [order := placed [state layout order, event name, event to]]]
    "size", state .. [layout := resized [state layout, event name, event w, event h]]
    "grow", (was : size-of [state layout, event name], state .. [layout := resized [state layout, event name, was 1 + (event w), was 2 + (event h)]])
    "line", state .. [line := event text]
    "post", (if (state line = "") [state, posted [state, state today at-now]])
    any, state

#action-required : "what needs you today, its head opening TODAY: what needs the person now (needs-you), three at most: first linked PATH holds at risk (float run out or running out within a week), then ordinary late actions, then the rest; a line each: the id, the title, a chip (late with its days, red; or at risk) and the word for what to do, the whole line opening the record in its app (its show address, as the quick switcher opens one); under them, all of them in TODAY. With nothing to do, one plain line"
act-view :
  s |
  soon : ((s path get "at-risk") else [])
  todo : s todo
  -- Give actual PATH near-float holds the first positions, then other late
  -- work. The rest of TODAY is still one tap away; no new work is created.
  ordered : (todo keep [item | item id is-in soon] sort-by [item | 0 - (item late)]) .. (todo keep [item | item late > 0 and (item id is-in soon = false)] sort-by [item | 0 - (item late)]) .. (todo keep [item | item late = 0 and (item id is-in soon = false)])
  column ([link ["today.html", [label "Actions for today"]] .. [class : "th"]] .. (if (todo count = 0) [[para "No actions due now." .. [class : "quiet"]], [column (ordered take 3 each [item | todo-line [item, item id is-in soon]]) .. [class : "todos"], link ["today.html", [label "View all in TODAY"]] .. [class : "all"]]])) .. [class : "act"]
todo-line : [item risk | link ["{if (item app = "minutes") ["actions", item app]}.html?show={item id}", [label (item id) .. [class : "id"], label (item title), if (item late > 0) [chip "Late {item late} day{plural (item late)}" .. [class : "late"], if (risk) [chip "At risk", nothing]], label (item word) .. [class : "do"]]] .. [class : "todo"]]

#what-changed : "what changed since the reader last looked, to records in view (not the pages' own bookkeeping): one quiet line, the records changed counted by kind in plain words, the newest kind first (3 RFIs, 2 punch items: all of them, by the host's counts, not only the newest it lists); a tap unfolds the list in place, newest first: which record, added, changed or taken out, by whom, and when (right-aligned), then Mark read; tapped again, it folds"
#bookkeeping : "kinds kept for a page's own running, never a change to the project: the home's arrangements and the wall's line, TODAY's Laters and what was looked at, PULSE's clock and outbox"
bookkeeping : ["layouts", "announcements", "later", "looked", "pulse-clock", "pulse-outbox"]
kind-names : [rfis : ["RFI", "RFIs"], punch : ["punch item", "punch items"], daily : ["daily report", "daily reports"], toolbox-talks : ["toolbox talk", "toolbox talks"], submittals : ["submittal", "submittals"], changes : ["change order", "change orders"], actions : ["action item", "action items"], meetings : ["meeting", "meetings"], activities : ["activity", "activities"], risks : ["risk", "risks"], decisions : ["decision", "decisions"], messages : ["message", "messages"], field-reports : ["field report", "field reports"], monthly-reports : ["monthly report", "monthly reports"], time : ["time entry", "time entries"], positions : ["position", "positions"], issues : ["issue", "issues"], permits : ["permit", "permits"], requirements : ["requirement", "requirements"], packages : ["design package", "design packages"], commitments : ["commitment", "commitments"], contacts : ["contact", "contacts"], milestones : ["milestone", "milestones"], wbs : ["WBS item", "WBS items"], fleet : ["trailer", "trailers"], modules : ["module", "modules"], standards : ["standard item", "standard items"], factors : ["estimating factor", "estimating factors"], assumptions : ["assumption", "assumptions"], inventory : ["inventory item", "inventory items"], safety : ["safety record", "safety records"], lessons : ["lesson", "lessons"], orgs : ["organization", "organizations"], opportunities : ["opportunity", "opportunities"], interactions : ["interaction", "interactions"], grants : ["grant", "grants"]]
tallied : [s | counts : (in-view [s log kinds, s view] keep [tally | tally kind is-in bookkeeping = false]), counts each [tally | tally kind] unique each [record-kind | [kind : record-kind, how-many : (counts keep [tally | tally kind = record-kind] fold [0, [total tally | total + (tally how-many)]])]]]
#more-said : "after the first three kinds, how many more records changed, as and N more; nothing when there are none"
more-said : [rest | n : (rest fold [0, [total tally | total + (tally how-many)]]), if (n = 0) ["", " and {n} more"]]
kind-said : [tally | names : (kind-names get (tally kind)), "{tally how-many} {if (names = none) [tally kind, if (tally how-many = 1) [names 1, names 2]]}"]
changed :
  s |
  cs : (in-view [s log changes, s view] keep [c | c kind is-in bookkeeping = false])
  tallies : tallied s
  said : [c | "{c id}{if (c title = "") ["", " {c title}"]} {if (c gone) ["taken out", if (c added) ["added", "changed"]]}{if (c who = "" or (c who = "unknown")) ["", " by {c who}"]}"]
  if (tallies count = 0)
    nothing
    column ([button ["Changes since your last visit: {tallies take 3 each [tally | kind-said tally] join ", "}{more-said (tallies drop 3)}", [on : "since"]] .. [class : "fold"]] .. (if (s unfolded) [(cs each [c | app : ((c get "app") else ""), row [(if (app = "" or (c gone)) [para (said c), link ["{app}.html?show={c id}", [para (said c)]]]), label (c at) .. [class : "when"]] .. [class : "changed"]]) .. [if (s log more = 0) [nothing, para "and {s log more} more" .. [class : "quiet"]], row [button ["Mark read", [on : "seen"]]]], []]))

#the-finish : "the finish, big: the P50 to P80 finish, where the runs land as a small chart (the bars from P50 to P80 lit), its ends dated, then in a sentence what the runs and the critical path say and how far the P50 and the P80 are past the baseline in working days (late in red; never green), and smaller, the runs and the critical path's own date. The whole of it opens PATH"
plural : [n | if (n = 1) ["", "s"]]
wdays : [n | "{n} working day{plural n}"]
on-baseline : [k | if (k base = "") [para "No baseline saved." .. [class : "quiet"], if (k slip80 <= 0) [para "P80 within baseline ({k base ddmmmyyyy}).", if (k slip50 <= 0) [para "On the baseline ({k base ddmmmyyyy}) at P50, {wdays (k slip80)} past it at P80." .. [class : "late"], para "Past the baseline ({k base ddmmmyyyy}): {wdays (k slip50)} at P50, {wdays (k slip80)} at P80." .. [class : "late"]]]]]
path-alone : [k | "The deterministic schedule gives {k finish ddmmmyyyy}{if (k base = "") ["", if (k slip > 0) [", {wdays (k slip)} past the baseline", if (k slip = 0) [", the baseline's date", ", {wdays (0 - (k slip))} ahead of the baseline"]]]}."]
finish-view :
  s |
  k : s path
  link ["path.html", [label "Finish forecast"] .. (if (k ready = false) [[para "Calculating…" .. [class : "quiet"]], if (k has = false) [[para "No activities in this project." .. [class : "quiet"]], [heading "{k p50 ddmmmyyyy} to {k p80 ddmmmyyyy}", row (k bars each [b | label "" .. [class : "b h{b h} {b part}"]]) .. [class : "spark"], row [label (k p10 ddmmmyyyy) .. [class : "quiet"], label "P50 to P80" .. [class : "quiet"], label (k p90 ddmmmyyyy) .. [class : "quiet"]] .. [class : "ends"], on-baseline k, para "Half of PATH's {k runs} runs finish by {k p50 ddmmmyyyy}, four in five by {k p80 ddmmmyyyy}. {path-alone k}" .. [class : "quiet why"]]]])] .. [class : "know"]

-- A concise project-home view of the same PATH result used by the detailed
-- forecast, not a second forecast or estimate. Drill into PATH for the runs.
forecast-view : [s |
  k : s path
  link ["path.html", [label "Schedule and cost forecast"] .. (if (k ready = false) [[para "Calculating…" .. [class : "quiet"]], if (k has = false) [[para "No activities in this project." .. [class : "quiet"]], [heading "{k p50 ddmmmyyyy} – {k p80 ddmmmyyyy}", label "P50 – P80 finish" .. [class : "quiet"], if (k base = "") [label "No baseline saved" .. [class : "quiet"], if (k slip80 > 0) [label "P80 {wdays (k slip80)} past baseline" .. [class : "late"], label "P80 within baseline" .. [class : "quiet"]]], if (((k get "cost80") else 0) > 0) [row [label (short-money (k cost80)) .. [class : "forecast-money"], label "P80 cost{if (((k get "budget") else 0) > 0) [" · {short-money (k budget)} budget", ""]}" .. [class : "quiet"]] .. [class : "forecast-cost"], label "Cost forecast not available" .. [class : "quiet"]]]]])] .. [class : "forecast"]
]

#what-waiting-costs : "what waiting costs, big: today's figure a day for everything open that holds work (only the items past their float; a day counted once however many wait: the finish moves one day a day), as a range from PATH's runs or one figure when its ends are the same; then in a sentence how many items hold work, how many are past their float, when the next float runs out and what a day costs from then; then the items whose float runs out first, each with who holds it, what it holds and through what, and its own line (free until a day, then so much a day). Nobody is ranked: the items are in order of the day. With more than one project in view PATH has no cost a day, and it says so"
wait-row : [x | row [label (x id) .. [class : "id"], label (x title), if (x who = "") [nothing, chip "with {x who}"], label "{x holds capitalized}: {x line}." .. [class : "line"]] .. [class : "wait"]]
waiting-view :
  s |
  k : s path
  link ["path.html", [label "Cost of waiting"] .. (if (k ready = false) [[para "Calculating…" .. [class : "quiet"]], if (k has = false) [[para "No activities to price." .. [class : "quiet"]], if (k priced = false) [[heading "{k held} open item{plural (k held)} holding work", para "Select one project for a daily delay cost." .. [class : "quiet why"]], [heading (if (k costing = 0) ["$0 a day", k figure capitalized]), para "{k held} open item{plural (k held)} holding work, {if (k costing = 0) ["none", k costing]} past {if (k costing = 1) ["its", "their"]} float today.{if (k next = "") ["", " The next float runs out after {k next ddmmmyyyy}."]} A working day past an item's float moves the finish a day, which costs {k day} (P50 to P80 of PATH's runs); a day is counted once, however many items wait." .. [class : "quiet why"]] .. (k rows each [x | wait-row x]) .. (if (k more = 0) [[], [para "and {k more} more" .. [class : "quiet"]]])]]])] .. [class : "know"]

#the-figures : "a figure as a tile (the owner, 18DEC2026: the dashboard on the main view): its title, the value big and its words, opening its app; red when it's behind. The cost at P80 against the budget, opening PATH; the share of the work done (its activities' working days, weighted), opening Portfolio, with the areas under it. Three dots until PATH has run"
fig : [go title value words bad | link [go, [label title, label value .. [class : "big"], label words .. [class : "words"]]] .. [class : (if (bad) ["fig late", "fig"])]]
cost-view : [s | k : s path, ready : (k ready and (k get "cost80" != none)), fig ["path.html", "Cost", if (ready and (k cost80 > 0)) [short-money (k cost80), "…"], if (ready and (k budget > 0)) ["at P80, budget {short-money (k budget)}", "at P80"], ready and (k budget > 0) and (k cost80 > (k budget))]]
share-done : [acts | len : [a | weekdays working-days [a start, a finish] max 1], total : (acts fold [0, [t a | t + (len a)]]), if (total = 0) [none, acts fold [0, [t a | t + (len a * ((a get "pct") else 0) / 100)]] * 100 / total + 0.5 floor]]
done-view : [s | done : share-done (in-view [s activities, s view]), column [fig ["portfolio.html", "Progress", if (done = none) ["…", "{done}%"], "by working days", false], areas-view s] .. [class : "done"]]
#the-critical-path : "the critical path: its own finish (PATH's, nothing going wrong) and how many of its activities are still to do, then the next three of them by start, each with its start date; it opens PATH"
critical-view :
  s |
  k : s path
  ids : ((k get "on-path") else [])
  next : (in-view [s activities, s view] keep [a | a id is-in ids] sort-by [a | a start] take 3)
  link ["path.html", [label "Critical path"] .. (if (k ready = false) [[para "Calculating…" .. [class : "quiet"]], if (k has = false) [[para "No activities in this project." .. [class : "quiet"]], [label (k finish ddmmmyyyy) .. [class : "big"], label "Deterministic finish; {ids count} activit{if (ids count = 1) ["y", "ies"]} to do" .. [class : "words"]] .. (next each [a | row [label (a start ddmmmyyyy) .. [class : "when"], label (a name)] .. [class : "crit"]])]])] .. [class : "fig"]

#the-areas : "the areas, a line each: the name, ten blocks for the share done, the percent, and how many working days its finish is past the baseline (red), each opening Schedule on that area; three dots until worked out"
areas-view :
  s |
  column ([label "Areas"] .. (if (s areas count = 0) [[para "Calculating…" .. [class : "quiet"]], s areas each [a | link [a go, [label (a name) .. [class : "name"], row (10 times [i | label "" .. [class : (if (i * 10 <= (a pct + 5)) ["seg on", "seg"])]]) .. [class : "meter"], label "{a pct}%" .. [class : "pct"], if (a variance > 0) [chip "{wdays (a variance)} late" .. [class : "late"], nothing]]] .. [class : "area"]]])) .. [class : "areas"]

#four-d : "under how it fits together, for Harbour Island (the one project with its model in 4D): a small link to the 60-second tour of the island in 4D (Site opens on the 4D itself); nothing for another project"
four-d-view : [s | if (s view project = "harbour-island") [[link ["../lab/4d.html?tour", [label "Model tour (60 s)"]] .. [class : "four-d"]], []]]

#three-weeks-ahead : "the next three weeks, a line a week labelled by its Monday: how many activities in view not done (pct under 100) start in it and finish in it, and how many of those starting are at risk; only those at risk named, each opening PATH (it takes no address for one activity). At risk: held by an open item (PATH's open items holding work), or on PATH's critical path and starting that week (on the home the forecast gives no P80 for one activity, and an activity keeps no need date); none until PATH has run. its head opens PATH; one quiet line when no work starts or finishes in the three weeks"
weeks-ahead :
  activities today path |
  first-day : (monday-of today day-number)
  open : (activities keep [activity | activity pct < 100])
  critical-ids : ((path get "on-path") else [])
  holding : ((path get "holding") else [])
  holders-of : [activity | holding keep [item | activity id is-in (item holds)] each [item | item id]]
  3 times [week |
    week-start : (first-day + (week - 1 * 7))
    within : [day | day-index : day day-number, day-index >= week-start and (day-index < (week-start + 7))]
    starting : (open keep [activity | within (activity start)])
    risks : (starting each [activity | [id : activity id, name : activity name, held-by : holders-of activity, on-path : (activity id is-in critical-ids)]] keep [activity | activity held-by count > 0 or (activity on-path)])
    [monday : week-start date, starts : starting count, finishes : (open keep [activity | within (activity finish)] count), risks : risks]
  ]
week-said : [week | parts : ([if (week starts = 0) ["", "{week starts} start{if (week starts = 1) ["s", ""]}"], if (week finishes = 0) ["", "{week finishes} finish{if (week finishes = 1) ["es", ""]}"], if (week risks count = 0) ["", "{week risks count} at risk"]] keep [part | part != ""]), "Week of {week monday ddmmmyyyy}: {if (parts count = 0) ["nothing starts or finishes", parts join ", "]}"]
risk-said : [activity | "{activity name}: {if (activity held-by count = 0) ["critical", if (activity held-by count = 1) ["held by {activity held-by 1}", "held by {activity held-by count} open items"]]}"]
week-view : [week | column ([label (week-said week) .. [class : "when"]] .. (if (week risks count = 0) [[], [row ((week risks take 3 each [activity | link ["path.html?show={activity id}", [chip (risk-said activity)]]]) .. (if (week risks count > 3) [[label "and {week risks count - 3} more" .. [class : "quiet"]], []]))]])) .. [class : "week"]]
ahead-view : [s | weeks : weeks-ahead [in-view [s activities, s view], s today, s path], column ([link ["path.html", [label "Next three weeks"]] .. [class : "th"]] .. (if (weeks fold [0, [total week | total + (week starts) + (week finishes)]] = 0) [[para "Nothing starts or finishes in them." .. [class : "quiet"]], [column (weeks each [week | week-view week]) .. [class : "weeks"]]])) .. [class : "ahead"]]

#the-notice : "a line for the wall: its title, the box and Post (hidden on the wall), then the line kept, with who posted it and when (big on the wall, under the head); with no line kept, marked empty (the wall leaves it off)"
notice-view : [s | n : s notice, column [label "Display notice", row [text-box [text : s line, on : [on : "line"], hint : "Notice for project display"], button ["Post", [on : "post"]]] .. [class : "post"], if (n text = "") [nothing, row [label (n text) .. [class : "words"], label ([n who, if (n at = "") ["", n at ddmmmyyyy-time]] keep [x | x != ""] join ", ") .. [class : "quiet"]] .. [class : "line"]]] .. [class : (if (n text = "") ["notice empty", "notice"])]]

#how-it-fits : "how it fits together (the owner, 19DEC2026: a nice simple animation that shows all records being the same and the FMC driven schedule tied to BIM and GIS), drawn by the host (fits.js): records of every kind arriving as one shape into one store, PATH's runs spreading the finish on the schedule's bars, the bars raising Harbour Island on its plan with the plan's finish, P50 and P80; it opens Site. Under it, the 60-second tour. Its dates and runs are PATH's, the finish tile's own (one forecast on the page); until PATH has run, those kept with the drawing"
fits-figures : [path | if (path get "has" = true) [[plan : path finish, p50 : path p50, p80 : path p80, runs : path runs], []]]
fits-view : [s | column ([link ["site.html", [label (title-of [s, "fits"]), [tag : "fits"] .. (fits-figures (s path))]]] .. (four-d-view s)) .. [class : "fits"]]
#an-apps-tile : "an app's tile: its figures now and its chart, from its own page (summary and chart); three dots until worked out"
app-view : [s name | t : (s tiles find [x | x name = name]), if (t = none) [link ["{name}.html", [label (title-of [s, name]), para "Calculating…" .. [class : "quiet"]]] .. [class : "tile"], tile [t title, t figures, "{name}.html", t chart]]]
#briefing-tiles : "Only the selected summary tiles are counted, in the project's own update turn. Counts are source statuses, never inferred release or acceptance."
briefing-for : [s | (brief-tiles keep [t | t name is-in (s layout order)]) each [t | [name : t name, data : brief-data [s, t name]]]]
brief-data : [s name | name match
  "field-captures", (rs : (in-view ["field-reports" records, s view]), today : (rs keep [r | (r get "at") includes (s today)] count), ["pulse.html", today, "{rs count} captured in project", false])
  "work-packages", (near : (if (s view project = "harbour-island") [try ["wbs" related [dashboardPackages : true]], []]), rs : (in-view [(if ((near get "ok") = none) [("wbs" records keep [r | r type = "IWP"]), near ok]), s view]), active : (rs keep [r | r status = "In progress"] count), ["pack.html", active, "In progress · {rs count} total", false])
  "walkdowns", (rs : (in-view ["round-plans" records, s view]), open : (rs keep [r | r active = true] count), ["../lab/rounds.html", open, "Recurring checks and walkdown plans", false])
  "requirements-gap", (rs : (in-view ["requirements" records, s view]), met : (rs keep [r | r status = "Met"] count), bad : (rs keep [r | r status = "Not met"] count), ["requirements.html", rs count - met, "{bad} not met · {met} marked met", bad > 0])
  "deliverables", (rs : (in-view ["deliverables" records, s view]), accepted : (rs keep [r | r status = "Accepted"] count), held : (rs keep [r | r status = "Blocked"] count), ["document-workspace.html?kind=deliverables", rs count - accepted, "{held} blocked · {accepted} accepted", held > 0])
  any, ["", 0, "", false]
]
brief-links : [field-captures : "pulse.html", work-packages : "pack.html", walkdowns : "../lab/rounds.html", requirements-gap : "requirements.html", deliverables : "document-workspace.html?kind=deliverables"]
brief-view : [s name | t : (s briefing find [x | x name = name]), if (t = none) [fig [brief-links get name, title-of [s, name], "…", "Counting project records", false], (v : t data, fig [v 1, title-of [s, name], "{v 2}", v 3, v 4])]]
harbour-macros : [rows | rows keep [el | (el get "model") = "harbour-island" and ((el get "detailOf") else "") = ""]]
-- Representative slab elevations supply a lightweight facade grid in the
-- dashboard drawing, not new floors, construction quantities or schedule facts.
site-rows-for : [s | if ("site-model" is-in (s layout order)) [
  (near : (try ["model-elements" related [dashboardModel : true]]),
   all : (in-view [(if ((near get "ok") = none) ["model-elements" records, near ok]), s view]),
   slabs : (all keep [r | ((r get "ifc") else "") = "IfcSlab" and (((r get "detailOf") else "") starts-with "hi-tower-")]),
   (harbour-macros all) each [el | if (el id starts-with "hi-tower-") [(el with ["display-bands", ((slabs keep [r | r detailOf = (el id)]) each [r | (r box) 5])]),el]])
  , []]]
-- The dashboard shows only stored exact links. No fuzzy match or schedule
-- inference: a macro may have no component or an ambiguous legacy name.
site-component : [el cs |
  explicit : ((el get "component") else "")
  same : (if (explicit != "") [cs keep [c | c id = explicit], cs keep [c | c name = (el element)]])
  if (same count = 1) [same 1, none]
]
site-context-for : [s |
  rows : s site-rows
  near : (try ["components" related [dashboardComponents : true]])
  cs : (in-view [(if ((near get "ok") = none) [("components" records keep [c | ((c get "detailOf") else "") = ""]), near ok]), s view])
  matched : (rows each [el | [element : el id, component : site-component [el, cs]]])
  aids : (matched keep [m | m component != none] each [m | (m component get "activity") else ""] keep [id | id != ""] unique)
  acts : (in-view [s activities keep [a | a id is-in aids], s view])
  ws : (((matched keep [m | m component != none] each [m | (m component get "wbs") else ""]) .. (acts each [a | (a get "wbs") else ""])) keep [id | id != ""] unique)
  wb : (if (ws count = 0) [[], (near : (try ["wbs" related [ids : ws]]), if ((near get "ok") = none) [("wbs" records keep [w | w id is-in ws]), near ok])])
  owners : (in-view [wb, s view])
  holding : ((s path get "holding") else [])
  matched each [m |
    c : m component
    a : (if (c = none) [none, acts find [x | x id = (c get "activity")]])
    w : (if (c = none) [none, owners find [x | x id = (if (((c get "wbs") else "") != "") [c wbs, if (a = none) ["", (a get "wbs") else ""]])]])
    count : (if (a = none) [0, holding keep [h | a id is-in (h holds)] count])
    [element : m element, component : (if (c = none) [[], [id : c id, title : ((c get "part") else (c name))]]), activity : (if (a = none) [[], [id : a id, name : a name, start : a start, finish : a finish, pct : (a get "pct"), owner : ((a get "owner") else "")]]), package : (if (w = none) [[], [id : w id, name : w name, type : w type, status : ((w get "status") else "")]]), holds : count, forecast : (s path ready and ((s path get "has") else false))]
  ]
]
site-model-view : [s | [tag : "home-site", items : s site-rows, context : s site-context]]
body-of : [s name | name match ["site-model", site-model-view s,"field-captures", brief-view [s, name], "work-packages", brief-view [s, name], "walkdowns", brief-view [s, name], "requirements-gap", brief-view [s, name], "deliverables", brief-view [s, name], "fits", fits-view s, "finish", finish-view s, "forecast", forecast-view s, "needs", act-view s, "cost", cost-view s, "done", done-view s, "waiting", waiting-view s, "critical", critical-view s, "ahead", ahead-view s, "notice", notice-view s, any, app-view [s, name]]]
#a-tile : "one tile: its body, sized by the layout (classes w and h: columns of 12 and rows; on a phone 4 columns or more is the whole width), its name, width and height for the host's dragging (dash.js); picked, marked. While arranging, a cross that takes it off and a corner to drag that resizes it"
tile-of :
  s name |
  size : size-of [s layout, name]
  edit : (if (s arranging) [[button ["×", [on : "remove", name : name]] .. [hint : "Take off {title-of [s, name]}", class : "off"], label "" .. [class : "grip"]], []])
  column ([body-of [s, name]] .. edit) .. [class : "t w{size 1} h{size 2}{if (s picked = name) [" picked", ""]}", name : name, w : size 1, h : size 2]
#the-picked-tile : "while arranging, the tile picked (a tap, or Enter) gets a row kept at the foot of the screen: its title, Move earlier, Move later, the four sizes (Small, Medium, Wide, Tall) and Take off"
picked-view : [s | name : s picked, if (s arranging = false or (name = "")) [nothing, dock [row ([label (title-of [s, name])] .. ([["Move earlier", [on : "earlier", name : name]], ["Move later", [on : "later", name : name]], ["Small", [on : "size", name : name, w : 3, h : 1]], ["Medium", [on : "size", name : name, w : 3, h : 2]], ["Wide", [on : "size", name : name, w : 12, h : 2]], ["Tall", [on : "size", name : name, w : 6, h : 4]], ["Take off", [on : "remove", name : name]]] each [b | button b])) .. [class : "picked-acts"]]]]
#add-tile : "Add tile: the tiles not on the page, a button each that puts it at the end"
add-view : [s | spare : offered s, column ([label "Add a tile"] .. (if (spare count = 0) [[para "All tiles added." .. [class : "quiet"]], [row (spare each [t | button [t title, [on : "add", name : t name]]]) .. [class : "spare"]]])) .. [pick ["Layout preset", [["", "Choose a layout"], ["overview", "Project overview"], ["field", "Field execution"], ["controls", "Project controls"], ["assurance", "Quality & assurance"]], "", [on : "preset"]] .. [class : "dashboard-preset"]] .. [class : "adding"]]

#draw-marks : "the head (the project, today, Arrange; while arranging Add tile, Reset and Done), what changed as one quiet line, then the tiles on a grid of 12 columns (6 on a tablet, 2 on a phone) the host lets you drag and resize while arranging (dash); a wall screen shows the same tiles on one screen (decision 115)"
draw :
  s |
  named : ((s view projects .. (s view portfolios)) keep [x | x id = (s view project)])
  acts : (if (s arranging) [[button ["Add tile", [on : "adding"]] .. [active : s adding], button ["Reset", [on : "reset"]], button ["Done", [on : "done"]]], [button ["Arrange", [on : "arrange"]]]])
  column ([row ([heading (if (named count = 0) ["Everything", named 1 title]), today-label (s today)] .. acts) .. [class : "head"], changed s .. [class : "since"]] .. (if (s adding) [[add-view s], []]) .. [[tag : "dash"] .. (s layout order each [name | tile-of [s, name]]) .. [class : (if (s arranging) ["arranging", ""])], picked-view s]) .. [class : "home"]

#tests-run-the-pieces : "the figures as tiles (the cost against the budget, the share done with the areas, the critical path), the dashboard drawn from a layout (its order, each tile's size, an app's figures, how it fits together with the tour) and while arranging (the cross, the corner, the picked tile's row, Add tile), the layout's rules (placed, moved, resized, taken off, added, the default put back, kept on Done), the titles and what Add tile offers, an app's tile before and after its figures, the finish and what waiting costs, what changed as one quiet line that unfolds and Mark read, the weeks ahead from made-up activities, an announcement posted, what needs you from made-up records, and the word for what to do"
tests :
  (preset-layout "field") order = (presets field)
  (preset-layout "controls") sizes = (default-layout sizes)
  (preset-layout "invalid") = default-layout
  (brief-view [start .. [briefing := [[name : "field-captures", data : ["pulse.html", 4, "681 captured in project", false]]]], "field-captures"]) 2 text = "4"
  (k : [ready : true, has : true, finish : "2031-06-27", p80 : "2031-12-05", base : "2031-06-30", slip80 : 114, cost80 : 8401308000, budget : 7990000000, wait80 : 0, held : 12, on-path : ["y"]], s : start .. [path := k, activities := [[id : "x", project : "harbour-island", name : "Dig", start : "2027-04-19", finish : "2027-04-23", pct : 100], [id : "y", project : "harbour-island", name : "Pour", start : "2027-04-26", finish : "2027-05-07", pct : 0]], areas := [[id : "a", name : "Tunnel", go : "schedule.html?show=a", pct : 64, variance : 12], [id : "b", name : "Towers", go : "schedule.html?show=b", pct : 30, variance : 0]]], c : cost-view s, d : done-view s, p : critical-view s, [c each [x | x text], c class, d 1 2 text, d 2 2 1 text, d 2 2 2 class, d 2 2 3 text, d 2 2 4 text, d 2 3 4 = nothing, p 2 text, p 3 text, p 4 each [x | x text], (cost-view start) 2 text, (critical-view start) 2 text, share-done [] = none]) = [["Cost", "$8.4B", "at P80, budget $8B"], "fig late", "33%", "Tunnel", "meter", "64%", "12 working days late", true, "27JUN2031", "Deterministic finish; 1 activity to do", ["26APR2027", "Pour"], "…", "Calculating…", true]
  (d : draw (start .. [view := view-for-tests, apps := [[name : "rfi", title : "RFIs"]], tiles := [[name : "rfi", title : "RFIs", figures : [[4, "open"], [1, "late", late : true]], chart : nothing]], layout := [order : ["finish", "rfi", "fits"], sizes : [rfi : [6, 1]]]]), dash : d 3, [d 1 1 text, d 1 3 text, d 2 tag, d 4 tag, dash tag, dash count, dash class, dash each [t | t name], dash each [t | t class], dash 2 1 go, dash 2 1 2 4 class, dash 1 1 1 text, dash 3 1 1 go, dash 3 1 1 2 tag, dash 3 1 2 go]) = ["Harbour Island", "Arrange", "nothing", "nothing", "dash", 3, "", ["finish", "rfi", "fits"], ["t w4 h2", "t w6 h1", "t w12 h3"], "rfi.html", "late", "Finish forecast", "site.html", "fits", "../lab/4d.html?tour"]
  (s : start .. [view := view-for-tests, arranging := true, picked := "cost", layout := [order : ["cost", "needs"], sizes : []]], d : draw s, [d 1 each [x | x text], d 3 class, d 3 1 2 text, d 3 1 2 on, d 3 1 2 hint, d 3 1 3 class, d 3 1 class, d 3 2 class, d 4 1 each [x | x text], d 4 1 4 on, (draw (s .. [adding := true])) 3 2 count, (draw (s .. [adding := true])) 3 2 1 on]) = [["Harbour Island", "today 19APR2027", "Add tile", "Reset", "Done"], "arranging", "×", [on : "remove", name : "cost"], "Take off Cost", "grip", "t w3 h1 picked", "t w4 h4", ["Cost", "Move earlier", "Move later", "Small", "Medium", "Wide", "Tall", "Take off"], [on : "size", name : "cost", w : 3, h : 1], 14, [on : "add", name : "site-model"]]
  (s : start .. [who := "Priya Raman", arranging := true, layout := default-layout .. [order := ["needs", "finish", "cost", "done", "waiting", "critical", "rfi", "ahead", "portfolio", "risks", "safety", "daily", "notice"]]], a : update [s, [on : "place", name : "rfi", to : 2]], b : update [a, [on : "size", name : "rfi", w : 20, h : 0]], c : update [b, [on : "grow", name : "fits", w : -1, h : 1]], e : update [c, [on : "remove", name : "notice"]], f : update [e, [on : "add", name : "notice"]], g : update [f, [on : "earlier", name : "notice"]], h : update [g, [on : "reset"]], kept : update [c, [on : "done"]], [a layout order take 3, b layout sizes rfi, c layout sizes fits, e layout order count, f layout order last, f picked, g layout order last, h layout = default-layout, kept arranging, kept layout sizes fits, (update [s, [on : "pick", name : "cost"]]) picked, (update [s .. [picked := "cost"], [on : "pick", name : "cost"]]) picked, (update [s, [on : "later", name : "fits"]]) layout order take 2, layout-id (s who)])  = [["needs", "rfi", "finish"], [12, 1], [11, 4], 12, "notice", "notice", "daily", true, false, [11, 4], "cost", "", ["needs", "finish"], "layout-priya-raman"]
  [placed [["a", "b", "c", "d"], "d", 1], placed [["a", "b", "c", "d"], "a", 3], placed [["a", "b", "c"], "b", 9], moved [["a", "b", "c"], "b", 1], moved [["a", "b", "c"], "a", -1], moved [["a", "b", "c"], "x", 1], size-of [[order : [], sizes : [x : [2, 3]]], "x"], size-of [[order : [], sizes : []], "nobody"], fit ["x", 1, 9], fit ["fits", 2, 1], size-of [[order : [], sizes : [fits : [12, 1]]], "fits"]] = [["d", "a", "b", "c"], ["b", "c", "a", "d"], ["a", "c", "b"], ["a", "c", "b"], ["a", "b", "c"], ["a", "b", "c"], [2, 3], [4, 2], [2, 4], [4, 3], [12, 3]]
  (s : start .. [apps := [[name : "portfolio", title : "Portfolio schedule"], [name : "punch", title : "Punch list"]], catalogue := [[name : "portfolio", title : "Milestones ahead"], [name : "punch", title : "Punch list"]], layout := [order : ["fits", "punch"], sizes : []]], [title-of [s, "portfolio"], title-of [s, "punch"], title-of [s, "needs"], title-of [s, "gone"], offered s each [t | t name], (app-view [s, "punch"]) each [x | x text], (app-view [s .. [tiles := [[name : "punch", title : "Punch list", figures : [[4, "open"]], chart : row [label "4"] .. [class : "spark"]]]], "punch"]) 3 1 class]) = ["Milestones ahead", "Punch list", "Actions for today", "gone", ["site-model", "finish", "forecast", "needs", "cost", "done", "waiting", "critical", "ahead", "notice", "portfolio", "field-captures", "work-packages", "walkdowns", "requirements-gap", "deliverables"], ["Punch list", "Calculating…"], "spark"]
  (k : [ready : true, has : true, finish : "2027-05-06", p10 : "2027-05-05", p50 : "2027-05-10", p80 : "2027-05-14", p90 : "2027-05-18", runs : 300, bars : [[h : 1, part : "early"], [h : 8, part : "likely"], [h : 3, part : "late"]], base : "2027-05-04", slip : 2, slip50 : 4, slip80 : 8, priced : true, held : 3, costing : 1, figure : "$400 to $1,300 a day", day : "$400 to $1,300", next : "2027-04-23", rows : [[id : "rfi-006", title : "Tie-downs for the stacked offices", who : "Rui Costa", holds : "holds Upper office through component-upper", line : "its float ran out 16APR2027: $400 to $1,300 a day now"]], more : 0, sum : [["06MAY2027", "finish"]]], s : start .. [path := k], f : finish-view s, w : waiting-view s, [f 2 text, f 3 each [b | b class], f 5 text, f 5 class, f 6 text, w 2 text, w 3 text, w 4 each [x | x text], (on-baseline (k .. [slip50 := 0])) text, (on-baseline (k .. [slip50 := -3, slip80 := 0])) text, (on-baseline (k .. [base := ""])) text, path-alone (k .. [slip := 0]), (waiting-view (s .. [path := k .. [priced := false]])) 2 text, (waiting-view (s .. [path := k .. [costing := 0, figure := "nothing a day today"]])) 2 text]) = ["10MAY2027 to 14MAY2027", ["b h1 early", "b h8 likely", "b h3 late"], "Past the baseline (04MAY2027): 4 working days at P50, 8 working days at P80.", "late", "Half of PATH's 300 runs finish by 10MAY2027, four in five by 14MAY2027. The deterministic schedule gives 06MAY2027, 2 working days past the baseline.", "$400 to $1,300 a day", "3 open items holding work, 1 past its float today. The next float runs out after 23APR2027. A working day past an item's float moves the finish a day, which costs $400 to $1,300 (P50 to P80 of PATH's runs); a day is counted once, however many items wait.", ["rfi-006", "Tie-downs for the stacked offices", "with Rui Costa", "Holds Upper office through component-upper: its float ran out 16APR2027: $400 to $1,300 a day now."], "On the baseline (04MAY2027) at P50, 8 working days past it at P80.", "P80 within baseline (04MAY2027).", "No baseline saved.", "The deterministic schedule gives 06MAY2027, the baseline's date.", "3 open items holding work", "$0 a day"]
  (s : update [start .. [view := view-for-tests, path := [ready : true, has : false]], [on : "project", is : "elsewhere"]], [s view project, s path ready]) = ["elsewhere", false]
  (s : start .. [view := view-for-tests, log := log-for-tests], d : changed s, e : changed (update [s, [on : "since"]]), [d count, d 1 text, d 1 on, d 1 class, e 2 1 text, e 2 2 text, e 3 = nothing, e 4 1 text, e 4 1 on, (update [update [s, [on : "since"]], [on : "since"]]) unfolded, kind-said [kind : "punch", how-many : 1], kind-said [kind : "model-elements", how-many : 2], kind-said [kind : "packages", how-many : 1]]) = [1, "Changes since your last visit: 3 RFIs, 1 daily report", [on : "since"], "fold", "rfi-004 Ramp length for 1 in 15 within the pad changed by Priya Raman", "19APR2027 14:05", true, "Mark read", [on : "seen"], false, "1 punch item", "2 model-elements", "1 design package"]
  (s : update [start .. [view := view-for-tests, log := log-for-tests, unfolded := true], [on : "seen"]], [s looked, s log changes count, s log kinds, s unfolded, changed s = nothing]) = [812, 0, [], false, true]
  (known : [ready : true, on-path : ["a-2", "a-4"], holding : [[id : "rfi-004", holds : ["a-3"]], [id : "submittal-04", holds : ["a-3", "a-9"]]]], ws : weeks-ahead [activities-for-tests, "2027-04-19", known], v : ahead-view (start .. [view := view-for-tests, activities := activities-for-tests, path := known]), [ws each [w | [w monday, w starts, w finishes, w risks each [a | a id]]], monday-of "2027-04-25", v 2 each [w | w 1 text], v 2 1 2 1 go, v 2 1 2 1 1 text, v 2 3 2 1 1 text, (weeks-ahead [activities-for-tests, "2027-04-19", [ready : false]]) each [w | w risks count], (ahead-view (start .. [view := view-for-tests, activities := activities-for-tests])) 2 1 1 text, (ahead-view start) 2 text]) = [[["2027-04-19", 1, 2, ["a-2"]], ["2027-04-26", 0, 0, []], ["2027-05-03", 1, 1, ["a-3"]]], "2027-04-19", ["Week of 19APR2027: 1 starts, 2 finish, 1 at risk", "Week of 26APR2027: nothing starts or finishes", "Week of 03MAY2027: 1 starts, 1 finishes, 1 at risk"], "path.html?show=a-2", "Temporary power: critical", "Inspection: held by 2 open items", [0, 0, 0], "Week of 19APR2027: 1 starts, 2 finish", "Nothing starts or finishes in them."]
  (risk : [id : "a", name : "Pour", held-by : ["rfi-1"], on-path : false], w : week-view [monday : "2027-04-19", starts : 4, finishes : 0, risks : [risk, risk, risk, risk .. [held-by := []]]], [w 1 text, w 2 count, w 2 4 text, risk-said risk]) = ["Week of 19APR2027: 4 start, 4 at risk", 4, "and 1 more", "Pour: held by rfi-1"]
  (s : posted [start .. [view := view-for-tests, who := "Priya Raman", line := "Pour at 07:00"], "2027-04-19 06:30"], n : notice-view s, [s notice text, s notice id, s line, n 1 text, n 3 1 text, n 3 2 text, (notice-view start) 3 = nothing, (update [s, [on : "line", text : "x"]]) line, (update [start, [on : "post"]]) notice text]) = ["Pour at 07:00", "announcement-harbour-island", "", "Display notice", "Pour at 07:00", "Priya Raman, 19APR2027 06:30", true, "x", ""]
  (needs : [[app : "rfi", id : "rfi-002", title : "Stair risers", late : 0, word : "Answer"], [app : "punch", id : "punch-03", title : "Touch up the ramp rail", late : 1, word : "Check"], [app : "rfi", id : "rfi-004", title : "Ramp length", late : 4, word : "Answer"], [app : "submittals", id : "submittal-04", title : "Lift plan", late : 0, word : "Review"], [app : "change-orders", id : "potential-change-02", title : "Stair to 180 mm risers", late : 0, word : "Decide"], [app : "minutes", id : "action-01", title : "Redesign the stair", late : 0, word : "Do"]], a : act-view (start .. [todo := needs, path := [ready : true, at-risk : ["submittal-04"]]]), [a 1 go, a 1 1 text, a 2 each [line | line 1 text], a 2 1 go, a 2 1 each [kid | kid text], (a 2 1 3 get "class"), a 2 2 3 text, a 2 3 each [kid | kid text], a 2 count = 3, a 3 go, a 3 1 text, (act-view start) 2 text, (act-view (start .. [todo := (needs take 1)])) 3 1 text]) = ["today.html", "Actions for today", ["submittal-04", "rfi-004", "punch-03"], "submittals.html?show=submittal-04", ["submittal-04", "Lift plan", "At risk", "Review"], none, "Late 4 days", ["punch-03", "Touch up the ramp rail", "Late 1 day", "Check"], true, "today.html", "View all in TODAY", "No actions due now.", "View all in TODAY"]
  [to-do [app : "rfi", r : [status : "Draft"]], to-do [app : "rfi", r : [status : "Answered"]], to-do [app : "rfi", r : [status : "Open"]], to-do [app : "submittals", r : [status : "Under review"]], to-do [app : "punch", r : [status : "Done"]], to-do [app : "change-orders", r : [status : "Pending"]], to-do [app : "minutes", r : [status : "Open"]], days-late [[status : "Open", due : "2027-04-15"], "2027-04-19"], days-late [[status : "Open", due : "2027-04-21"], "2027-04-19"], days-late [[status : "Closed", due : "2027-04-15"], "2027-04-19"], days-late [[status : "Pending"], "2027-04-19"]] = ["Send", "Close", "Answer", "Review", "Check", "Decide", "Do", 4, 0, 0, 0]

  (default-layout order 1) = "site-model"
  (size-of [default-layout, "site-model"]) = [8, 4]
  (default-layout order) = ["site-model", "needs", "safety", "work-packages", "forecast", "ahead"]
  (fit ["site-model", 1, 1]) = [4, 2]
  (migrated-layout [order : ["cost", "finish"], sizes : [cost : [5, 2]]]) = [order : ["site-model", "cost", "finish"], sizes : [cost : [5, 2]]]
  (migrated-layout [order : ["cost"], sizes : [], site-model-layout : true]) order = ["cost"]
  (harbour-macros [[id : "a", model : "harbour-island", element : "Tower", box : [0, 1, 2, 3, 4, 5], shapes : [[0, 1, 2, 3, 4, 5]]], [id : "b", model : "harbour-island", detailOf : "a"], [id : "c", model : "other"]]) 1 id = "a"
  (site-model-view (start .. [view := view-for-tests])) tag = "home-site"
  (k : [ready : true, has : true, p50 : "2027-05-10", p80 : "2027-05-14", base : "2027-05-04", slip80 : 8, cost80 : 12000000, budget : 10000000], f : forecast-view (start .. [path := k]), [f go, f 2 text, f 3 text, f 4 text, f 4 class, f 5 class]) = ["path.html", "10MAY2027 – 14MAY2027", "P50 – P80 finish", "P80 8 working days past baseline", "late", "forecast-cost"]
