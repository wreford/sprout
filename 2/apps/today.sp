title : "TODAY"
kind : "app"
about : "What needs you today, one thing at a time, for a phone: the RFIs with you or late, submittals waiting on review, punch items done and waiting for your check, changes waiting for a decision, PATH's forecast when its P80 finish has moved since you last looked, and shared action items due. Under the date, what waiting costs today (ring 3's cost of waiting, PATH's own figure, the one the project home leads with). Each card shows the record as every app shows it, why it's here in one plain line (for an open item holding work, what waiting on it costs too: free until which day, then how much a day), and the actions its own app has for it as big buttons at the bottom (found from that app's page, the very events its own buttons send: nothing here decides what an RFI or a submittal does), plus a direct source link when action needs its owning app. On a large project, the feed keeps source navigation and review controls without opening a whole register for inline commands; calculate forecast and waiting costs in PATH. Later puts it away until tomorrow (a record in the store); Skip passes it for now; Details shows the source record and history. The feed ends: that's everything for today, with what you did, app by app. When something changes elsewhere, it changes here too. The project, people and records are CORE's demonstration: made up."
requires : ["save", "apps"]

#examples-for-tests : "a few of CORE's records of each kind TODAY asks about (as the store keeps them, trimmed), for the tests cell; the app reads the store's own"
examples :
  rfis : [[id : "rfi-002", project : "p", title : "Stair risers over 180 mm", status : "Open", court : "Designer", to : "Rui Costa", due : "2027-04-21"], [id : "rfi-003", project : "p", title : "Which guard height governs", status : "Answered", court : "Contractor", to : "Rui Costa", due : "2027-04-16"], [id : "rfi-004", project : "p", title : "Ramp length for 1 in 15", status : "Open", court : "Designer", to : "Aiko Tanaka", due : "2027-04-15"], [id : "rfi-008", project : "p", title : "Rebar congestion", status : "Draft", court : "Contractor", to : "", due : "2027-04-30"], [id : "rfi-001", project : "p", title : "Trailer pad", status : "Closed", court : "—", to : "Rui Costa", due : "2027-04-02"]]
  submittals : [[id : "submittal-04", project : "p", title : "Lift plan, upper office", from : "organization-07", reviewer : "", due : "2027-04-20", status : "Under review"], [id : "submittal-02", project : "p", title : "Trailer anchors", from : "organization-06", reviewer : "", due : "2027-04-09", status : "Approved"]]
  punch : [[id : "punch-03", project : "p", title : "Touch up the ramp rail", trade : "Carpentry", due : "2027-04-18", status : "Done"], [id : "punch-04", project : "p", title : "Seal the door frame", trade : "Glazing", due : "2027-04-22", status : "Open"]]
  changes : [[id : "potential-change-02", project : "p", title : "Stair to 180 mm risers", status : "Pending", due : ""], [id : "potential-change-01", project : "p", title : "Two more toilets", status : "Draft", due : ""]]
  actions : [[id : "action-01", project : "p", title : "Redesign the stair", owner : "Rui Costa", due : "2027-04-19", status : "Open", from : "meeting-13"], [id : "action-02", project : "p", title : "Book the walk", owner : "Priya Raman", due : "2027-04-26", status : "Open", from : "meeting-13"]]
#a-forecast-for-tests : "PATH's forecast as its state says it (finish and P50 to P80, the runs made)"
forecast-for-tests : [finish : "2028-10-31", said : [p50 : "2028-11-14", p80 : "2028-11-28", runs : 500], waits : [day : [p50 : 18300, p80 : 20200], today : [p50 : 0, p80 : 0], next : "2027-04-21", rows : [], items : [[id : "rfi-004", free : "2027-04-23", under-way : false, costing : false, p50 : 0, p80 : 0]]]]

start :
  today : "2027-04-19", who : "", large : false, view : [project : "ALL", projects : [], portfolios : []], begin : [on : "begin"], pages : [], as : "feed", months : [], hide : [], cards : [], laters : [], looks : [], skipped : [], acted : [], typed : [], open : "", menu : "", risks : false, log : [], note : "", path : [finish : "", said : [runs : 0], waits : [rows : [], day : [p50 : 0, p80 : 0], today : [p50 : 0, p80 : 0], next : "", items : []]]

#what-needs-you : "each kind of record TODAY asks about: its app, which of its records need you (by the record's own words: who has the ball, late, its status) and what it waits for, the start of why it's here"
asks :
  [app : "rfi", kind : "rfis", label : "RFIs", needs : [r t | r ball = "us" or (r is-late t)], lead : [r | r status match ["Draft", "a draft, not sent yet", "Answered", "answered, to close", any, ""]]]
  [app : "submittals", kind : "submittals", label : "Submittals", needs : [r t | r status = "Submitted" or (r status = "Under review")], lead : [r | "waiting on review"]]
  [app : "punch", kind : "punch", label : "Punch list", needs : [r t | r status = "Done"], lead : [r | "done, waiting for your check"]]
  [app : "change-orders", kind : "changes", label : "Change orders", needs : [r t | r status = "Pending"], lead : [r | "waiting for a decision"]]
  [app : "minutes", kind : "actions", label : "Meeting minutes", needs : [r t | r status = "Open" and (r due != "") and (r due <= t)], lead : [r | if ((r get "from" else "") = "") ["an open action", "an action from {r from}"]]]

#why-its-here : "why a record is here, in one plain line: what it waits for, when it's due (how late, or today), and who has it (you, for the contractor)"
due-said : [r today | d : (r get "due"), n : (if (d = none or (d = "")) [none, today days-to d]), if (n = none) ["", if (r is-late today) ["due {d ddmmmyyyy}, {0 - n} {if (n = -1) ["day", "days"]} late", if (n = 0) ["due today", if (n > 0) ["due {d ddmmmyyyy}", ""]]]]]
held-by : [r | b : (if (r get "status" = none) ["", r ball]), if (b = "") ["", if (b = "us") ["with you", "with {b}"]]]
why : [a r today | [a lead r, due-said [r, today], held-by r] keep [x | x != ""] join ", " capitalized]
#what-waiting-costs : "an open item holding work says what waiting on it costs, after why it's here: PATH's own line for it (ring 3's wait-line: free until a day, then so much a day), the words PATH and the project home print; items: PATH's open items by id, found once for all the cards (a search for each card's took a third of a second at 200), or none when two share an id (an RFI and a submittal may), and then each is searched for"
by-id : [path-said | try [path-said waits items each [item | [item id, item]] from-pairs] get "ok"]
costed : [path-said items card | item : (if (items = none) [path-said waits items find [entry | entry id = (card id)], items get (card id)]), if (item = none) [card, card .. [why := "{card why}; {wait-line [item, path-said waits]}"]]]
#cards : "the records of a kind that need you, as cards, what needs acting on first (ranked records, never people): the app, the kind, the record, and why it's here"
needing : [a rs today | ns : (rs keep [r | a needs [r, today]]), (if (ns keep [r | r has "due" = false] count > 0) [ns, ns sort-by [r | [r rank, r due]]]) each [r | [app : a app, kind : a kind, id : r id, r : r, why : why [a, r, today]]]]

#first-open : "the records that need you, in the project in view, each with its app's title and CORE's labels for its fields (its actions come when it comes up: acts-when-shown); your Laters and what you last looked at; PATH's plan in a turn of its own after (plan-later), its last one used meanwhile"
opened :
  s e |
  ps : (e get "pages")
  s0 : s .. [today := e today, who := e who, view := (e project view-of), begin := e, pages := (if (ps = none) [[], ps]), laters := ("later" records keep [x | x who = (e who)]), looks := ("looked" records keep [x | x who = (e who)])]
  available : (asks keep [a | (a app) is-in (s0 pages)])
  raw-size : (available fold [0, [n a | n + (a kind records count)]])
  wide : (raw-size > 600)
  ready : s0 .. [large := wide, path := (if (wide) [start path, s0 path])]
  cs : (available fold [[], [cs a | cs .. (cards-of [ready, a])]]) .. (forecast-card ready)
  go : (if (wide = false and ("path" is-in (s0 pages))) [[on : "plan"] later, []])
  s1 : ready .. [cards := cs]
  ms : (gathered s1)
  s1 .. [months := ms]
#plan-later : "PATH's plan, read in a turn of its own once the cards are shown (it grows with the open items holding work: at 600 activities and 500 more open RFIs it took seconds, and in the opening turn it stopped TODAY at 5 s): then each card says what waiting on it costs after its plain why, and the forecast is a card when its P80 has moved; read twice, the same. The plan is named before it is passed (passed as a step of the message, it took 2.4 s against 1.7 s: SPROUT-PROBLEMS T2)"
path-read :
  s plan |
  with-plan : s .. [path := [finish : plan finish, said : plan said, waits : plan waits .. [rows := []], rows : (plan get "rows" else [])]]
  items : (by-id (with-plan path))
  with-plan .. [cards := (with-plan cards keep [card | card app != "path"] each [card | costed [with-plan path, items, card .. [why := plain-why]]]) .. (forecast-card with-plan)]
cards-of :
  s a |
  found : needing [a, in-view [a kind records, s view], s today]
  app-title : (if (s large) [a label, a app app title])
  kind-labels : (a kind field-labels)
  items : (by-id (s path))
  meetings : (if (a kind = "actions") [("meetings" records each [m | [m id, true]]) from-pairs, []])
  found each [c | t : (if (c kind = "actions" and ((meetings has (c r get "from" else "")) = false)) ["Action log", app-title]), costed [s path, items, c] .. [title : t, labels : kind-labels, acts : (if (s large) [[], none]), plain-why : c why]]
#acts-when-shown : "the actions of the card on screen, found from its app's own page as it comes up (an action item's from its meeting, opened first), not every card's as TODAY opens: an RFI's take its record opened at the RFI app four times, so a feed of many ran past a turn's 5 s"
#calm-lists : "the apps whose first screen lists calm rows (a row a record, no button but its number), so a record's actions show there only once it is opened (record-acts): their whole list isn't drawn for a card (at 500 open RFIs, drawing it took 2 s and found nothing)"
calm-lists : ["rfi"]
shown-acts : [s | if (s large) [s, (feed : waiting s, if (feed count = 0) [s, if (feed 1 has "acts" and (feed 1 get "acts" = none)) [(found : acts-of [s, feed 1], s .. [cards := (s cards each [card | if (card id = (feed 1 id)) [card .. [acts := found], card]])]), s]])]]
acts-of :
  s card |
  if (card kind = "actions" and (card title = "Action log")) [[], (
    page : (card app app)
    begun : (card app begun-with (s begin with ["project", s view project]))
    acts-for [card app, page, begun, if ((card app) is-in calm-lists) [[], commands [card app, page, begun, [[]]]], card r]
  )]
#acts-for : "the actions an app has for a record: those drawn for its id as the app opens; else those drawn once what it came from is opened (an action item's meeting); else, where the app's list is calm rows (RFIs), those drawn once the record itself is opened (record-acts)"
acts-for :
  name page s0 cs r |
  mine : (cs keep [c | c id = (r id)])
  from : (r get "from")
  up : (cs keep [c | from != none and (c id = from)])
  if (mine count > 0) [mine, if (up count > 0) [commands [name, page, s0, [[up 1 on]]] keep [c | c id = (r id)], record-acts [name, page, s0, r id]]]
#the-forecast : "PATH's plan as PATH works it out when it opens (its first runs, the same each time; none of it when PATH isn't among the pages), read once: its forecast is a card when its P80 finish isn't the one you last looked at, and its cost of waiting is said under the date and on the cards"
path-plan : [s | if ("path" is-in (s pages)) [("path" begun-with (s begin with ["project", s view project])) plan, start path]]
forecast-card : [s | if (s path said runs = 0) [[], forecast-said [s path, s looks, "path" app title]]]
forecast-said :
  p looks title |
  was : (if (looks count = 0) ["", looks 1 p80])
  now : (p said p80)
  moved : (if (was = "") ["P80 finish {now ddmmmyyyy}: you haven't looked yet", "P80 finish moved {if (now > was) ["later", "earlier"]}, from {was ddmmmyyyy} to {now ddmmmyyyy}, since you last looked"])
  if (now = was) [[], [[app : "path", title : title, kind : "", id : "path", r : [id : "PATH", title : "forecast", finish : p finish, p50 : (p said p50), p80 : now, was : was], why : moved, labels : [finish : "Finish on the critical path", p50 : "P50 finish (half the runs)", p80 : "P80 finish (four in five)", was : "P80 when you last looked"], acts : []]]]

#the-calendar : "every app's dated records on one month, as each app's own calendar draws them (decision 113's month-view): its date field, its late and done marks, and moving a record (its own set, so its rules apply and TRACE names you); each named by its app (a register by its own title, as Actions); each app's page opened only while Calendar is chosen (none else), records with no date left out"
calendar-apps : ["rfi", "submittals", "minutes", "change-orders", "actions"]
gathered-from :
  s names |
  e : (s begin with ["project", s view project])
  one : [name | page : (name app), b : (name begun-with e), m : months (page draw (page update [b, [on : "as", is : "calendar"]])), from : (if (b get "c" = none) [page title, b c title]), if (m count = 0) [[], m 1 items keep [i | i day != ""] each [i | i .. [app : name, from : from, part : (m 1 part), on : (m 1 on)]]]]
  names keep [name | s as = "calendar" and (name is-in (s pages))] fold [[], [all name | all .. (one name)]]
gathered : [s | gathered-from [s, calendar-apps]]
#one-app-a-turn : "chosen, the month shows at once and each app's calendar is gathered in a turn of its own (an app's page opened for the first time takes a while), so no turn runs long"
chosen :
  state way |
  s : state .. [as := way, months := [], note := ""]
  go : (if (way = "calendar") [calendar-apps keep [name | name is-in (s pages)] each [name | [on : "gather", app : name] later], []])
  s
gather :
  s name |
  found : gathered-from [s, [name]]
  s .. [months := ((s months keep [x | x app != name]) .. found)]
#moving : "a record moved on the month: done at its own app as its own calendar would (its set, with the field its calendar dates by), the app's note said; shown on its new day at once, and read again when the store has it"
move-one :
  s e |
  found : (s months keep [x | x id = (e id)])
  done : (found each [i | act [i app app, i app begun-with (s begin with ["project", s view project]), [opens : [], on : (i on) .. [id : i id, part : i part, text : e text]], []]])
  said : (if (done count = 0) ["", (done 1) get "note" else ""])
  if (done count = 0) [s, s .. [months := (s months each [x | if (x id = (e id)) [x .. [day := e text], x]]), note := (if (said = "") ["{e id} moved to {e text ddmmmyyyy}.", said])]]
#schedule-on-the-month : "PATH's activities not done, on the month read-only (the schedule moves only in PATH, decision 149): a start when not started and a finish, a milestone once; each opens PATH at it"
schedule-items : [s | (s path get "rows" else []) keep [r | r pct < 100] each [r | at : [day what | [id : "{r id}-{what}", day : day, text : "{r name}{if (what = "milestone") ["", ", {what}"]}", late : false, done : false, app : "path", from : "PATH", go : "path.html?show={r id}"]], if (r length = 0) [[at [r start, "milestone"]], (if (r pct = 0) [[at [r start, "starts"]], []]) .. [at [r finish, "finishes"]]]] fold [[], [a x | a .. x]]]
month-items : [s | s months .. (schedule-items s)]
#what-to-show : "the apps whose records are on the month, each a button that shows or hides its records (all shown at first)"
kinds-row : [s | all : month-items s, names : (all each [i | i app]) unique, row (names each [n | button [(all find [i | i app = n]) get "from" else n, [on : "kind", is : n]] .. [active : (n is-in (s hide) = false)]]) .. [class : "chips kinds"]]
calendar : [s | [tag : "month", today : s today, part : "", on : [on : "move"], items : (month-items s keep [i | (i app) is-in (s hide) = false] each [i | [id : i id, day : i day, text : i text, late : i late, done : i done, go : (i get "go" else "")]])]]

#the-feed : "the cards still to see: not skipped, not put away until a later day"
waiting : [s | s cards keep [c | (c id) is-in (s skipped) = false and (s laters keep [l | l record = (c id) and (l until > (s today))] count = 0)]]
card-of : [s id | cs : (s cards keep [c | c id = id]), if (cs count = 0) [none, cs 1]]
typed-in : [s id h | t : (s typed get "{id}-{h as-id}"), t else ""]
#an-action-done : "an action done as a person would at its app (its page's own events, its text boxes filled from the card's), the app's own note the answer; once the app has saved, the record no longer needs you and this page reads the store again, so it leaves the feed"
do-act :
  s id k |
  c : card-of [s, id]
  cmd : (c acts k)
  fill : (cmd needs keep [n | n kind = "text-box"] each [n | n on .. [text : typed-in [s, id, n text]]])
  after : act [c app app, c app begun-with (s begin with ["project", s view project]), cmd, fill]
  said : (after get "note")
  s .. [acted := s acted .. [[app : c title, id : id]], note := (if (said = none or (said = "")) ["{cmd text} {id}: done.", said])]
#later : "put away until tomorrow (the next working day): a record of yours in the store, so it stays put away on every device"
put-later :
  s which |
  r : [id : "later-{which}-{s who as-id}", record : which, who : s who, until : (weekdays add [s today, 1]), at : s today]
  "later" save r
  s .. [laters := held [s laters, r], open := "", note := ""]
#seen : "the forecast looked at: what its P80 was, kept as a record of yours"
look :
  s |
  p80 : ((card-of [s, "path"]) r p80)
  r : [id : "looked-path-{s who as-id}", who : s who, p80 : p80]
  "looked" save r
  s .. [looks := [r], cards := (s cards keep [c | c id != "path"]), note := ""]
#open-one : "a card tapped: all of the record and its history from the change log; tapped again, back to the card"
open-one : [s id | c : card-of [s, id], if (s open = id or (c = none)) [s .. [open := ""], s .. [open := id, log := (if (c kind = "") [[], c kind history keep [v | v id = id]])]]]

update : [state event | shown-acts (updated [state, event])]
updated :
  state event |
  event on match
    "begin", opened [state, event]
    "project", opened [state .. [path := start path], state begin with ["project", event is] with ["again", false]]
    "plan", if (state large) [state, (plan : path-plan state, path-read [state, plan])]
    "act", do-act [state .. [menu := ""], event id, event k]
    "as", chosen [state, event is]
    "gather", gather [state, event app]
    "kind", state .. [hide := (if ((event is) is-in (state hide)) [state hide keep [x | x != (event is)], state hide .. [event is]])]
    "move", move-one [state, event]
    "menu", state .. [menu := event is]
    "risks", state .. [risks := (state risks = false)]
    "type", state .. [typed := (state typed with ["{event id}-{event hint as-id}", event text])]
    "skip", state .. [skipped := state skipped .. [event id], open := "", note := ""]
    "later", put-later [state, event id]
    "look", look state
    "open", open-one [state, event id]
    "again", state .. [skipped := [], note := ""]
    any, state

#fold-of : "the choice an action sits behind in its app (the is of the open button pressed to draw it, as \"send\" for an RFI's Send to), or \"\" when it is drawn without one. Example: fold-of [text : \"Aiko Tanaka\", opens : [[on : \"show\"], [on : \"open\", is : \"send\"]]] gives \"send\""
fold-of : [action | opens : (action get "opens" else []), last-event : (if (opens count = 0) [[], opens last]), if (last-event get "on" = "open") [last-event get "is", ""]]

source-route : [c | if (c app = "path") ["path.html", if (c kind = "changes") ["atlas.html#rec=changes/{c id}", "{if (c kind = "actions") ["actions", c app]}.html?show={c id}"]]]
#one-card : "one compact priority: which app and why it's here; full record and history on deliberate disclosure; the boxes its actions need (what the last action said shows over the card, the app's own words); then in thumb reach its actions as big buttons, Later and Skip"
card-view :
  s c left |
  all : (s open = (c id))
  boxes : (c acts fold [[], [bs a | bs .. (a needs keep [n | n kind = "text-box" and (bs keep [b | b text = (n text)] count = 0)])]])
  act-button : [k | button [c acts k text, [on : "act", id : c id, k : k]]]
  behind : [choice | c acts count times [k | k] keep [k | fold-of (c acts k) = choice]]
  choices : (c acts fold [[], [found action | choice : fold-of action, if (choice = "" or (choice is-in found)) [found, found .. [choice]]]])
  own : (behind "" each act-button) .. (if (c app = "path") [[button ["Reviewed", [on : "look"]]], []])
  menus : (choices each [choice | menu-key : "{c id} {choice}", unfolded : (s menu = menu-key), menu [button [(if (choice = "send") ["Send to", choice capitalized]), [on : "menu", is : (if (unfolded) ["", menu-key])]], unfolded, behind choice each act-button]])
  column [
    row [label "Next priority" .. [class : "today-next"], label (c title) .. [class : "today-category"]] .. [class : "today-card-head"]
    heading (c r get "title" else (c r get "name" else (c id))) .. [class : "today-priority-title"]
    para (c get "plain-why" else (c why)) .. [class : "today-reason"]
    if (boxes count = 0) [nothing, column (boxes each [b | text-box [text : typed-in [s, c id, b text], on : [on : "type", id : c id, hint : b text], hint : b text, kind : b box]])]
    row ([link [source-route c, [label (if (c kind = "actions") ["Open action", if (c app = "punch") ["Open to check", "Open source"]])]] .. [class : "v-button today-source"]] .. own .. menus) .. [class : "today-primary-actions"]
    row [button [(if (all) ["Hide details", "Details"]), [on : "open", id : c id]] .. [active : all, class : "today-details"], button ["Later", [on : "later", id : c id]] .. [class : "quiet"], button ["Skip", [on : "skip", id : c id]] .. [class : "quiet"]] .. [class : "today-secondary-actions"]
    if (all) [column [label (c id) .. [class : "quiet"], para (c why) .. [class : "today-risk-text"], record-view [c r, c labels, s today, true], if (s log count > 0) [history-view (history-of [s log, c labels]), nothing]] .. [class : "today-expanded"], nothing]
  ] .. [class : "today-priority"]
#the-end : "the feed ends: nothing more loads; what came up today, app by app: done (it no longer needs you), put away until later, skipped. Before the page has opened (its begin event not worked out, or stopped), it claims nothing: what needs you isn't worked out yet"
the-end :
  s |
  gone : (s acted keep [x | s cards keep [c | c id = (x id)] count = 0])
  away : (s cards keep [c | s laters keep [l | l record = (c id) and (l until > (s today))] count > 0])
  skipped : (s cards keep [c | (c id) is-in (s skipped) and (away keep [l | l id = (c id)] count = 0)])
  apps : ((gone each [x | x app]) .. (s cards each [c | c title])) unique
  box
    heading "Review complete"
    para (if (s cards count + (gone count) = 0) ["No pending actions in this project.", "{gone count} done, {away count} for later, {skipped count} skipped."])
    column (apps each [t | n : [xs | xs keep [x | (x get "app" = t) or (x get "title" = t)] count], row [label t, label "{n gone} done", label "{n away} later", label "{n skipped} skipped"]]) .. [class : "today-end-summary"]
    if (skipped count = 0) [nothing, row [button ["Go through the skipped ones", [on : "again"]]]]

risk-panel : [s |
  t : wait-today (s path waits)
  column [
    row [button [(if (s risks) ["Hide schedule context", "Schedule context"]), [on : "risks"]] .. [active : s risks, class : "today-context-trigger"]] .. [class : "today-context-row"]
    if (s risks) [column [
      if (s large) [para "Open PATH for forecast and waiting costs for this project.", if (t = "") [para "Forecast not calculated yet.", para "Waiting costs {t}.{if (s path waits next = "") ["", " The next float runs out after {s path waits next ddmmmyyyy}."]}"]]
      link ["path.html", [label "Open PATH forecast"]] .. [class : "v-button"]
    ] .. [class : "today-risk-panel"], nothing]
  ] .. [class : "today-status"]]

draw :
  s |
  w : waiting s
  (column
    row [heading "TODAY", today-label (s today) .. [text := "{s today weekday}, {s today ddmmmyyyy}"], link ["personal-todo.html", [label "My tasks · private"]] .. [class : "v-button personal-shortcut"]] .. [class : "today-header"]
    project-pick (s view)
    risk-panel s
    segments [[["feed", "Focus"], ["calendar", "Calendar"]], s as, [on : "as"]]
    if (s note = "") [nothing, para (s note) .. [class : "quiet"]]
    if (s as = "calendar") [column [kinds-row s, calendar s], if (w count = 0) [if (s begin get "today" = none) [para "Preparing your day…" .. [class : "quiet"], the-end s], card-view [s, w 1, w count]]]
  ) .. [class : "today-flow"]

#tests-run-the-pieces : "the records that need you and why, a card skipped, put away and looked at, the forecast's line, and the end with its counts by app"
tests :
  (schedule-items (start .. [path := [rows : [[id : "a", name : "Pour", pct : 0, length : 3, start : "2027-04-20", finish : "2027-04-22"], [id : "m", name : "Handover", pct : 0, length : 0, start : "2027-05-03", finish : "2027-05-03"], [id : "b", name : "Strip", pct : 40, length : 2, start : "2027-04-19", finish : "2027-04-21"], [id : "d", name : "Done", pct : 100, length : 1, start : "2027-04-01", finish : "2027-04-01"]]]])) each [i | "{i day} {i text} {i go}"] = ["2027-04-20 Pour, starts path.html?show=a", "2027-04-22 Pour, finishes path.html?show=a", "2027-05-03 Handover path.html?show=m", "2027-04-21 Strip, finishes path.html?show=b"]
  asks each [a | needing [a, examples get (a kind), "2027-04-19"] each [c | c id]] = [["rfi-004", "rfi-008", "rfi-003"], ["submittal-04"], ["punch-03"], ["potential-change-02"], ["action-01"]]
  needing [asks 1, examples rfis, "2027-04-19"] each [c | c why] = ["Due 15APR2027, 4 days late, with Aiko Tanaka", "A draft, not sent yet, due 30APR2027, with you", "Answered, to close, with you"]
  [needing [asks 3, examples punch, "2027-04-19"] 1 why, needing [asks 5, examples actions, "2027-04-19"] 1 why, needing [asks 2, examples submittals, "2027-04-19"] 1 why] = ["Done, waiting for your check, with you", "An action from meeting-13, due today, with Rui Costa", "Waiting on review, due 20APR2027, with the reviewer"]
  (s : start .. [cards := needing [asks 1, examples rfis, "2027-04-19"]], t : update [s, [on : "skip", id : "rfi-004"]], waiting t 1 id) = "rfi-008"
  (s : start .. [cards := needing [asks 1, examples rfis, "2027-04-19"], who := "Priya Raman"], t : update [s, [on : "later", id : "rfi-004"]], [t laters 1 until, t laters 1 who, waiting t each [c | c id]]) = ["2027-04-20", "Priya Raman", ["rfi-008", "rfi-003"]]
  (f : forecast-said [forecast-for-tests, [], "PATH"], g : forecast-said [forecast-for-tests, [[id : "looked-001", p80 : "2028-11-14"]], "PATH"], [f 1 why, g 1 why, forecast-said [forecast-for-tests, [[p80 : "2028-11-28"]], "PATH"]]) = ["P80 finish 28NOV2028: you haven't looked yet", "P80 finish moved later, from 14NOV2028 to 28NOV2028, since you last looked", []]
  (s : start .. [cards := forecast-said [forecast-for-tests, [], "PATH"]], t : update [s, [on : "look"]], [t looks 1 p80, t cards]) = ["2028-11-28", []]
  (s : start .. [cards := needing [asks 1, examples rfis, "2027-04-19"]], t : update [s, [on : "type", id : "rfi-004", hint : "Answer", text : "Use a lift"]], typed-in [t, "rfi-004", "Answer"]) = "Use a lift"
  (s : start .. [cards := (needing [asks 1, examples rfis, "2027-04-19"] each [c | c .. [title : "RFIs", labels : [title : "Subject"], acts : []]]), skipped := ["rfi-004", "rfi-008"], acted := [[app : "RFIs", id : "rfi-002"]]], v : draw s, v 6 2 text) = "Which guard height governs"
  (s : start .. [cards := (needing [asks 1, examples rfis, "2027-04-19"] each [c | c .. [title : "RFIs", labels : [title : "Subject"], acts : []]]), skipped := ["rfi-004", "rfi-008", "rfi-003"], acted := [[app : "RFIs", id : "rfi-002"]]], e : the-end s, [e 1 text, e 2 text, e 3 1 1 text, e 3 1 2 text, e 3 1 4 text]) = ["Review complete", "1 done, 0 for later, 3 skipped.", "RFIs", "1 done", "3 skipped"]
  (update [start .. [skipped := ["rfi-004"]], [on : "again"]]) skipped = []
  (c : costed [forecast-for-tests, by-id forecast-for-tests, needing [asks 1, examples rfis, "2027-04-19"] 1], d : draw (start .. [path := forecast-for-tests, risks := true]), [c why, d 3 2 1 text]) = ["Due 15APR2027, 4 days late, with Aiko Tanaka; free until 23APR2027, then $18,300 to $20,200 a day", "Waiting costs nothing a day today. The next float runs out after 21APR2027."]
  (p : forecast-for-tests .. [said := [runs : 0]], s : path-read [start .. [cards := (needing [asks 1, examples rfis, "2027-04-19"] each [c | c .. [title : "RFIs", labels : [], acts : [], plain-why : c why]]) .. (forecast-said [forecast-for-tests, [], "PATH"])], p], t : path-read [s, p], [s cards 1 why, s cards count, t cards 1 why = (s cards 1 why), by-id [waits : [items : [[id : "x"], [id : "x"]]]]]) = ["Due 15APR2027, 4 days late, with Aiko Tanaka; free until 23APR2027, then $18,300 to $20,200 a day", 3, true, none]
  (m : [[id : "rfi-004", day : "2027-04-15", text : "Guard height", late : true, done : false, app : "rfi", part : "due", on : [on : "set"]], [id : "meeting-13", day : "2027-04-08", text : "OAC 13", late : false, done : true, app : "minutes", part : "on", on : [on : "set"]]], v : ((draw (start .. [as := "calendar", months := m])) 6 2), [v tag, v on on, v items each [i | "{i id} {i day}"], (draw (start .. [months := m, begin := [on : "begin", today : "2027-04-19"]])) 6 class, (draw start) 6 text]) = ["month", "move", ["rfi-004 2027-04-15", "meeting-13 2027-04-08"], "box", "Preparing your day…"]
  (m : [[id : "rfi-004", day : "2027-04-15", text : "Guard height", late : true, done : false, app : "rfi", from : "RFIs", part : "due", on : [on : "set"]], [id : "meeting-13", day : "2027-04-08", text : "OAC 13", late : false, done : true, app : "minutes", from : "Meeting minutes", part : "on", on : [on : "set"]]], s : update [start .. [as := "calendar", months := m], [on : "kind", is : "rfi"]], v : draw s, [v 6 1 each [b | "{b text} {b active}"], v 6 2 items each [i | i id], (update [s, [on : "kind", is : "rfi"]]) hide]) = [["RFIs false", "Meeting minutes true"], ["meeting-13"], []]
  (update [start .. [as := "calendar"], [on : "move", id : "rfi-999", text : "2027-04-30"]]) as = "calendar"
  [source-route [app : "minutes", kind : "actions", id : "action-rounds-x"], source-route [app : "punch", kind : "punch", id : "punch-x"], source-route [app : "change-orders", kind : "changes", id : "change-x"]] = ["actions.html?show=action-rounds-x", "punch.html?show=punch-x", "atlas.html#rec=changes/change-x"]

  (c : [app : "rfi", title : "RFIs", kind : "rfis", id : "rfi-test", r : [id : "rfi-test", title : "Actual priority"], plain-why : "Due today", why : "Due today; cost detail", labels : [], acts : []], v : card-view [start, c, 3], [v 2 text, v 3 text]) = ["Actual priority", "Due today"]
