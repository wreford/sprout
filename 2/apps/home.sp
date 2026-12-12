title : "Project home"

kind : "app"

requires : ["save", "apps", "later"]

about : "One page for the project in view, leading with the three things only TaskIAP knows, drawn big. The finish: the P50 to P80 finish from PATH's own runs as a small chart of where the runs land, the critical path's date, and whether it is on the baseline. What waiting costs: PATH's cost of waiting for every open item holding work, each priced on its own and added to one figure a day, with the few that cost most and who holds each. The site: the model as built today, small; a tap opens Site. Each opens its app. Then what changed since you last looked, from the change log (who changed which record, and when); Seen marks it read. Then the apps as plain rows, each with its few figures now (RFIs 4 open, 1 late, 2 with you), worked out by that app's own page (its summary), and the row opens it. The page draws at once and fills in after: the finish and waiting, then the apps' figures, then the site. The project is the one picked in the bar on top, CORE's too. Everything updates when anything is written, here or in another tab. Late is red; nothing is ranked. The project, people and records are CORE's demonstration: made up."

#receipt : "the home writes one thing of its own, the reader's mark (seen); the rest written in its turns is other apps' pages keeping the demonstration's records as they first open (Site's model, its place and laydown; the daily reports; the toolbox talks): bookkeeping, never shown in the time bar as the person's change, nor what Undo takes back"
receipt : [quiet : ["seen", "model-elements", "model-sites", "laydown", "daily", "toolbox-talks"]]

view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"], [id : "riverside-tower", title : "Riverside Tower", portfolio : "capital-projects"]], portfolios : []]
#log-for-tests : "the change log as the host's changes-since gives it: two changes, one to a record of another project"
log-for-tests : [last : 812, more : 0, changes : [[n : 812, at : "19APR2027 14:05", kind : "rfis", id : "rfi-004", title : "Ramp length for 1 in 15 within the pad", project : "riverside-tower-site-offices", who : "Priya Raman", added : false, gone : false], [n : 811, at : "19APR2027 13:40", kind : "punch", id : "punch-09", title : "Core wall patch", project : "riverside-tower", who : "Priya Raman", added : true, gone : false]]]

start :
  today : "2027-04-19", who : "", view : [project : "ALL", projects : [], portfolios : []], begin : [on : "begin"], apps : [], tiles : [], looked : 0, log : [last : 0, more : 0, changes : []], path : [ready : false], scene : nothing

#a-tools-figures : "an app's few figures now, as its own page works them out (its summary, from its state once begun with the project in view); none for a page without a summary"
figures : [s name | a : name app, if (a get "summary" = none) [[], a summary (name begun-with (s begin with ["project", s view project]))]]
looked-id : [who | "looked-{if (who = "") ["someone", who small words join "-"]}"]

#first-open : "the list of apps, who is using it, the project in view, the reader's mark (the change log's number when they last looked) and the changes since, drawn at once; then, a turn each so the page is never held: the finish and what waiting costs (knows), each app's figures (figures), the site (site)"
opened :
  s e |
  mark : "seen" records keep [x | x id = (looked-id (e who))]
  go : [on : "knows"] later
  t : s .. [today := e today, who := e who, view := e project view-of, begin := e, apps := if (e get "apps" = none) [[], e apps], looked := if (mark count = 0) [0, mark 1 n]]
  t .. [log := changes-since (t looked)]
#own-pages : "the apps with a page of their own: 1.0's registers (one shared page, register.sp) aren't tiles yet, since working out 21 more summaries in one turn took the home past its time"
own : [x | x name app get "title" != "Register"]
refreshed : [s | ts : s apps keep [x | own x] each [x | f : if (x name = "path" and (s path ready)) [s path sum, figures [s, x name]], [name : x name, title : x title, figures : f]], s .. [tiles := ts, log := changes-since (s looked)]]

#rec-name : "a record's title, or its name, or nothing"
rec-name : [r | t : r get "title", n : r get "name", if (t = none or (t = "")) [n else "", t]]

#what-path-knows : "the finish and what waiting costs, from PATH's own page run with the project in view (one definition: decision 85, as the monthly report reads it): its critical path and first runs (500, the same as PATH's tile below shows: one P80 on the page), and each open item holding work priced (PATH's cost of waiting: what a week's wait on it costs a day, P50 to P80). Kept: the P10 to P90 finish, where the runs land as 24 bars (each a height 1 to 8, and whether it is before the P50, from P50 to P80, or after), the baseline (the latest baseline finish of the activities in view, as the report takes it) and how many working days the critical path's finish is past it, and the items that cost something, dearest first, each with its title and who holds it (its ball in court)"
knows :
  s |
  a : "path" app
  if (a get "update" = none)
    s .. [path := [ready : true, has : false, sum : []]]
    (t : a update [a start, s begin with ["project", s view project]], p : (t plan items count times [k | k]) fold [t, [x k | a price x]] plan, s .. [path := if (p said runs = 0) [[ready : true, has : false, sum : a summary t], (known [t, p]) .. [sum : a summary t]]])
known :
  t p |
  fs : p fs
  lo : fs fold [fs 1, [m f | m min f]]
  hi : fs fold [fs 1, [m f | m max f]]
  w : hi - lo + 1 / 24
  counts : 24 times [k | fs keep [f | f - lo / w floor + 1 = k] count]
  top : counts fold [1, [m c | m max c]]
  i50 : weekdays index (p said p50)
  i80 : weekdays index (p said p80)
  bars : 24 times [k | mid : k - 0.5 * w + lo, [h : (counts k * 7 / top + 0.5 floor + 1), part : if (mid < i50) ["early", if (mid <= (i80 + 1)) ["likely", "late"]]]]
  base : in-view [t acts, t view] fold ["", [m x | if (x get "bfinish" != none and (x bfinish > m)) [x bfinish, m]]]
  waits : p items each [i | x : p priced find [y | y id = (i id)], r : i kind records keep [z | z id = (i id)], [id : i id, title : if (r count = 0) ["", rec-name (r 1)], who : if (r count = 0) ["", r 1 ball], dark : x dark, p50 : x p50, p80 : x p80]]
  costly : waits keep [x | x dark = false and (x p80 > 0)] sort [x y | x p80 > (y p80)]
  [ready : true, has : true, finish : p finish, p10 : p said p10, p50 : p said p50, p80 : p said p80, p90 : p said p90, runs : p said runs, bars : bars, base : base, slip : if (base = "") [0, weekdays index (p finish) - (weekdays index base)], slip50 : if (base = "") [0, i50 - (weekdays index base)], slip80 : if (base = "") [0, i80 - (weekdays index base)], priced : p cost, held : waits count, dark : waits keep [x | x dark] count, costly : costly take 3, more : costly count - 3 max 0, undated : waits keep [x | x dark] take 3, cost50 : if (p cost) [p said cost p50, 0], cost80 : if (p cost) [p said cost p80, 0], day50 : costly fold [0, [m x | m + (x p50)]], day80 : costly fold [0, [m x | m + (x p80)]]]

#the-site-now : "the site as built today, from the Site app's own page (its view-of-site, the model alone): small on the home, and a tap opens Site"
sited :
  s |
  a : "site" app
  if (a get "view-of-site" = none)
    s
    (st : "site" begun-with (s begin with ["project", s view project]), here : a site-of st, s .. [scene := if (here = none) [nothing, (a view-of-site [st .. [show := "model"], here]) .. [class : "small"]]])

#seen : "the changes marked read: the reader's mark kept (the log's number now), and the list empties"
seen : [s | "seen" save [id : looked-id (s who), who : s who, n : s log last], s .. [looked := s log last, log := s log .. [changes := [], more := 0]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "knows", (go : [on : "figures"] later, knows state)
    "figures", (go : [on : "site"] later, refreshed state)
    "site", sited state
    "project", (go : [on : "knows"] later, state .. [view := state view .. [project := event is], path := start path, scene := nothing])
    "seen", seen state
    any, state

#what-changed : "the changes since the reader last looked, to records in view, newest first: which record, added, changed or taken out, by whom, and when (right-aligned)"
changed :
  s |
  cs : in-view [s log changes, s view]
  said : [c | "{c id}{if (c title = "") ["", " {c title}"]} {if (c gone) ["taken out", if (c added) ["added", "changed"]]}{if (c who = "" or (c who = "unknown")) ["", " by {c who}"]}"]
  column
    row [label "Since you last looked", if (cs count = 0) [nothing, button ["Seen", [on : "seen"]]]]
    if (cs count = 0) [para "Nothing new." .. [class : "quiet"], column (cs each [c | row [para (said c), label (c at) .. [class : "when"]] .. [class : "changed"]])]
    if (s log more = 0) [nothing, para "and {s log more} more" .. [class : "quiet"]]

#the-finish : "the finish, big: the P50 to P80 finish, where the runs land as a small chart (the bars from P50 to P80 lit), its ends dated, then in a sentence what the runs and the critical path say and how far the P50 and the P80 are past the baseline in working days (late in red; never green), and smaller, the runs and the critical path's own date. The whole of it opens PATH"
plural : [n | if (n = 1) ["", "s"]]
wdays : [n | "{n} working day{plural n}"]
on-baseline : [k | if (k base = "") [para "No baseline kept yet." .. [class : "quiet"], if (k slip80 <= 0) [para "Inside the baseline ({k base ddmmmyyyy}), even at P80.", if (k slip50 <= 0) [para "On the baseline ({k base ddmmmyyyy}) at P50, {wdays (k slip80)} past it at P80." .. [class : "late"], para "Past the baseline ({k base ddmmmyyyy}): {wdays (k slip50)} at P50, {wdays (k slip80)} at P80." .. [class : "late"]]]]]
path-alone : [k | "The critical path alone, nothing going wrong, gives {k finish ddmmmyyyy}{if (k base = "") ["", if (k slip > 0) [", {wdays (k slip)} past the baseline", if (k slip = 0) [", the baseline's date", ", {wdays (0 - (k slip))} ahead of the baseline"]]]}."]
finish-view :
  s |
  k : s path
  link ["path.html", [label "The finish"] .. (if (k ready = false) [[para "Working it out…" .. [class : "quiet"]], if (k has = false) [[para "No activities with this project in view." .. [class : "quiet"]], [heading "{k p50 ddmmmyyyy} to {k p80 ddmmmyyyy}", row (k bars each [b | label "" .. [class : "b h{b h} {b part}"]]) .. [class : "spark"], row [label (k p10 ddmmmyyyy) .. [class : "quiet"], label "P50 to P80" .. [class : "quiet"], label (k p90 ddmmmyyyy) .. [class : "quiet"]] .. [class : "ends"], on-baseline k, para "Half of PATH's {k runs} runs finish by {k p50 ddmmmyyyy}, four in five by {k p80 ddmmmyyyy}. {path-alone k}" .. [class : "quiet"]]]])] .. [class : "know"]

#what-waiting-costs : "what waiting costs, big: one figure a day for everything open that holds work, said for what it is (PATH's cost of waiting: each item priced on its own, a week's wait, P50 to P80 a day, then added: an estimate, since items waiting together can cost less or more); then the few that cost most, each with who holds it. Nobody is ranked: the items are, by what a day costs. With more than one project in view PATH has no cost a day, and it says so; when the items holding work have no date PATH can't price a day's wait, and it says that instead, with PATH's cost at the finish (P50 to P80) and the items and who holds each"
wait-row : [x | row [label (x id) .. [class : "id"], label (x title), if (x who = "") [nothing, chip "with {x who}"], label "{x p50 to-the-100} to {x p80 to-the-100} a day" .. [class : "fig"]] .. [class : "wait"]]
undated-row : [x | row [label (x id) .. [class : "id"], label (x title), if (x who = "") [nothing, chip "with {x who}"], label "no date" .. [class : "fig"]] .. [class : "wait"]]
waiting-view :
  s |
  k : s path
  link ["path.html", [label "What waiting costs"] .. (if (k ready = false) [[para "Working it out…" .. [class : "quiet"]], if (k has = false) [[para "Nothing to price with this project in view." .. [class : "quiet"]], if (k priced = false) [[heading "{k held} open item{plural (k held)} holding work", para "Pick one project to see what a day of waiting costs: with more than one in view PATH has no cost a day." .. [class : "quiet"]], if (k day80 <= 0 and (k dark > 0)) [[heading "No figure a day yet", para "{k held} open item{plural (k held)} holding work, {k dark} with no date to clear by, so PATH can't price a day's wait on {if (k dark = 1) ["it", "them"]}. What PATH does have: the cost at the finish, {k cost50 to-the-100} (P50) to {k cost80 to-the-100} (P80)." .. [class : "quiet"]] .. (k undated each [x | undated-row x]), [heading (if (k day80 <= 0) ["Nothing a day, for now", "{k day50 to-the-100} to {k day80 to-the-100} a day"]), para "{k held} open item{plural (k held)} holding work{if (k dark = 0) ["", ", {k dark} with no date (not priced)"]}. PATH's cost of waiting: each priced on its own (a week's wait, P50 to P80 a day), then added, so an estimate." .. [class : "quiet"]] .. (k costly each [x | wait-row x]) .. (if (k more = 0) [[], [para "and {k more} more" .. [class : "quiet"]]])]]]])] .. [class : "know"]

#the-site : "the site as built today, small (the Site app's scene); a tap opens Site"
site-view : [s | link ["site.html", [label "The site, as built today", s scene]] .. [class : "know site"]]

draw :
  s |
  named : (s view projects .. (s view portfolios)) keep [x | x id = (s view project)]
  column
    row [heading (if (named count = 0) ["Everything", named 1 title]), today-label (s today)]
    column [finish-view s, waiting-view s, site-view s] .. [class : "knows"]
    changed s
    column ([label "Apps"] .. (s tiles each [t | tile [t title, t figures, "{t name}.html"]])) .. [class : "tiles"]

#tests-run-the-pieces : "the tiles drawn from figures, the changes in view said as sentences, and Seen emptying the list"
tests :
  (d : draw (start .. [view := view-for-tests, tiles := [[name : "rfi", title : "RFIs", figures : [[4, "open"], [1, "late", late : true]]]]]), [d 1 1 text, d 4 2 go, d 4 2 2 4 class, d 2 each [x | [x 1 text, x go]], d 2 1 2 text]) = ["Riverside Tower site offices", "rfi.html", "late", [["The finish", "path.html"], ["What waiting costs", "path.html"], ["The site, as built today", "site.html"]], "Working it out…"]
  (k : [ready : true, has : true, finish : "2027-05-06", p10 : "2027-05-05", p50 : "2027-05-10", p80 : "2027-05-14", p90 : "2027-05-18", runs : 300, bars : [[h : 1, part : "early"], [h : 8, part : "likely"], [h : 3, part : "late"]], base : "2027-05-04", slip : 2, slip50 : 4, slip80 : 8, priced : true, held : 3, dark : 1, costly : [[id : "rfi-006", title : "Tie-downs for the stacked offices", who : "Rui Costa", dark : false, p50 : 400, p80 : 1300]], more : 0, undated : [[id : "permit-02", title : "Hoarding permit", who : "Ravi Shah", dark : true, p50 : 0, p80 : 0]], cost50 : 498200, cost80 : 512540, sum : [["06MAY2027", "finish"]], day50 : 400, day80 : 1300], s : start .. [path := k], f : finish-view s, w : waiting-view s, [f 2 text, f 3 each [b | b class], f 5 text, f 5 class, f 6 text, w 2 text, w 4 each [x | x text], (on-baseline (k .. [slip50 := 0])) text, (on-baseline (k .. [slip50 := -3, slip80 := 0])) text, (on-baseline (k .. [base := ""])) text, path-alone (k .. [slip := 0]), (waiting-view (s .. [path := k .. [priced := false]])) 2 text, (u : waiting-view (s .. [path := k .. [day50 := 0, day80 := 0, costly := []]]), [u 2 text, u 3 text, u 4 each [x | x text]])]) = ["10MAY2027 to 14MAY2027", ["b h1 early", "b h8 likely", "b h3 late"], "Past the baseline (04MAY2027): 4 working days at P50, 8 working days at P80.", "late", "Half of PATH's 300 runs finish by 10MAY2027, four in five by 14MAY2027. The critical path alone, nothing going wrong, gives 06MAY2027, 2 working days past the baseline.", "$400 to $1,300 a day", ["rfi-006", "Tie-downs for the stacked offices", "with Rui Costa", "$400 to $1,300 a day"], "On the baseline (04MAY2027) at P50, 8 working days past it at P80.", "Inside the baseline (04MAY2027), even at P80.", "No baseline kept yet.", "The critical path alone, nothing going wrong, gives 06MAY2027, the baseline's date.", "3 open items holding work", ["No figure a day yet", "3 open items holding work, 1 with no date to clear by, so PATH can't price a day's wait on it. What PATH does have: the cost at the finish, $498,200 (P50) to $512,500 (P80).", ["permit-02", "Hoarding permit", "with Ravi Shah", "no date"]]]
  (s : update [start .. [view := view-for-tests, path := [ready : true, has : false]], [on : "project", is : "riverside-tower"]], [s view project, s path ready]) = ["riverside-tower", false]
  (d : changed (start .. [view := view-for-tests, log := log-for-tests]), [d 2 count, d 2 1 1 text]) = [1, "rfi-004 Ramp length for 1 in 15 within the pad changed by Priya Raman"]
  (s : update [start .. [view := view-for-tests, log := log-for-tests], [on : "seen"]], [s looked, s log changes count, (changed s) 2 text]) = [812, 0, "Nothing new."]
