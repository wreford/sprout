title : "Project home"

kind : "app"

requires : ["save", "apps", "later"]

about : "One page for the project in view. It opens on the site drawn in the low sun, the whole screen, with the five figures over its foot; then the three things only TaskIAP knows, drawn big. The finish: the P50 to P80 finish from PATH's own runs as a small chart of where the runs land, the critical path's date, and whether it is on the baseline. What waiting costs: ring 3's cost of waiting, as PATH works it out, for every open item holding work: today's figure a day (only the items past their float, a day counted once), then the items whose float runs out first, each with what it holds and through what, who holds it, and free until which day, then how much a day. The site: the model as built today, small; a tap opens Site. Each opens its app. Then Action required: only what a person can act on, by TODAY's own rules (RFIs with you or late, submittals waiting on review, punch items to check, changes to decide, a meeting's actions due), five at most, a line each (the id, the title, late with its days or at risk, and the word for what to do), each opening the record in its app, then all of them in TODAY (meeting actions open in the Action log). Then what changed since you last looked, as one quiet line of counts by kind (3 RFIs, 2 punch items, the first three kinds, then how many more); a tap unfolds the list (who changed which record, and when), where Mark read clears it. Then the next three weeks, a line a week: how many activities start, finish and are at risk; only those at risk named, each opening PATH. Then a line for the wall: typed and posted here, kept as the project's announcement and shown big on the wall. Then the apps as plain rows, each with its few figures now (RFIs 4 open, 1 late, 2 with you) and, where its page draws one, its chart, worked out by that app's own page (its summary and chart), and the row opens it. Arrange puts the rows in your order and hides the ones you don't want (Up, Down, Hide, then Done), kept as one record for you alone. The page draws at once and fills in after: the finish and waiting, then the apps' figures, then the site. Under the project's name, one line says what TaskIAP does. On a phone the sentences that explain the finish and what waiting costs, and Arrange, are left off (PATH explains them; a tap opens it). The project is the one picked in the bar on top, CORE's too. Everything updates when anything is written, here or in another tab. Late is red; nothing is ranked. The project, people and records are CORE's demonstration: made up."

#receipt : "the home writes two things of its own, the reader's mark (seen) and their arrangement of the tiles (layouts), neither the person's change to the project; the rest written in its turns is other apps' pages keeping the demonstration's records as they first open (Site's model, its place and laydown; the daily reports; the toolbox talks): bookkeeping, never shown in the time bar as the person's change, nor what Undo takes back. The line for the wall (announcements) is the person's: it shows"
receipt : [quiet : ["seen", "layouts", "model-elements", "model-sites", "laydown", "daily", "toolbox-talks"]]

view-for-tests : [project : "harbour-island", projects : [[id : "harbour-island", title : "Harbour Island", portfolio : ""], [id : "elsewhere", title : "Elsewhere", portfolio : ""]], portfolios : []]
#log-for-tests : "the change log as the host's changes-since gives it: two changes, one to a record of another project"
log-for-tests : [last : 812, more : 0, kinds : [[kind : "rfis", project : "harbour-island", how-many : 3], [kind : "punch", project : "elsewhere", how-many : 1], [kind : "daily", project : "harbour-island", how-many : 1]], changes : [[n : 812, at : "19APR2027 14:05", kind : "rfis", id : "rfi-004", title : "Ramp length for 1 in 15 within the pad", project : "harbour-island", who : "Priya Raman", added : false, gone : false], [n : 811, at : "19APR2027 13:40", kind : "punch", id : "punch-09", title : "Core wall patch", project : "elsewhere", who : "Priya Raman", added : true, gone : false]]]
#tiles-for-tests : "three apps' tiles with no figures yet, for the tests of Arrange"
tiles-for-tests : [[name : "rfi", title : "RFIs", figures : [], chart : nothing], [name : "punch", title : "Punch list", figures : [], chart : nothing], [name : "daily", title : "Daily report", figures : [], chart : nothing]]
#activities-for-tests : "made-up activities for the look-ahead from Monday 19APR2027: one under way, one starting this week, one in the week after next, one beyond 21 days, one done"
activities-for-tests : [[id : "a-1", project : "harbour-island", name : "Washroom trailer", crew : "site crew", start : "2027-04-15", finish : "2027-04-20", pct : 20], [id : "a-2", project : "harbour-island", name : "Temporary power", crew : "electrician", start : "2027-04-21", finish : "2027-04-23", pct : 0], [id : "a-3", project : "harbour-island", name : "Inspection", crew : "", start : "2027-05-04", finish : "2027-05-04", pct : 0], [id : "a-4", project : "harbour-island", name : "Fit-out", crew : "carpenters", start : "2027-05-11", finish : "2027-05-14", pct : 0], [id : "a-5", project : "harbour-island", name : "Gravel pad", crew : "site crew", start : "2027-04-06", finish : "2027-04-13", pct : 100]]

start :
  today : "2027-04-19", who : "", view : [project : "ALL", projects : [], portfolios : []], begin : [on : "begin"], apps : [], tiles : [], looked : 0, log : [last : 0, more : 0, kinds : [], changes : []], unfolded : false, todo : [], path : [ready : false], scene : nothing, areas : [], arranging : false, layout : [order : [], hidden : []], activities : [], line : "", notice : [text : "", who : "", at : ""]

#a-tools-figures : "an app's few figures now and, when its page has a word chart, its chart, both from the same state (its own page once begun with the project in view, its summary and chart); none for a page with neither, and no figures for one with a chart alone"
figured : [s name | a : name app, summed : (a get "summary" != none), if (summed or (a get "chart" != none)) [(st : (name begun-with (s begin with ["project", s view project])), [figures : (if (summed) [a summary st, []]), chart : charted [a, st]]), [figures : [], chart : nothing]]]
#a-tiles-chart : "charted [page, state]: the page's chart word sent its state, for its tile; nothing when the page has no chart word, or its chart is another kind of thing (the org chart's takes two inputs) or fails: a tile's chart never stops the home"
charted : [a st | if (a get "chart" = none) [nothing, (c : (try [a chart st]), if (c get "ok" = none) [nothing, c ok])]]
#ids-of-a-person : "the person's part of the ids of what the home keeps for them: their name in small words, or someone"
person-id : [who | if (who = "") ["someone", who small words join "-"]]
looked-id : [who | "looked-{person-id who}"]
layout-id : [who | "layout-{person-id who}"]
announcement-id : [project | "announcement-{project}"]

#first-open : "the list of apps, who is using it, the project in view, what needs them (needs-you), the reader's mark (the change log's number when they last looked) and the changes since, their arrangement of the tiles, the activities (for the look-ahead) and the project's line for the wall, drawn at once; then, a turn each so the page is never held: the finish and what waiting costs (knows), each app's figures (figures), the site (site)"
opened :
  s e |
  mark : ("seen" records keep [x | x id = (looked-id (e who))])
  arrangement : ("layouts" records keep [x | x id = (layout-id (e who))])
  go : [on : "knows"] later
  t : s .. [today := e today, who := e who, view := (e project view-of), begin := e, apps := (if (e get "apps" = none) [[], e apps]), looked := (if (mark count = 0) [0, mark 1 n]), layout := (if (arrangement count = 0) [[order : [], hidden : []], [order : (arrangement 1 order), hidden : (arrangement 1 hidden)]]), activities := "activities" records, notice := announced (e project)]
  needing : needs-you t
  t .. [log := changes-since (t looked), todo := needing]
#own-pages : "what needs the person read again with the apps' figures (so a change of project or a record written elsewhere shows there too); the apps with a page of their own: 1.0's registers (one shared page, register.sp) aren't tiles yet, since working out 21 more summaries in one turn took the home past its time"
own : [x | x name app get "title" != "Register"]
refreshed : [s | needing : needs-you s, ts : (s apps keep [x | own x] each [x | f : (if (x name = "path" and (s path ready)) [[figures : (s path sum), chart : (s path chart)], figured [s, x name]]), [name : x name, title : x title, figures : f figures, chart : f chart]]), s .. [tiles := ts, log := changes-since (s looked), todo := needing]]

#rec-name : "a record's title, or its name, or nothing"
rec-name : [r | t : (r get "title"), n : (r get "name"), if (t = none or (t = "")) [n else "", t]]

#needs-you : "what needs the person now, by TODAY's own words, not a copy of its rules: its asks (RFIs with you or late, submittals waiting on review, punch items to check, changes to decide, a meeting's actions due), its needing, and its waiting (so what they put away until later is left out, as TODAY leaves it); each with its app, id, title, how many days late (0 when it isn't) and the word for what to do; none when TODAY isn't there"
needs-you :
  s |
  today-page : "today" app
  pages : ((s begin get "pages") else [])
  if (today-page get "asks" = none)
    []
    (found : (today-page asks keep [ask | (ask app) is-in pages] fold [[], [cards ask | cards .. (today-page needing [ask, in-view [ask kind records, s view], s today])]]), (today-page waiting (today-page start .. [today := s today, cards := found, laters := ("later" records keep [put-away | put-away who = (s who)])])) each [card | [app : card app, id : card id, title : rec-name (card r), late : days-late [card r, s today], word : to-do card]])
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
known :
  t p |
  i50 : (weekdays index (p said p50))
  i80 : (weekdays index (p said p80))
  bars : (p bars)
  base : (in-view [t acts, t view] fold ["", [m x | if (x get "bfinish" != none and (x bfinish > m)) [x bfinish, m]]])
  ws : p waits
  waits : (ws items keep [x | x under-way = false] sort-by [x | x free] each [x | r : (x kind records keep [z | z id = (x id)]), [id : x id, title : (if (r count = 0) ["", rec-name (r 1)]), who : (if (r count = 0) ["", r 1 ball]), holds : holds-said [x, p acts], line : wait-line [x, ws]]])
  [ready : true, has : true, finish : p finish, p10 : (p said p10), p50 : (p said p50), p80 : (p said p80), p90 : (p said p90), runs : (p said runs), bars : bars, base : base, slip : (if (base = "") [0, weekdays index (p finish) - (weekdays index base)]), slip50 : (if (base = "") [0, i50 - (weekdays index base)]), slip80 : (if (base = "") [0, i80 - (weekdays index base)]), priced : p cost, held : (ws items count), costing : (ws items keep [x | x costing] count), figure : wait-today ws, day : money-range [ws day p50, ws day p80], next : ws next, rows : (waits take 3), more : (waits count - 3 max 0), cost80 : (if (p cost) [p said cost p80, 0]), budget : (bud : (t projects keep [x | x id = (t view project)]), if (bud count = 0) [0, (bud 1 get "budget") else 0]), wait80 : (ws today p80), on-path : (p rows keep [x | x critical and (x pct < 100)] each [x | x id]), holding : (p items each [item | [id : item id, holds : item holds]]), at-risk : (ws items keep [item | item under-way = false and (item free <= (t today day-number + 7 date))] each [item | item id])]

#the-site-now : "the site as built today, from the Site app's own page (its view-of-site, the model alone): small on the home, and a tap opens Site"
sited :
  s |
  a : "site" app
  if (a get "view-of-site" = none)
    s
    (st : ("site" begun-with (s begin with ["project", s view project])), here : (a site-of st), ar : areas-now s, s .. [scene := (if (here = none) [nothing, (a view-of-site [st .. [show := "model"], here]) .. [class : "small"]]), areas := ar])
#the-areas-now : "the project's areas as Portfolio's bars (its own page, begun with the project in view): each area's share done and how far its finish is from the baseline"
areas-now : [s | a : "portfolio" app, if (a get "rows-of" = none) [[], a rows-of ("portfolio" begun-with (s begin with ["project", s view project])) keep [r | r get "group" = none]]]

#seen : "the changes marked read: the reader's mark kept (the log's number now), and the list empties"
seen : [s | "seen" save [id : looked-id (s who), who : s who, n : (s log last)], s .. [looked := (s log last), log := s log .. [changes := [], more := 0, kinds := []], unfolded := false]]

#arranging : "the tiles in the person's order, the hidden ones left out: the order kept for them (a new app not in it goes last), the hidden names; one record a person (layouts), written each time they move or hide one"
in-order : [ts order | (order each [n | ts find [t | t name = n]] keep [t | t != none]) .. (ts keep [t | t name is-in order = false])]
order-now : [s | in-order [s tiles, s layout order] each [t | t name]]
shown : [s | in-order [s tiles, s layout order] keep [t | t name is-in (s layout hidden) = false]]
#moved : "moved [names, name, by]: the names with one moved a place up (by -1) or down (by 1); at an end, or not there, they stay as they are"
moved : [names name by | i : (names place-of [x | x = name]), j : (if (i = none) [0, i + by]), if (j < 1 or (j > (names count))) [names, names count times [k | if (k = i) [names j, if (k = j) [names i, names k]]]]]
layout-kept : [s l | "layouts" save [id : layout-id (s who), who : s who, order : l order, hidden : l hidden], s .. [layout := l]]

#the-line-for-the-wall : "the project's announcement (announcements, one a project): the line as typed (line), and the one kept (notice: text, who, at), read when the home opens and when the project changes; Post saves it with who posted it and when (today at the time now) and shows it; an empty line posts nothing"
announced : [project | found : ("announcements" records keep [x | x id = (announcement-id project)]), if (found count = 0) [[text : "", who : "", at : ""], found 1]]
posted : [s at | n : [id : announcement-id (s view project), project : (s view project), text : s line, who : s who, at : at], "announcements" save n, s .. [notice := n, line := ""]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "knows", (go : [on : "figures"] later, knows state)
    "figures", (go : [on : "site"] later, refreshed state)
    "site", sited state
    "project", (go : [on : "knows"] later, state .. [view := state view .. [project := event is], path := start path, scene := nothing, notice := announced (event is)])
    "since", state .. [unfolded := (state unfolded = false)]
    "seen", seen state
    "arrange", state .. [arranging := true]
    "done", state .. [arranging := false]
    "up", layout-kept [state, state layout .. [order := moved [order-now state, event name, -1]]]
    "down", layout-kept [state, state layout .. [order := moved [order-now state, event name, 1]]]
    "hide", layout-kept [state, state layout .. [order := order-now state, hidden := (state layout hidden .. [event name]) unique]]
    "show", layout-kept [state, state layout .. [hidden := (state layout hidden keep [n | n != (event name)])]]
    "line", state .. [line := event text]
    "post", (if (state line = "") [state, posted [state, state today at-now]])
    any, state

#action-required : "Action required: what needs the person now (needs-you), five at most: the late first (the most days late on top), then those at risk (an open item PATH says holds work, its float run out or running out within a week), then the rest in TODAY's order; a line each: the id, the title, a chip (late with its days, red; or at risk) and the word for what to do, the whole line opening the record in its app (its show address, as the quick switcher opens one); under them, all of them in TODAY. With nothing to do, one plain line"
act-view :
  s |
  soon : ((s path get "at-risk") else [])
  todo : s todo
  ordered : (todo keep [item | item late > 0] sort-by [item | 0 - (item late)]) .. (todo keep [item | item late = 0 and (item id is-in soon)]) .. (todo keep [item | item late = 0 and (item id is-in soon = false)])
  column ([label "Action required"] .. (if (todo count = 0) [[para "Nothing needs you now." .. [class : "quiet"]], [column (ordered take 5 each [item | todo-line [item, item id is-in soon]]) .. [class : "todos"], link ["today.html", [label "All of them in TODAY"]] .. [class : "all"]]])) .. [class : "act"]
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
    column ([button ["Since you last looked: {tallies take 3 each [tally | kind-said tally] join ", "}{more-said (tallies drop 3)}", [on : "since"]] .. [class : "fold"]] .. (if (s unfolded) [(cs each [c | app : ((c get "app") else ""), row [(if (app = "" or (c gone)) [para (said c), link ["{app}.html?show={c id}", [para (said c)]]]), label (c at) .. [class : "when"]] .. [class : "changed"]]) .. [if (s log more = 0) [nothing, para "and {s log more} more" .. [class : "quiet"]], row [button ["Mark read", [on : "seen"]]]], []]))

#the-finish : "the finish, big: the P50 to P80 finish, where the runs land as a small chart (the bars from P50 to P80 lit), its ends dated, then in a sentence what the runs and the critical path say and how far the P50 and the P80 are past the baseline in working days (late in red; never green), and smaller, the runs and the critical path's own date. The whole of it opens PATH"
plural : [n | if (n = 1) ["", "s"]]
wdays : [n | "{n} working day{plural n}"]
on-baseline : [k | if (k base = "") [para "No baseline kept yet." .. [class : "quiet"], if (k slip80 <= 0) [para "Inside the baseline ({k base ddmmmyyyy}), even at P80.", if (k slip50 <= 0) [para "On the baseline ({k base ddmmmyyyy}) at P50, {wdays (k slip80)} past it at P80." .. [class : "late"], para "Past the baseline ({k base ddmmmyyyy}): {wdays (k slip50)} at P50, {wdays (k slip80)} at P80." .. [class : "late"]]]]]
path-alone : [k | "The critical path alone, nothing going wrong, gives {k finish ddmmmyyyy}{if (k base = "") ["", if (k slip > 0) [", {wdays (k slip)} past the baseline", if (k slip = 0) [", the baseline's date", ", {wdays (0 - (k slip))} ahead of the baseline"]]]}."]
finish-view :
  s |
  k : s path
  link ["path.html", [label "The finish"] .. (if (k ready = false) [[para "Working it out…" .. [class : "quiet"]], if (k has = false) [[para "No activities with this project in view." .. [class : "quiet"]], [heading "{k p50 ddmmmyyyy} to {k p80 ddmmmyyyy}", row (k bars each [b | label "" .. [class : "b h{b h} {b part}"]]) .. [class : "spark"], row [label (k p10 ddmmmyyyy) .. [class : "quiet"], label "P50 to P80" .. [class : "quiet"], label (k p90 ddmmmyyyy) .. [class : "quiet"]] .. [class : "ends"], on-baseline k, para "Half of PATH's {k runs} runs finish by {k p50 ddmmmyyyy}, four in five by {k p80 ddmmmyyyy}. {path-alone k}" .. [class : "quiet why"]]]])] .. [class : "know"]

#what-waiting-costs : "what waiting costs, big: today's figure a day for everything open that holds work (only the items past their float; a day counted once however many wait: the finish moves one day a day), as a range from PATH's runs or one figure when its ends are the same; then in a sentence how many items hold work, how many are past their float, when the next float runs out and what a day costs from then; then the items whose float runs out first, each with who holds it, what it holds and through what, and its own line (free until a day, then so much a day). Nobody is ranked: the items are in order of the day. With more than one project in view PATH has no cost a day, and it says so"
wait-row : [x | row [label (x id) .. [class : "id"], label (x title), if (x who = "") [nothing, chip "with {x who}"], label "{x holds capitalized}: {x line}." .. [class : "line"]] .. [class : "wait"]]
waiting-view :
  s |
  k : s path
  link ["path.html", [label "What waiting costs"] .. (if (k ready = false) [[para "Working it out…" .. [class : "quiet"]], if (k has = false) [[para "Nothing to price with this project in view." .. [class : "quiet"]], if (k priced = false) [[heading "{k held} open item{plural (k held)} holding work", para "Pick one project to see what a day of waiting costs: with more than one in view PATH has no cost a day." .. [class : "quiet why"]], [heading (if (k costing = 0) ["$0 a day", k figure capitalized]), para "{k held} open item{plural (k held)} holding work, {if (k costing = 0) ["none", k costing]} past {if (k costing = 1) ["its", "their"]} float today.{if (k next = "") ["", " The next float runs out after {k next ddmmmyyyy}."]} A working day past an item's float moves the finish a day, which costs {k day} (P50 to P80 of PATH's runs); a day is counted once, however many items wait." .. [class : "quiet why"]] .. (k rows each [x | wait-row x]) .. (if (k more = 0) [[], [para "and {k more} more" .. [class : "quiet"]]])]]])] .. [class : "know"]

#the-strip : "the war room's strip (the owner, 18DEC2026: the dashboard on the main view): five figures across the top, each opening its app: the finish at P80 and how far past the baseline, the cost at P80 against the budget, what waiting costs a day today and how many items hold work, how many of the things that need you are late, and the share of the work done (its activities' working days, weighted). Red when it's behind. Three dots until PATH has run"
strip-view :
  s |
  k : s path
  ready : (k ready and (k get "p80" != none))
  late : (s todo keep [item | item late > 0] count)
  acts : in-view [s activities, s view]
  len : [a | weekdays working-days [a start, a finish] max 1]
  total : (acts fold [0, [t a | t + (len a)]])
  done : (if (total = 0) [0, acts fold [0, [t a | t + (len a * ((a get "pct") else 0) / 100)]] * 100 / total + 0.5 floor])
  figs : [fig ["path.html", if (ready) [k p80 ddmmmyyyy, "…"], if (ready = false or (k base = "")) ["P80 finish", if (k slip80 > 0) ["P80 finish, {wdays (k slip80)} late", "P80 finish, on the baseline"]], ready and (k slip80 > 0)],
    fig ["path.html", if (ready and (k cost80 > 0)) [short-money (k cost80), "…"], if (ready and (k budget > 0)) ["P80 cost, budget {short-money (k budget)}", "P80 cost"], ready and (k budget > 0) and (k cost80 > (k budget))],
    fig ["path.html", if (ready) ["{short-money (k wait80)} a day", "…"], if (ready) ["waiting, {k held} item{plural (k held)} holding work", "waiting"], ready and (k wait80 > 0)],
    fig ["today.html", "{late}", "late, needing you", late > 0],
    fig ["portfolio.html", if (total = 0) ["…", "{done}%"], "done, by working days", false]]
  row figs .. [class : "strip"]
fig : [go value words bad | link [go, [label value .. [class : "big"], label words .. [class : "words"]]] .. [class : (if (bad) ["fig late", "fig"])]]

#the-areas : "the areas, a line each: the name, ten blocks for the share done, the percent, and how many working days its finish is past the baseline (red), each opening Schedule on that area; three dots until worked out"
areas-view :
  s |
  column ([label "Areas"] .. (if (s areas count = 0) [[para "Working it out…" .. [class : "quiet"]], s areas each [a | link [a go, [label (a name) .. [class : "name"], row (10 times [i | label "" .. [class : (if (i * 10 <= (a pct + 5)) ["seg on", "seg"])]]) .. [class : "meter"], label "{a pct}%" .. [class : "pct"], if (a variance > 0) [chip "{wdays (a variance)} late" .. [class : "late"], nothing]]] .. [class : "area"]]])) .. [class : "areas"]

#the-site : "the site as built today, small (the Site app's scene); a tap opens Site"
site-view : [s | link ["site.html", [label "The site, as built today", s scene]] .. [class : "know site"]]
#four-d : "under the site, for Harbour Island (the one project with its model in 4D): a small link to the 60-second tour of the island in 4D (Site opens on the 4D itself); nothing for another project"
four-d-view : [s | if (s view project = "harbour-island") [[link ["../lab/4d.html?tour", [label "Take the 60-second tour"]] .. [class : "four-d"]], []]]

#three-weeks-ahead : "the next three weeks, a line a week labelled by its Monday: how many activities in view not done (pct under 100) start in it and finish in it, and how many of those starting are at risk; only those at risk named, each opening PATH (it takes no address for one activity). At risk: held by an open item (PATH's open items holding work), or on PATH's critical path and starting that week (on the home the forecast gives no P80 for one activity, and an activity keeps no need date); none until PATH has run. Nothing when no work starts or finishes in the three weeks"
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
ahead-view : [s | weeks : weeks-ahead [in-view [s activities, s view], s today, s path], if (weeks fold [0, [total week | total + (week starts) + (week finishes)]] = 0) [nothing, column [label "The next three weeks", column (weeks each [week | week-view week]) .. [class : "weeks"]] .. [class : "ahead"]]]

#the-notice : "a line for the wall: the box and Post (hidden on the wall), then the line kept, with who posted it and when (big on the wall, under the head)"
notice-view : [s | n : s notice, column [row [text-box [text : s line, on : [on : "line"], hint : "A line for the wall"], button ["Post", [on : "post"]]] .. [class : "post"], if (n text = "") [nothing, row [label (n text) .. [class : "words"], label ([n who, if (n at = "") ["", n at ddmmmyyyy-time]] keep [x | x != ""] join ", ") .. [class : "quiet"]] .. [class : "line"]]] .. [class : "notice"]]

#the-apps : "the apps as tiles (each its figures and, where its page draws one, its chart) in the person's order, the hidden left out; while arranging, each a row with Up, Down and Hide, big enough for a thumb, and the hidden ones listed under them with a Show each"
tiles-view :
  s |
  ts : (shown s)
  if (s arranging)
    (hs : (s tiles keep [t | t name is-in (s layout hidden)]), column ((ts each [t | row [label (t title) .. [class : "name"], button ["Up", [on : "up", name : t name]], button ["Down", [on : "down", name : t name]], button ["Hide", [on : "hide", name : t name]]] .. [class : "move"]]) .. (if (hs count = 0) [[], [row ([label "Hidden:"] .. (hs each [t | row [label (t title), button ["Show", [on : "show", name : t name]]] .. [class : "hid"]])) .. [class : "hidden"]]])) .. [class : "tiles arranging"])
    column (ts each [t | tile [t title, t figures, "{t name}.html", t chart]]) .. [class : "tiles"]

#the-hero : "the first screen, for Harbour Island (the owner, 19DEC2026: \"the home opens on a full-screen, high-quality render of Harbour Island\"): the island in the low sun, drawn from its 4D model when the site is published (tools/fourd/poster.cjs), the whole screen under the bar, the head over its top and the five figures over its bottom edge, the rest one scroll down; the host's styles place it and pick the picture for the screen (it comes last in the page so the blocks keep their places); a tap opens Site. Nothing for another project"
hero-view : [s | if (s view project = "harbour-island") [link ["site.html", [label "Harbour Island as built today, from its 4D model"]] .. [class : "hero"], nothing]]

#draw-marks : "the page's blocks marked (home, head, knows, act, since, ahead, notice, tiles), so a wall screen lays them out on one screen (decision 115) with no other change to the page: Action required beside the head, the quiet line of what changed under the head, the notice under them, the look-ahead as one row of weeks between the knows and the tiles"
draw :
  s |
  named : ((s view projects .. (s view portfolios)) keep [x | x id = (s view project)])
  column [row [heading (if (named count = 0) ["Everything", named 1 title]), today-label (s today), button [if (s arranging) ["Done", "Arrange"], [on : (if (s arranging) ["done", "arrange"])]]] .. [class : "head"],
    strip-view s,
    column ([finish-view s, waiting-view s, site-view s] .. (four-d-view s)) .. [class : "knows"],
    column [act-view s, areas-view s] .. [class : "pair"],
    changed s .. [class : "since"],
    ahead-view s,
    notice-view s,
    tiles-view s,
    hero-view s] .. [class : "home"]

#tests-run-the-pieces : "the tiles drawn from figures (and a chart under one), what changed as one quiet line of counts by kind that unfolds to the changes in view said as sentences, Mark read emptying it, a layout's order applied and a hidden tile left out, Up, Down, Hide and Show, the weeks ahead from made-up activities (a line a week, the ones at risk named), an announcement posted, Action required from made-up records (the late first, at risk, five at most, all of them in TODAY), and the word for what to do"
tests :
  (k : [ready : true, has : true, p80 : "2031-12-05", base : "2031-06-30", slip80 : 114, cost80 : 8401308000, budget : 7990000000, wait80 : 0, held : 12], s : start .. [path := k, todo := [[id : "rfi-hi-01", late : 10], [id : "punch-hi-06", late : 0]], activities := [[id : "x", project : "harbour-island", start : "2027-04-19", finish : "2027-04-23", pct : 100], [id : "y", project : "harbour-island", start : "2027-04-26", finish : "2027-05-07", pct : 0]], areas := [[id : "a", name : "Tunnel", go : "schedule.html?show=a", pct : 64, variance : 12], [id : "b", name : "Towers", go : "schedule.html?show=b", pct : 30, variance : 0]]], f : strip-view s, ar : areas-view s, [f each [x | x 1 text], f each [x | x 2 text], f each [x | x class], ar 2 1 text, ar 2 2 class, ar 2 3 text, ar 2 4 text, ar 3 4 = nothing]) = [["05DEC2031", "$8.4B", "$0 a day", "1", "33%"], ["P80 finish, 114 working days late", "P80 cost, budget $8B", "waiting, 12 items holding work", "late, needing you", "done, by working days"], ["fig late", "fig late", "fig", "fig late", "fig"], "Tunnel", "meter", "64%", "12 working days late", true]
  (d : draw (start .. [view := view-for-tests, tiles := [[name : "rfi", title : "RFIs", figures : [[4, "open"], [1, "late", late : true]], chart : nothing]]]), [d 1 1 text, d 8 1 go, d 8 1 2 4 class, d 8 1 count, d 3 each [x | [x 1 text, x go]], d 3 1 2 text, d 1 3 text, d 6 = nothing, d 4 1 class, d 5 tag, d 2 class, d 2 count, d 2 1 1 text, d 4 2 class, d 4 2 2 text]) = ["Harbour Island", "rfi.html", "late", 2, [["The finish", "path.html"], ["What waiting costs", "path.html"], ["The site, as built today", "site.html"], ["Take the 60-second tour", "../lab/4d.html?tour"]], "Working it out…", "Arrange", true, "act", "nothing", "strip", 5, "…", "areas", "Working it out…"]
  (d : draw (start .. [tiles := [[name : "rfi", title : "RFIs", figures : [[4, "open"]], chart : row [label "4"] .. [class : "spark"]]]]), [d 8 1 count, d 8 1 3 class, d 8 1 3 1 class]) = [3, "chart", "spark"]
  (d : draw (start .. [view := (view-for-tests .. [project := "harbour-island"])]), [d 3 count, d 3 4 go, d 3 4 1 text, d 3 4 class, (draw (start .. [view := (view-for-tests .. [project := "elsewhere"])])) 3 count, d 9 class, d 9 go, d 1 count, (draw (start .. [view := (view-for-tests .. [project := "elsewhere"])])) 9 = nothing]) = [4, "../lab/4d.html?tour", "Take the 60-second tour", "four-d", 3, "hero", "site.html", 3, true]
  (k : [ready : true, has : true, finish : "2027-05-06", p10 : "2027-05-05", p50 : "2027-05-10", p80 : "2027-05-14", p90 : "2027-05-18", runs : 300, bars : [[h : 1, part : "early"], [h : 8, part : "likely"], [h : 3, part : "late"]], base : "2027-05-04", slip : 2, slip50 : 4, slip80 : 8, priced : true, held : 3, costing : 1, figure : "$400 to $1,300 a day", day : "$400 to $1,300", next : "2027-04-23", rows : [[id : "rfi-006", title : "Tie-downs for the stacked offices", who : "Rui Costa", holds : "holds Upper office through component-upper", line : "its float ran out 16APR2027: $400 to $1,300 a day now"]], more : 0, sum : [["06MAY2027", "finish"]]], s : start .. [path := k], f : finish-view s, w : waiting-view s, [f 2 text, f 3 each [b | b class], f 5 text, f 5 class, f 6 text, w 2 text, w 3 text, w 4 each [x | x text], (on-baseline (k .. [slip50 := 0])) text, (on-baseline (k .. [slip50 := -3, slip80 := 0])) text, (on-baseline (k .. [base := ""])) text, path-alone (k .. [slip := 0]), (waiting-view (s .. [path := k .. [priced := false]])) 2 text, (waiting-view (s .. [path := k .. [costing := 0, figure := "nothing a day today"]])) 2 text]) = ["10MAY2027 to 14MAY2027", ["b h1 early", "b h8 likely", "b h3 late"], "Past the baseline (04MAY2027): 4 working days at P50, 8 working days at P80.", "late", "Half of PATH's 300 runs finish by 10MAY2027, four in five by 14MAY2027. The critical path alone, nothing going wrong, gives 06MAY2027, 2 working days past the baseline.", "$400 to $1,300 a day", "3 open items holding work, 1 past its float today. The next float runs out after 23APR2027. A working day past an item's float moves the finish a day, which costs $400 to $1,300 (P50 to P80 of PATH's runs); a day is counted once, however many items wait.", ["rfi-006", "Tie-downs for the stacked offices", "with Rui Costa", "Holds Upper office through component-upper: its float ran out 16APR2027: $400 to $1,300 a day now."], "On the baseline (04MAY2027) at P50, 8 working days past it at P80.", "Inside the baseline (04MAY2027), even at P80.", "No baseline kept yet.", "The critical path alone, nothing going wrong, gives 06MAY2027, the baseline's date.", "3 open items holding work", "$0 a day"]
  (s : update [start .. [view := view-for-tests, path := [ready : true, has : false]], [on : "project", is : "elsewhere"]], [s view project, s path ready]) = ["elsewhere", false]
  (s : start .. [view := view-for-tests, log := log-for-tests], d : changed s, e : changed (update [s, [on : "since"]]), [d count, d 1 text, d 1 on, d 1 class, e 2 1 text, e 2 2 text, e 3 = nothing, e 4 1 text, e 4 1 on, (update [update [s, [on : "since"]], [on : "since"]]) unfolded, kind-said [kind : "punch", how-many : 1], kind-said [kind : "model-elements", how-many : 2], kind-said [kind : "packages", how-many : 1]]) = [1, "Since you last looked: 3 RFIs, 1 daily report", [on : "since"], "fold", "rfi-004 Ramp length for 1 in 15 within the pad changed by Priya Raman", "19APR2027 14:05", true, "Mark read", [on : "seen"], false, "1 punch item", "2 model-elements", "1 design package"]
  (s : update [start .. [view := view-for-tests, log := log-for-tests, unfolded := true], [on : "seen"]], [s looked, s log changes count, s log kinds, s unfolded, changed s = nothing]) = [812, 0, [], false, true]
  (s : start .. [tiles := tiles-for-tests, layout := [order : ["punch", "rfi"], hidden : ["daily"]]], d : draw s, [shown s each [t | t name], order-now s, d 8 each [t | t 1 text], (draw (s .. [layout := [order : ["daily"], hidden : []]])) 8 each [t | t 1 text]]) = [["punch", "rfi"], ["punch", "rfi", "daily"], ["Punch list", "RFIs"], ["Daily report", "RFIs", "Punch list"]]
  [moved [["a", "b", "c"], "b", 1], moved [["a", "b", "c"], "a", -1], moved [["a", "b", "c"], "c", 1], moved [["a", "b", "c"], "x", 1]] = [["a", "c", "b"], ["a", "b", "c"], ["a", "b", "c"], ["a", "b", "c"]]
  (s : update [start .. [who := "Priya Raman", tiles := tiles-for-tests, arranging := true], [on : "hide", name : "rfi"]], s2 : update [s, [on : "down", name : "punch"]], s3 : update [s2, [on : "show", name : "rfi"]], d : draw s2, [s layout, s2 layout order, s3 layout hidden, layout-id (s who), d 1 3 text, d 8 1 class, d 8 1 1 text, d 8 1 2 text, d 8 1 2 on, d 8 3 1 text, d 8 3 2 2 on]) = [[order : ["rfi", "punch", "daily"], hidden : ["rfi"]], ["rfi", "daily", "punch"], [], "layout-priya-raman", "Done", "move", "Daily report", "Up", [on : "up", name : "daily"], "Hidden:", [on : "show", name : "rfi"]]
  (known : [ready : true, on-path : ["a-2", "a-4"], holding : [[id : "rfi-004", holds : ["a-3"]], [id : "submittal-04", holds : ["a-3", "a-9"]]]], ws : weeks-ahead [activities-for-tests, "2027-04-19", known], v : ahead-view (start .. [view := view-for-tests, activities := activities-for-tests, path := known]), [ws each [w | [w monday, w starts, w finishes, w risks each [a | a id]]], monday-of "2027-04-25", v 2 each [w | w 1 text], v 2 1 2 1 go, v 2 1 2 1 1 text, v 2 3 2 1 1 text, (weeks-ahead [activities-for-tests, "2027-04-19", [ready : false]]) each [w | w risks count], (ahead-view (start .. [view := view-for-tests, activities := activities-for-tests])) 2 1 1 text, ahead-view start = nothing]) = [[["2027-04-19", 1, 2, ["a-2"]], ["2027-04-26", 0, 0, []], ["2027-05-03", 1, 1, ["a-3"]]], "2027-04-19", ["Week of 19APR2027: 1 starts, 2 finish, 1 at risk", "Week of 26APR2027: nothing starts or finishes", "Week of 03MAY2027: 1 starts, 1 finishes, 1 at risk"], "path.html?show=a-2", "Temporary power: critical", "Inspection: held by 2 open items", [0, 0, 0], "Week of 19APR2027: 1 starts, 2 finish", true]
  (risk : [id : "a", name : "Pour", held-by : ["rfi-1"], on-path : false], w : week-view [monday : "2027-04-19", starts : 4, finishes : 0, risks : [risk, risk, risk, risk .. [held-by := []]]], [w 1 text, w 2 count, w 2 4 text, risk-said risk]) = ["Week of 19APR2027: 4 start, 4 at risk", 4, "and 1 more", "Pour: held by rfi-1"]
  (s : posted [start .. [view := view-for-tests, who := "Priya Raman", line := "Pour at 07:00"], "2027-04-19 06:30"], d : draw s, [s notice text, s notice id, s line, d 7 2 1 text, d 7 2 2 text, (draw start) 7 2 = nothing, (update [s, [on : "line", text : "x"]]) line, (update [start, [on : "post"]]) notice text]) = ["Pour at 07:00", "announcement-harbour-island", "", "Pour at 07:00", "Priya Raman, 19APR2027 06:30", true, "x", ""]
  (needs : [[app : "rfi", id : "rfi-002", title : "Stair risers", late : 0, word : "Answer"], [app : "punch", id : "punch-03", title : "Touch up the ramp rail", late : 1, word : "Check"], [app : "rfi", id : "rfi-004", title : "Ramp length", late : 4, word : "Answer"], [app : "submittals", id : "submittal-04", title : "Lift plan", late : 0, word : "Review"], [app : "change-orders", id : "potential-change-02", title : "Stair to 180 mm risers", late : 0, word : "Decide"], [app : "minutes", id : "action-01", title : "Redesign the stair", late : 0, word : "Do"]], a : act-view (start .. [todo := needs, path := [ready : true, at-risk : ["submittal-04"]]]), [a 1 text, a 2 each [line | line 1 text], a 2 1 go, a 2 1 each [kid | kid text], a 2 1 3 class, a 2 2 3 text, a 2 3 each [kid | kid text], a 2 4 3 = nothing, a 3 go, a 3 1 text, (act-view start) 2 text, (act-view (start .. [todo := (needs take 1)])) 3 1 text]) = ["Action required", ["rfi-004", "punch-03", "submittal-04", "rfi-002", "potential-change-02"], "rfi.html?show=rfi-004", ["rfi-004", "Ramp length", "Late 4 days", "Answer"], "late", "Late 1 day", ["submittal-04", "Lift plan", "At risk", "Review"], true, "today.html", "All of them in TODAY", "Nothing needs you now.", "All of them in TODAY"]
  [to-do [app : "rfi", r : [status : "Draft"]], to-do [app : "rfi", r : [status : "Answered"]], to-do [app : "rfi", r : [status : "Open"]], to-do [app : "submittals", r : [status : "Under review"]], to-do [app : "punch", r : [status : "Done"]], to-do [app : "change-orders", r : [status : "Pending"]], to-do [app : "minutes", r : [status : "Open"]], days-late [[status : "Open", due : "2027-04-15"], "2027-04-19"], days-late [[status : "Open", due : "2027-04-21"], "2027-04-19"], days-late [[status : "Closed", due : "2027-04-15"], "2027-04-19"], days-late [[status : "Pending"], "2027-04-19"]] = ["Send", "Close", "Answer", "Review", "Check", "Decide", "Do", 4, 0, 0, 0]
