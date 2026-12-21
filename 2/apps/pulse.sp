title : "PULSE"
kind : "app"
about : "Field reports in one place: take or choose a photo, add an observation and location, and file it. Reports taken offline wait in the outbox. Project and trade conversations are available from HAL."
requires : ["save", "apps", "later"]
#receipt : "what the host's time bar says of this page's turns: the read marks, the clock running and the outbox are its bookkeeping (never shown, nor what Undo takes back); a message, a report, time added or a proposal turned down is said in plain words"
receipt : [quiet : ["seen", "pulse-clock", "pulse-outbox"], said : [messages : "You sent a message", field-reports : "You sent a report from site", time : "You booked time", proposals : "You turned it down"]]

#examples-for-tests : "a few of CORE's records and messages, for the tests cell; the app reads the store's own"
examples :
  [id : "rfi-002", project : "harbour-island", title : "Stair risers over 180 mm", due : "2027-04-21", status : "Open"]
  [id : "rfi-003", project : "harbour-island", title : "Which guard height governs on the landing", due : "2027-04-16", status : "Answered"]
  [id : "rfi-004", project : "harbour-island", title : "Ramp length for 1 in 15 within the pad", due : "2027-04-15", status : "Open"]
  [id : "rfi-008", project : "elsewhere", title : "Rebar congestion at the core wall coupling beams", due : "2027-04-16", status : "Draft"]
people-for-tests : [[id : "contact-03", name : "Rui Costa", org : "organization-03", role : "Engineer of record", email : "r.costa@example.com", phone : "416-555-0103", last : "2027-04-16", born : ""], [id : "contact-17", name : "Steve Novak", org : "organization-05", role : "Site superintendent", email : "s.novak@example.com", phone : "905-555-0117", last : "2027-04-15", born : "1979-06-02"], [id : "contact-18", name : "Stephen Osei", org : "organization-08", role : "Foreman", email : "s.osei@example.com", phone : "416-555-0118", last : "2027-04-12", born : "1985-11-20"], [id : "contact-19", name : "Steven Park", org : "organization-06", role : "Estimator", email : "s.park@example.com", phone : "905-555-0119", last : "2027-04-07", born : "1991-03-14"]]
orgs-for-tests : [[id : "organization-05", name : "Keel Shoring"], [id : "organization-08", name : "Brant Structural"]]
view-for-tests : [project : "harbour-island", projects : [[id : "harbour-island", title : "Harbour Island", portfolio : ""], [id : "elsewhere", title : "Elsewhere", portfolio : ""]], portfolios : []]

start :
  today : "2027-04-19", who : "", role : "Project manager", view : [project : "ALL", projects : [], portfolios : []], begin : [on : "begin"], apps : [], messages : [], seen : [], records : [], people : [], results : [], menu : [app : "", id : "", commands : [], ids : [], typed : ""], chan : "", trades : [], find : "", field-limit : 12, feed : "all", legacy : false, focus-report : "", round-source : "", field-rows : [], field-known : [ids : [], people : [], today : ""], details-more : false, discard : false, back : 0, thread : "", fresh : [], list : false, draft : "", photo : "", place : "", csv : "", note : "", capturing : "", capture-thread : "", capture-project : "", took : [kind : "", id : "", photo : "", name : "", values : [], notes : "", level : "", fix : [], say : "", known : [ids : [], people : [], today : ""]], online : true, outbox : [], pane : "", scopes : [], clock : [], hours : [], tfind : "", panel : "", asking : false, anon : false, proposals : []

#the-assistant : "who answers a ? with no model connected: plain rules over the records, said plainly"
assistant : "Assistant"

#reading-words : "a text made small, its punctuation (but not the - in an id) made spaces, then its words"
plain : [t | ((["?", ",", ".", ";", ":", "!", "(", ")", "\""] fold [t, [x p | x split p join " "]]) small) words]
#an-id : "a word that's a record's id: words joined by - ending in a number (rfi-004, potential-change-06)"
is-id : [w | ps : (w split "-"), ps count > 1 and (ps last count > 0) and ((ps last split "" 1) number != none)]
ids-in : [t | plain t keep is-id unique]
#text-of : "a field read as text: \"\" where it's none"
text-of : [v | "{v else ""}"]
is-date : [w | w count = 10 and (w split "-" count = 3) and ((w split "-" 1) number != none)]
#kind-of-an-id : "the kind of record an id is (rfi-004 and rfi-hi-02 are rfis): the last word before its number that names one of CORE's kinds"
odd-kinds : [organization : "orgs", activity : "activities", meeting : "meetings", contact : "contacts"]
kind-of-word : [word | odd : (odd-kinds get word), if (odd != none) [odd, (kinds : (record-kinds keep [k | k = word or (k = "{word}s")]), if (kinds count = 0) ["", kinds 1])]]
kind-of : [id | parts : (id split "-"), named : (parts take (parts count - 1) each [word | kind-of-word word] keep [k | k != ""]), if (named count = 0) ["", named last]]
#words-for-kinds : "the words a question may use for a kind of record: its own name, one of it, and people for CORE's contacts"
kind-in : [ws | people : [people : "contacts", resources : "contacts", persons : "contacts", contacts : "contacts", contact : "contacts"], named : (ws each [w | p : (people get w), if (p != none) [p, (ks : (record-kinds keep [k | k = w or (k = "{w}s") or (w = "{k}s")]), if (ks count = 0) ["", ks 1])]] keep [k | k != ""]), if (named count = 0) ["", named 1]]

#where-messages-go : "the project's channel (its id; ALL with everything in view), a channel for each trade on it (a subcontractor's id: its people and its work) and the thread a record has (its id)"
channel : [s | s view project]
channels : [s | [channel s] .. (s trades each [o | o id])]
is-channel : [s t | t is-in (channels s)]
#here : "the channel in the main pane: the one picked, else the project's"
here : [s | if (s chan = "" or (is-channel [s, s chan] = false)) [channel s, s chan]]
#in-thread : "a thread's messages, without the reactions to them (each is kept with the message it answers)"
in-thread : [s t | s messages keep [m | m thread = t and (m kind != "reaction")]]
seen-id : [who | "seen-{who as-id}"]
seen-of : [s t | n : (if (s seen count = 0) [none, s seen 1 counts get t]), n else 0]
unread : [s t | in-thread [s, t] count - (seen-of [s, t]) max 0]
#threads-here : "the channel first, then every thread with messages in view, the newest talk first"
threads : [s | ms : in-view [s messages, s view], channels s .. ((ms each [m | m thread]) .. [s thread] keep [t | t != "" and (is-channel [s, t] = false)] unique sort-by [t | last-at [s, t]] reversed)]
last-at : [s t | ms : in-thread [s, t], if (ms count = 0) ["", ms last id]]
thread-title : [s t | r : (s records keep [x | x id = t]), o : (s trades keep [x | x id = t]), if (o count > 0) [o 1 name, if (t = (channel s)) [if (t = "ALL") ["Everything", (p : (s view projects keep [x | x id = t]), if (p count = 0) [t, p 1 title])], if (r count = 0) [t, "{t} {text-of (r 1 get "title")}"]]]]

#first-open : "the messages and the reader's marks, the proposals, what waits in their outbox and their clock, the records the messages name (so their cards are live: when one of those kinds changes, this is sent begin again), and the people; opened by another page (the project home), nothing marked seen; the channel of the project in view to start"
opened :
  s e |
  ms : "messages" records
  me : e who
  go : (if (s legacy and (s apps count = 0)) [[on : "apps"] later, none])
  s1 : s .. [today := e today, who := me, view := (e project view-of), begin := e, messages := ms, field-rows := ("field-reports" records), seen := ("seen" records keep [x | x id = (seen-id me)]), proposals := "proposals" records, menu := start menu]
  s2 : (if (e get "again" = true and (s thread != "")) [s1, s1 .. [thread := channel s1]])
  s3 : s2 .. [records := (if (s2 legacy) [named-records s2, []]), people := "contacts" records, trades := ("orgs" records keep [o | o get "type" = "Subcontractor"]), outbox := ("pulse-outbox" records keep [x | text-of (x get "who") = me and (x state = "waiting")]), clock := clock-of me]
  st : s3 .. [field-known := known-for s3]
  if (st legacy) [if (e get "again" = true or (e get "by" != none)) [st .. [results := results-for st], open-thread [st, here st]], st]
#apps-listed : "the apps in the list of apps (but those that drive the apps, as this one does), each page checked, in a turn of their own after the first draw (apps)"
listed-apps : [s | listed : (s begin get "apps"), s .. [apps := (if (listed = none) [[], listed keep [x | x name app get "kind" = "app" and (drives (x name) = false)]])]]
enter-channels : [s | if (s legacy) [s, listed-apps (open-thread [s .. [legacy := true], here s])]]
#drives-the-apps : "a page that drives the other apps (this one, the project home): it requires apps"
drives : [name | rs : (name app get "requires"), rs != none and ("apps" is-in (rs))]
#records-named : "the records the messages in view name (their kinds read, not every record kept)"
named-records : [s | ids : (in-view [s messages, s view] fold [[s thread], [a m | a .. (ids-in (m text)) .. (m cites)]]) unique, ids each [i | kind-of i] keep [k | k != ""] unique each [k | k records] fold [[], [a x | a .. x]]]

#an-app-run-here : "another app's page opened as itself (the host's begun-with): its start sent the begin event this page was sent, with the project in view; its commands found from its page (the view's commands), drawn as it opens and with its Add form open"
opened-app : [s name | name begun-with (s begin with ["project", s view project])]
commands-of : [s name | commands [name, name app, opened-app [s, name], [[], [[on : "open", is : "add"]]]]]
#a-records-commands : "what a person can do to one record at its app, found as they would: the app sent show with its id (every app shows a record found), then each choice drawn for that record (its status, who has the ball) a command, and each of its fields changed in place one that takes the new value"
record-commands :
  s name id |
  a : name app
  o : [[on : "show", id : id]]
  cs : controls (a draw (o fold [opened-app [s, name], [st e | a update [st, e]]]))
  said : [c | p : (c on get "part"), p else (c on on)]
  mine : (cs keep [c | c on get "id" = id and (c on on != "show") and (c on on != "thread")])
  sets : (mine keep [c | c kind = "button" and (c on get "is" != none)] each [c | [app : name, text : "{said c} {c on is}", id : id, on : c on, opens : o, needs : [], field : false]])
  boxes : (mine keep [c | c kind = "text-box"] each [c | [app : name, text : said c, id : id, on : c on, opens : o, needs : [c], field : true]])
  (record-acts [name, a, opened-app [s, name], id]) .. sets .. boxes
#aliases : "other names for an app: 1.0's glossary (RFI, PCO, CO, PO), its records' kind, and one of them (issue for issues)"
app-aliases : [rfis : "rfi", request-for-information : "rfi", pco : "change-orders", co : "change-orders", potential-change : "change-orders", change-order : "change-orders", changes : "change-orders", po : "commitments", purchase-order : "commitments", meetings : "minutes", meeting : "minutes", activities : "path", schedule : "path", punch-list : "punch", toolbox : "toolbox-talks", reports : "report", organizations : "orgs", people : "contacts"]
app-of : [s w | n : w small, a : (app-aliases get n), names : (s apps each [x | x name]), if (n is-in names) [n, if (a != none and (a is-in names)) [a, (p : (names keep [x | x = "{n}s"]), if (p count > 0) [p 1, ""])]]]
#id-aliases : "an id as 1.0's glossary also writes it: rfi-4 for rfi-004, pco-6 for potential-change-06; else as it is"
id-prefixes : [pco : "potential-change", co : "potential-change", rfi : "rfi"]
known : [i | k : kind-of i, k != "" and ((k records) keep [r | r id = i] count > 0)]
id-of : [w | ps : (w small split "-"), pre : (ps take (ps count - 1) join "-"), num : (ps last number), full : (id-prefixes get pre), p2 : (full else pre), k : kind-of "{p2}-1", if (k = "" or (num = none)) [w, (rs : (k records keep [r | r id starts-with "{p2}-" and ((r id split "-" last number) = num)]), if (rs count = 0) [w, rs 1 id])]]
#a-command-said : "a command as typed: its app, the record (if any), the action and what it needs, the boxes as their hints in quotes and the choices by what they choose"
said-as : [c | parts : (c needs keep [n | n kind = "button"] each [n | text-of (n on get "part")] keep [p | p != ""] unique), "/{c app} {if (c id = "") ["", "{c id} "]}{c text small}" .. ((c needs keep [n | n kind = "text-box"] each [n | " \"{n text}\""]) .. (parts each [p | " {p}"]) join "")]
typed-as : [c | "/{c app} {if (c id = "") ["", "{c id} "]}{c text small} "]

#run-a-command : "a / command run as a person would at that app: the button for the action named (and the record's, when an id is given), its text boxes filled (dates to date boxes, quoted texts to the rest in order) and its choices pressed (a quoted text that is one); what the app says back (its note) is the reply, which cites the records it names"
run :
  s line |
  qs : (line split "\"")
  quoted : (qs count times [i | i] keep [i | i mod 2 = 0] each [i | qs i])
  outside : ((qs count times [i | i] keep [i | i mod 2 = 1] each [i | qs i]) join " " words)
  said : (if (outside count = 0) ["", outside 1 split "" drop 1 join ""])
  name : app-of [s, said]
  if (name = "")
    [who : "PULSE", text : "There is no app called {said}. The apps: {s apps each [x | "/{x name}"] join ", "}.", cites : []]
    (
      rest : (outside drop 1 each [w | if (is-id w) [id-of w, w]])
      ids : (rest keep [w | is-id w and (known w)])
      id : (if (ids count = 0) ["", ids 1])
      cs : commands-of [s, name] .. (if (id = "") [[], record-commands [s, name, id]])
      action : (rest keep [w | is-date w = false and (w != id)] join " " small)
      also : (action .. " " .. (quoted join " ")) small
      hit : (cs keep [c | (c text small = action or (c text small = also)) and (id = "" or (c id = id) or (c id = ""))])
      found : (if (hit keep [c | c id = id] count > 0) [hit keep [c | c id = id], hit])
      if (found count = 0)
        [who : "PULSE", text : "{name} has no {if (action = "") ["action named", action]}{if (id = "") ["", " for {id}"]}. It can: {cs each [c | c text small] unique join ", "}.", cites : (if (id = "") [[], [id]])]
        if (id = "" and (found keep [c | c id != ""] count > 1))
          [who : "PULSE", text : "Which one? {found take 6 each [c | said-as c] join "; "}", cites : (found take 6 each [c | c id])]
          perform [s, name, found 1, if (found 1 text small = also) [[], quoted], rest keep is-date]
    )
perform :
  s name c quoted dates |
  a : name app
  choices : (c needs keep [n | n kind = "button"])
  boxes : (c needs keep [n | n kind = "text-box"])
  picked : (choices keep [n | quoted keep [q | q small = (n text small)] count > 0])
  left : (quoted keep [q | choices keep [n | n text small = (q small)] count = 0])
  ds : (left keep is-date) .. dates
  ts : (left keep [q | is-date q = false])
  dbox : (boxes keep [b | b box = "date"])
  tbox : (boxes keep [b | b box != "date"])
  fill : [bs vs | bs count times [k | k] keep [k | k <= (vs count)] each [k | (bs k) on .. [text : vs k]]]
  value : (quoted .. dates) .. [""] 1
  done : (if (c get "field" = true) [act [a, opened-app [s, name], c .. [on := c on .. [text : value]], []], act [a, opened-app [s, name], c, (fill [tbox, ts]) .. (fill [dbox, ds]) .. (picked each [n | n on])]])
  note : (done get "note")
  text : (if (note = none or (note = "")) ["{c text}{if (c id = "") ["", " " .. (c id)]}: done.", note])
  named : (s apps keep [x | x name = name])
  [who : (if (named count = 0) [a title, named 1 title]), text : text, cites : ((ids-in text .. [c id]) keep [i | i != ""] unique), undo : true]

#reports : "a report is one small value: a kind, conditions (where), columns, sort, group and detail; each follow-up makes a changed copy (..), never a new query, and every step stays in the thread, so back works"
labels : [org : "company", born : "DOB", last : "last contact", title : "title", name : "name", due : "due", status : "status", phone : "phone", role : "role", email : "email"]
said-fields : [dob : "born", birth : "born", birthday : "born", company : "org", organization : "org", firm : "org", contacted : "last"]
#personal : "fields about a person's private life, shown only to a role that may see them (decisions 69 and 70: never more visible than its sources)"
personal : ["born"]
may-see : ["Human resources"]
label-of : [c | l : (labels get c), l else c]
short-set : ["title", "name", "org", "phone", "status", "due"]
#close-forms : "names that are one name to a person searching (say which matched)"
close-forms : [steve : ["steve", "steven", "stephen", "stevie"], stephen : ["stephen", "steven", "steve", "stevie"], steven : ["steven", "stephen", "steve", "stevie"], mike : ["mike", "michael", "mick"], michael : ["michael", "mike", "mick"], dan : ["dan", "daniel", "danny"], daniel : ["daniel", "dan", "danny"]]
forms-of : [n | f : (close-forms get n), if (f = none) [[n], f]]
one-of : [w | if (w count > 3 and ((w split "" last) = "s")) [w split "" take (w count - 1) join "", w]]
fields-of : [rs | rs fold [[], [a r | a .. (r fields)]] unique keep [f | f != "id" and (f != "project") and (f != "links") and (f != "from")]]
#core-order : "the order CORE lists a kind's fields in (a record's fields come by name)"
core-order : ["title", "name", "org", "role", "status", "due", "email", "phone", "last"]
full-set : [rs | fs : (fields-of rs keep [f | f is-in personal = false]), (core-order keep [f | f is-in (fs)]) .. (fs keep [f | f is-in core-order = false])]
first-name : [r | n : (r get "name"), t : (if (n = none or (n = "")) [text-of (r get "title"), n]), ws : (t small words), if (ws count = 0) ["", ws 1]]
holds : [r w today | w field match ["first name", (first-name r) is-in (w is), "state", w is match ["late", is-late [r, today], "open", r status = "Open" or (r status = "Draft"), any, r status = "Closed" or (r status = "Done")], any, w is keep [x | x = (text-of (r get (w field)))] count > 0]]
#a-new-report : "? show (or list) a kind, perhaps named someone, late, open or closed: the kind's whole set of columns"
new-report : [ws rs | k : kind-in ws, at : (ws count times [i | i] keep [i | ws i = "named" or (ws i = "called")]), name : (if (at count = 0 or (at last = (ws count))) [[], [ws (at last + 1)]]), state : (ws keep [w | w = "late" or (w = "open") or (w = "closed")]), [kind : k, where : (if (name count = 0) [[], [[field : "first name", is : name]]]) .. (if (state count = 0) [[], [[field : "state", is : state 1]]]), columns : full-set rs, sort : "", group : "", detail : "full"]]
#a-follow-up : "a follow-up changes a copy: less or more detail, add or remove a column, sort or group by one, only someone, someone too (and their close forms), late or open; none when the words aren't one"
follow : [rep ws rs |
  w : [i | if (i <= (ws count) and (i > 0)) [ws i, ""]]
  at : [x | p : (ws count times [i | i] keep [i | ws i = x]), if (p count = 0) [0, p 1]]
  field : [x | f : (said-fields get x), n : (f else x), if (n is-in (fields-of rs)) [n, ""]]
  names : (rep where keep [c | c field = "first name"])
  others : (rep where keep [c | c field != "first name"])
  had : (if (names count = 0) [[], names 1 is])
  too : (at "too" + (at "also"))
  if (at "less" > 0) [rep .. [columns := (short-set keep [f | f is-in (rep columns)]), detail := "short"],
  if (at "more" > 0) [rep .. [columns := full-set rs .. (rep columns keep [c | c is-in personal]), detail := "full"],
  if (at "add" > 0 and (field (w (at "add" + 1)) != "")) [rep .. [columns := rep columns .. [field (w (at "add" + 1))] unique],
  if ((at "remove" + (at "drop") + (at "without")) > 0) [(f : field (w (at "remove" + (at "drop") + (at "without") + 1)), rep .. [columns := (rep columns keep [c | c != f])]),
  if (at "sort" > 0 and (field (w (at "sort" + 2)) != "")) [rep .. [sort := field (w (at "sort" + 2))],
  if (at "group" > 0 and (field (w (at "group" + 2)) != "")) [rep .. [group := field (w (at "group" + 2))],
  if (too > 0) [(n : one-of (w (if (at "show" > 0) [at "show" + 1, too - 1])), rep .. [where := others .. [[field : "first name", is : (had .. (forms-of n)) unique]]]),
  if (at "only" > 0) [rep .. [where := others .. [[field : "first name", is : [one-of (w (at "only" + 1))]]]],
  if (ws keep [x | x = "late" or (x = "open") or (x = "closed")] count > 0) [rep .. [where := (rep where keep [c | c field != "state"]) .. [[field : "state", is : (ws keep [x | x = "late" or (x = "open") or (x = "closed")] 1)]]], none]]]]]]]]]
]
#a-report-run : "a report over its kind's records (those in view): the rows, the columns shown (a personal one only to a role that may see it, else said why), sorted and grouped, a company's id shown as its name, and the report in one plain line"
table :
  rep rs orgs role today |
  rows : (rs keep [r | rep where keep [w | holds [r, w, today] = false] count = 0])
  hid : (rep columns keep [c | c is-in personal and (role is-in may-see = false)])
  cs : (if (rep group = "") [[], [rep group]]) .. (rep columns keep [c | c is-in hid = false and (c != (rep group))])
  by : (if (rep group != "") [rep group, rep sort])
  sorted : (if (by = "") [rows, rows sort-by [r | text-of (r get by)]])
  shown : [r c | v : text-of (r get c), o : (orgs keep [x | x id = v]), if (o count > 0) [o 1 name, if (c = "born" or (c = "last") or (c = "due")) [v ddmmmyyyy, "{v}"]]]
  name : (rep where keep [c | c field = "first name"])
  matched : (if (name count = 0) [[], rows each [r | first-name r capitalized] unique])
  where : (rep where each [c | if (c field = "first name") ["first name is {c is each [x | x capitalized] join " or "}", "{c is}"]] join " and ")
  [cols : (cs each label-of), rows : (sorted each [r | cs each [c | shown [r, c]]]), ids : (sorted each [r | r id]), hidden : (hid each label-of), matched : matched, line : "{rep kind capitalized}{if (where = "") ["", " where {where}"]} · {cs each label-of join ", "} · {sorted count} found"]
#results : "the report of each message in the open thread, run on what the store holds now (live: run again when its kind changes)"
results-for : [s | (in-thread [s, here s] .. (if (s thread = (here s)) [[], in-thread [s, s thread]])) keep [m | m report != ""] each [m | [id : m id, table : table [m report, (m report kind) records, "orgs" records, s role, s today]]]]
result-of : [s id | r : (s results keep [x | x id = id]), if (r count = 0) [none, r 1 table]]
csv-of : [t | ([t cols] .. (t rows)) each [r | r each [x | "\"{x split "\"" join "\"\""}\""] join ","] join "\n"]

#the-assistant-answers : "a ? answered by plain rules from the records: a follow-up to the thread's report; a proposal when it names a record and an action its app has (apply: that command, which a person applies); a report or a count of a kind (late, open or closed), citing each record; else it says plainly what it can do"
answer :
  s q |
  ws : plain q
  reps : (in-thread [s, s thread] keep [m | m report != ""])
  base : (if (reps count = 0) [none, reps last])
  k : kind-in ws
  rs : (if (k = "") [[], in-view [k records, s view]])
  ids : (ws keep is-id)
  app : (if (ids count = 0) [none, (n : (kind-of (ids 1) split "" take (kind-of (ids 1) count - 1) join ""), s apps keep [x | x name = n or (x name = (kind-of (ids 1)))])])
  acts : (if (app = none or (app count = 0)) [[], (commands-of [s, app 1 name] .. (record-acts [app 1 name, app 1 name app, opened-app [s, app 1 name], ids 1])) keep [c | c id = (ids 1) and ((c text small) is-in ws)]])
  more : (if (base = none) [none, follow [base report, ws, (base report kind) records]])
  if (base != none and ("back" is-in ws))
    (b : (s messages keep [m | m id = (base base)]), if (b count = 0) [[text : "There's no step before this one.", cites : [], apply : "", report : "", base : ""], [text : "Back a step.", cites : [], apply : "", report : (b 1 report), base : (b 1 base)]])
    if (more != none)
      [text : "Changed the report.", cites : [], apply : "", report : more, base : base id]
      if (acts count > 0)
        [text : "Proposed for a person to apply.", cites : [ids 1], apply : acts 1, report : "", base : ""]
        if (k = "")
          [text : "I can't answer that yet. I can count and list records of a kind (RFIs, actions, punch items, people…), late, open or closed; make a report you refine (? show me all resources named Steve, then ? less detail); and propose an action on a record (? close, then an RFI's number).", cites : [], apply : "", report : "", base : ""]
          (
            rep : new-report [ws, rs]
            t : table [rep, rs, [], s role, s today]
            if (ws keep [w | w = "many" or (w = "count") or (w = "number")] count > 0)
              [text : "{q words keep [w | kind-in (plain w) = k] 1}{if (rep where count = 0) ["", " {rep where last is}"]} in view: {t rows count}{if (t ids count = 0) ["", " ({t ids take 12 join ", "}{if (t ids count > 12) [" and more", ""]})"]}. Worked out from the records by plain rules.", cites : (t ids take 12), apply : "", report : "", base : ""]
              [text : "Here is the report.", cites : [], apply : "", report : rep, base : ""]
          )

#a-message : "a message kept: who, when (the demonstration's day, this device's time), its thread and project; only ever added"
post : [s m | r : (m pairs fold [[id : ("message" next-id (s messages each [x | x id])), project : project-for (s view), thread : s thread, who : s who, at : (s today at-now), text : "", kind : "talk", photo : "", place : "", cites : [], apply : "", report : "", base : "", reply-to : "", undo : false], [c p | c with [p 1, p 2]]]), "messages" save r, s .. [messages := s messages .. [r]]]
#read-marks : "what the reader has seen, by thread: a record of theirs, saved as a thread is opened or written in"
mark-seen : [s t | old : (if (s seen count = 0) [[], s seen 1 counts]), r : [id : seen-id (s who), who : s who, counts : (old with [t, in-thread [s, t] count])], "seen" save r, s .. [seen := [r]]]
#open-thread : "a thread opened: what the reader had seen of it kept for this visit (the New line and the jump to it), then marked seen"
open-thread : [s t | s2 : s .. [thread := t, chan := (if (is-channel [s, t]) [t, s chan]), find := (if (is-channel [s, t]) ["", s find]), list := false, panel := "", feed := "all", csv := "", fresh := (s fresh with [t, seen-of [s, t]])], s3 : s2 .. [records := named-records s2], mark-seen [s3 .. [results := results-for s3], t]]
#send : "what's typed goes by its first mark: / a command, ? the assistant, else talk (with the photo and place, if any); with no name yet, the name is asked first (once), what's typed kept"
send : [s | if (s draft words count = 0 and (s photo = "") and (s place = "")) [s, if (s who = "" and (s anon = false)) [s .. [asking := true, panel := ""], send-now s]]]
#gave-name : "the person's name, given in the small box (the host keeps it as CORE keeps it: the box's event says me, engine/trust.js): what waited is sent under it; Not now sends without one, and it isn't asked again this visit"
gave-name : [s n | name : (n words join " "), if (name = "") [s, (s1 : s .. [who := name, asking := false], s2 : (if (s asking) [send s1, s1]), if (s2 pane = "time") [time-opened s2, s2])]]
send-now :
  s |
  t : (s draft words join " ")
  c : (if (t = "") ["", t split "" 1])
  s1 : s .. [draft := "", photo := "", place := "", note := "", back := 0, menu := start menu, panel := "", asking := false]
  if (t = "" and (s photo = "") and (s place = ""))
    s
    (
      s2 : (c match ["/", (r : run [s1, t], post [post [s1, [text : t, kind : "command"]], [who : r who, text : r text, kind : "reply", cites : r cites, undo : (r get "undo" = true)]]), "?", answered [s1, t], any, post [s1, [text : t, photo : s photo, place : s place]]])
      s3 : s2 .. [records := named-records s2]
      s4 : mark-seen [s3 .. [results := results-for s3], s thread]
      s4 .. [fresh := (s4 fresh with [s thread, in-thread [s4, s thread] count])]
    )
#answered : "a ? sent: the question and the assistant's answer, as messages; a proposal is kept as a record first, and the answer keeps its id (apply)"
answered : [s typed | reply : answer [s, typed], kept : (if (reply apply = "") [s, proposing [s, reply apply, typed]]), post [post [kept, [text : typed, kind : "question"]], [who : assistant, text : reply text, kind : (if (reply apply = "") ["answer", "proposal"]), cites : reply cites, apply : (if (reply apply = "") ["", kept proposals last id]), report : reply report, base : reply base]]]
#a-proposal-kept : "a change the assistant proposes, kept as a record of the kind proposals, so Changes waiting lists it beside the others: the command a person would type (action, as commands gives it: its app and record), who asked and what (the question without its ?) as its why, the thread it's proposed in (where it's applied), waiting until a person applies it here or turns it down, here or there"
proposal-of : [s action question when | [id : ("proposal" next-id (s proposals each [one | one id])), kind : "command", target : [app : action app, id : action id], command : typed-as action, title : "{action text} {action id}", why : "{shown-name (s who)} asked: {(question split "" drop 1 join "") words join " "}", by : [label : "PULSE's assistant", by : "assistant"], at : when, project : project-for (s view), thread : s thread, state : "waiting"]]
proposing : [s action question | made : proposal-of [s, action, question, s today at-now], "proposals" save made, s .. [proposals := s proposals .. [made]]]
#apply-or-turn-down : "a proposal still waiting applied (its command run as the person who applies it, the reply after it) or turned down, each said in the thread; its record saved settled in the same turn, so Changes waiting shows it the same. A command its app refuses (the record changed since: no undo in the reply) leaves it waiting. One settled already, here or in Changes waiting, is left as it is"
settle :
  s id yes |
  message : (s messages find [one | one id = id])
  proposed : (s proposals find [one | one id = (message apply)])
  waiting : (if (proposed = none) [false, proposed state = "waiting"])
  if (waiting = false)
    s
    (
      reply : (if (yes) [run [s, proposed command], none])
      said : (if (yes) [(posted : post [post [s, [text : "Applied: {proposed command}", kind : "applied", reply-to : id]], [who : reply who, text : reply text, kind : "reply", cites : reply cites]], posted .. [records := named-records posted]), post [s, [text : "Turned down.", kind : "turned-down", reply-to : id]]])
      worked : (if (yes) [reply get "undo" = true, true])
      if (worked = false)
        said
        (
          after : settled [proposed, yes, s who, s today at-now]
          "proposals" save after
          said .. [proposals := (said proposals each [one | if (one id = (after id)) [after, one]])]
        )
    )
#settled : "a proposal settled: applied or turned down, by whom and when (the fields Changes waiting reads)"
settled : [proposed yes who when | if (yes) [proposed .. [state := "applied"] with ["appliedBy", who] with ["appliedAt", when], proposed .. [state := "dropped"] with ["droppedBy", who] with ["droppedAt", when]]]
#take-back : "a command's change undone from its answer's card: the turn it ran in taken back (the host's undo, the messages kept), said after it"
take-back : [s id | m : (s messages find [x | x id = id]), id undo-of, s2 : post [s, [text : "Undone: {if (m cites count = 0) ["the change", m cites join ", "]} back as before.", kind : "undone", thread : m thread, reply-to : id, cites : m cites]], s3 : s2 .. [records := named-records s2, field-rows := ((s2 field-rows keep [r | r id != (rec id)]) .. [rec])], s4 : mark-seen [s3, m thread], s4 .. [fresh := (s4 fresh with [m thread, in-thread [s4, m thread] count])]]
#history : "what this person sent (commands and questions), newest first: the up arrow goes back through it, down forward"
history : [s | unique-last (s messages keep [m | m who = (s who) and (m kind = "command" or (m kind = "question"))] each [m | m text])]
unique-last : [ts | ts count times [i | i] keep [i | ts drop i keep [t | t = (ts i)] count = 0] each [i | ts i]]
recall : [s b | h : history s, n : (s back + b), k : (if (n < 0) [0, if (n > (h count)) [h count, n]]), typing [s .. [back := k], if (k = 0) ["", h (h count + 1 - k)]]]
#tab : "Tab completes: the one way on, else what every way on starts with, else the first"
lead : [a b | n : (if (a count < (b count)) [a count, b count]), k : (n times [i | i] keep [i | (a split "" take i join "") = (b split "" take i join "")]), if (k count = 0) ["", a split "" take (k last) join ""]]
tabbed : [s t | s1 : typing [s, t], os : (options s1 each [o | o 2]), c : (if (os count = 0) [t, os fold [os 1, [a o | lead [a, o]]]]), typing [s1, if (os count = 1) [os 1, if (c count > (t count)) [c, if (os count = 0) [t, os 1]]]]]
#reactions : "a reaction: a few plain words (read, on it, done), each kept as a message (kind reaction) answering the one it's about, once a person and word"
reaction-words : ["Read", "On it", "Done"]
react : [s id say | m : (s messages find [x | x id = id]), if (reactions [s, id] keep [x | x who = (s who) and (x text = say)] count > 0) [s, post [s, [text : say, kind : "reaction", thread : m thread, reply-to : id]]]]
reactions : [s id | s messages keep [x | x kind = "reaction" and (x reply-to = id)]]
#completion : "while a / is typed: the app named (by its name or another, RFI for rfi) and the record (rfi-4 for rfi-004), the commands of both (worked out once, then kept), and the ids that start with a word being typed"
typing :
  s t |
  ws : t words
  name : (if (ws count = 0 or ((t split "" 1) != "/")) ["", app-of [s, ws 1 split "" drop 1 join ""]])
  id : (if (name = "" or (ws count < 2) or (is-id (ws 2) = false)) ["", (i : id-of (ws 2), if (known i) [i, ""])])
  tip : (if (ws count = 0 or ((t split "" last) = " ")) ["", ws last])
  found : (if (name = "" or (ws count < 2) or (tip split "-" count < 2)) [[], (k : kind-of tip, if (k = "") [[], k records keep [r | r id starts-with (tip small) and (r id != (tip small))] take 8 each [r | [r id, first-line r]]])])
  now-typed : (if (name = "") [t, "/{name}" .. (ws drop 1 each [w | " " .. (if (is-id w) [id-of w, w])] join "") .. (if ((t split "" last) = " ") [" ", ""])])
  s2 : s .. [draft := t, menu := s menu .. [ids := found, typed := now-typed]]
  if (name = "" or (name = (s menu app) and (id = (s menu id))) or (ws count < 2 and ((t split "" last) != " ")))
    s2
    (cs : commands-of [s, name] .. (if (id = "") [[], record-commands [s, name, id]]), s2 .. [menu := [app : name, id : id, commands : cs, ids : found, typed : now-typed]])
first-line : [r | t : text-of (r get "title"), if (t = "") [text-of (r get "name"), t]]

#capture : "the field, as 1.0's PULSE captures it, from the big button in the box: what's being recorded (1.0's kinds), a photo (the phone's camera, taken again as often as wanted), the details (1.0's fields for the kind; ids, people and dates completed as CORE's minutes complete them), and where (the GPS fix with how sure it is, and the compass heading; the host's, asked at the tap that picks the kind). It posts as a card in the thread it was made in, and is kept as a field-reports record the shape 1.0 keeps (decision 52: the raw facts as they came), so CORE's Field reports shows it. With no signal it waits in the outbox on this phone, said plainly, and posts itself when the signal returns."
#report-kinds : "the kinds of report (copied from 1.0's PULSE, pulse/share.js, on 13DEC2026; 2.0's own since): key, label, hint and fields; a field: id, label, how it's asked (text, lines, choice, segments, percent, date), whether it's needed, its options (each [value, said]), its first value (+7: a week from today) and an example (ph)"
asked : [id label how | [id : id, label : label, how : how, need : false, options : [], first : "", ph : ""]]
plain-options : [xs | xs each [x | [x, x]]]
disciplines : plain-options ["Architectural", "Structural", "Civil", "Mechanical", "Electrical", "Plumbing", "Fire protection", "Envelope", "Landscape", "Other"]
trades-asked : plain-options ["General", "Concrete", "Steel", "Framing", "Drywall", "Painting", "Flooring", "Millwork", "Glazing", "Roofing", "Mechanical", "Electrical", "Plumbing", "Sprinkler", "Site works", "Other"]
severities : [["1", "1 Minor"], ["2", "2 Low"], ["3", "3 Moderate"], ["4", "4 High"], ["5", "5 Critical"]]
yes-no : [["no", "No"], ["yes", "Yes"]]
report-kinds :
  [key : "rfi", label : "RFI", hint : "A question for the design team", fields : [asked ["question", "Question", "lines"] .. [need := true, ph := "What needs answering"], asked ["discipline", "Discipline", "choice"] .. [options := disciplines, first := "Architectural"], asked ["location", "Location", "text"] .. [ph := "Level 3, gridline C/4"], asked ["neededBy", "Answer needed by", "date"] .. [first := "+7"]]]
  [key : "hazard", label : "Hazard", hint : "Something that could hurt someone", fields : [asked ["what", "What is the hazard", "lines"] .. [need := true, ph := "Open edge at stair 2, no guardrail"], asked ["severity", "Severity", "segments"] .. [options := severities, first := "3"], asked ["madeSafe", "Made safe?", "segments"] .. [options := yes-no, first := "no"], asked ["whoTold", "Who was told", "text"] .. [ph := "Site super, safety rep"], asked ["location", "Location", "text"]]]
  [key : "as-found", label : "As found", hint : "Conditions before work starts", fields : [asked ["description", "What was found", "lines"] .. [need := true], asked ["location", "Location", "text"]]]
  [key : "as-left", label : "As left", hint : "Conditions when the work is done", fields : [asked ["description", "What was left", "lines"] .. [need := true], asked ["location", "Location", "text"]]]
  [key : "deficiency", label : "Deficiency", hint : "Punch list item to fix", fields : [asked ["trade", "Trade", "choice"] .. [options := trades-asked, first := "General"], asked ["location", "Location", "text"] .. [need := true, ph := "Suite 204, kitchen"], asked ["description", "What needs fixing", "lines"] .. [need := true]]]
  [key : "progress", label : "Progress", hint : "How far along an activity is", fields : [asked ["activity", "Activity", "text"] .. [need := true, ph := "Level 4 slab formwork"], asked ["percent", "Percent complete", "percent"] .. [first := "50"], asked ["location", "Location", "text"]]]
  [key : "delivery", label : "Delivery", hint : "Material arriving on site", fields : [asked ["supplier", "Supplier", "text"] .. [need := true], asked ["po", "PO number", "text"] .. [ph := "PO-"], asked ["condition", "Condition", "segments"] .. [options := [["good", "Good"], ["damaged", "Damaged"], ["short", "Short"], ["wrong", "Wrong item"]], first := "good"], asked ["items", "What arrived", "text"] .. [ph := "24 sheets 5/8\" Type X"]]]
  [key : "near-miss", label : "Near miss", hint : "It nearly went wrong", fields : [asked ["whatHappened", "What happened", "lines"] .. [need := true], asked ["couldHave", "What could have happened", "choice"] .. [options := plain-options ["Minor injury", "Lost-time injury", "Serious injury", "Fatality", "Property damage", "Environmental release"], first := "Minor injury"], asked ["location", "Location", "text"]]]
  [key : "site-instruction", label : "Site instruction", hint : "A direction given on site", fields : [asked ["instruction", "Instruction", "lines"] .. [need := true], asked ["issuedTo", "Issued to", "text"] .. [ph := "Trade contractor or person"], asked ["costImpact", "Cost or time impact?", "segments"] .. [options := [["none", "None"], ["possible", "Possible"], ["yes", "Yes"]], first := "none"]]]
  [key : "inspection", label : "Inspection", hint : "Checked against a standard", fields : [asked ["item", "What was inspected", "text"] .. [need := true, ph := "Rebar before pour, footing F3"], asked ["result", "Result", "segments"] .. [options := [["pass", "Pass"], ["conditional", "Conditional"], ["fail", "Fail"]], first := "pass"], asked ["inspector", "Inspector", "text"]]]
report-kind : [k | ks : (report-kinds keep [x | x key = k]), if (ks count = 0) [none, ks 1]]
blank-took : [kind : "", id : "", photo : "", name : "", values : [], notes : "", level : "", fix : [], say : "", known : [ids : [], people : [], today : ""]]
blank-report-values : [kd | kd fields fold [[], [v f | v with [f id, ""]]]]
needed-fields : [t kd | if (t photo != "") [[], kd fields keep [f | f need and ((text-of (t values get (f id))) words count = 0)]]]
#a-kind-picked : "a kind picked: its id as 1.0 makes it (the kind, the day and the time: hazard-20270419-1432; -2, -3 for a second that minute), its fields' first values, and what the details' boxes complete from (the open records in view and the people)"
chose-kind : [s k |
  kd : report-kind k
  hm : time-of (s today at-now)
  id0 : "{k}-{s today split "-" join ""}-{hm split ":" join ""}"
  had : ((s field-rows each [r | r id]) .. (s outbox each [r | r id]) unique keep [i | i = id0 or (i starts-with "{id0}-")])
  vs : (kd fields fold [[], [v f | v with [f id, if (f first = "+7") [(s today day-number + 7) date, f first]]]])
  if (s took kind = k) [s .. [capturing := "photo"], s .. [capturing := "photo", took := blank-took .. [kind := k, id := (if (had count = 0) [id0, "{id0}-{had count + 1}"]), values := vs, known := s field-known]]]
]
known-for : [s | rs : (["rfis", "punch", "issues", "actions"] each [k | in-view [k records, s view]] fold [[], [a x | a .. x]]), [ids : (rs each [r | [r id, first-line r, text-of (r get "status")]]), people : (s people each [p | text-of (p get "name")] keep [n | n != ""]), today : s today]]
#where : "the fix as the host gives it (latitude, longitude, accuracy, altitude, course, compass, time, zone, text; or error), as a line, and the heading said as 1.0 says it"
fix-text : [x | if (x get "text" != none) [x text, if (x get "error" != none) [x error, "Finding the GPS position"]]]
cardinal : [h | ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] ((h / 45 + 0.5) floor mod 8 + 1)]
heading-said : [c | if (c = none or (c = "")) ["No compass heading", "Facing {(c + 0.5) floor}° {cardinal c}"]]
compass-said : [x | c : (x get "compass"), a : (x get "compass-accuracy"), if (c = none) ["No compass reading. Phones give one; most computers do not.", "Compass heading {(c + 0.5) floor}° {cardinal c}{if (a = none) ["", " (±{a}°)"]}. Point the phone where the camera faces."]]
fixed : [s e | if (e get "for" = "clock") [clock-fixed [s, e], s .. [took := s took .. [fix := e]]]]
#the-record : "the report as a field-reports record, as 1.0's PULSE keeps it (share.js record): id, type, title (its main field: the first written at length, else the first needed; progress with its percent), project, at, level, location, fields (severity and percent as numbers), notes, by (the person and their company), the fix (raw: latitude, longitude, accuracy, altitude, the GPS's course, its time), the photo (its file's name) and the compass heading; a fact there isn't is left out (Sprout keeps no null)"
said-value : [f v | o : (f options keep [x | x 1 = v]), if (o count > 0) [o 1 2, if (f how = "percent") ["{v}%", if (f how = "date") [v ddmmmyyyy, v]]]]
by-line : [s | p : (s people keep [x | text-of (x get "name") = (s who) and (s who != "")]), o : (if (p count = 0) [[], "orgs" records keep [x | x id = (text-of (p 1 get "org"))]]), if (o count = 0) [s who, "{s who}, {o 1 name}"]]
record-of : [s t kd |
  vs : t values
  val : [f | v : text-of (vs get (f id)), if ((f id = "severity" or (f how = "percent")) and (v number != none)) [v number, v]]
  fs : (kd fields fold [[], [c f | c with [f id, val f]]])
  main : (kd fields keep [f | f how = "lines"]) .. (kd fields keep [f | f need])
  said : (if (main count = 0) ["", text-of (vs get (main 1 id)) words join " "])
  ttl : (if (said = "") [if (t photo = "") ["{kd label} observation", "{kd label} photo"], said .. (if (t kind = "progress" and (text-of (vs get "percent") != "")) [", {text-of (vs get "percent")}%", ""])])
  x : t fix
  zone : text-of (x get "zone")
  some : [c k | v : (c get k), if (v = none) [[], [] with [k, v]]]
  where : (if (x get "latitude" = none) [[], [fix : [latitude : x latitude, longitude : x longitude] .. (some [x, "accuracy"]) .. (some [x, "altitude"]) .. (if (x get "course" = none) [[], [heading : x course]]) .. (some [x, "time"])]])
  [id : t id, type : t kind, title : ttl, project : s capture-project, at : "{s today}T{time-of (s today at-now)}:00{zone}", level : t level, location : text-of (vs get "location"), fields : fs, notes : t notes, by : by-line s] .. where .. (if (t photo = "") [[], [photo : [name : t name]]]) .. (some [x, "compass"]) .. [about : []] .. (if (s round-source = "") [[], [from : s round-source, links : s round-source]])
]
#filing : "Send: a needed field left empty says so; else the report posts in the thread it was made in (the record kept with it), or, with no signal, waits in the outbox on this phone"
file : [s |
  t : s took
  kd : report-kind (t kind)
  missing : needed-fields [t, kd]
  if (missing count > 0)
    s .. [took := t .. [say := (if (t kind = "as-found") ["Add an observation or a photo.", "Complete this field: {missing 1 label}."])], capturing := "details", details-more := true]
    (
      rec : record-of [s, t, kd]
      m : [text : "{kd label} {t id}: {rec title}", kind : "field-report", project : rec project, thread : s capture-thread, who : s who, at : (s today at-now), photo : t photo, place : text-of (t fix get "text"), capture : rec]
      s1 : s .. [capturing := "", took := blank-took, find := "", focus-report := ""]
      if (s online) [sent [s1, m, rec], (o : [id : t id, who : s who, state : "waiting", message : m, record : rec], "pulse-outbox" save o, s1 .. [outbox := s outbox .. [o]])]
    )
]
sent : [s m rec | s2 : post [s, m], "field-reports" save rec, s3 : s2 .. [field-rows := ((s2 field-rows keep [r | r id != (rec id)]) .. [rec])], ready : (if (s3 legacy) [(chat : s3 .. [records := named-records s3], chat .. [results := results-for chat]), s3]), s4 : mark-seen [ready, m thread], s4 .. [fresh := (s4 fresh with [m thread, in-thread [s4, m thread] count])]]
#the-outbox : "the phone's signal, as the host hears it: back again, each report waiting posts (in its own thread) and is kept, and leaves the outbox"
signalled : [s on | s1 : s .. [online := on], if (on = false or (s outbox count = 0)) [s1, s1 outbox fold [s1 .. [outbox := []], [st o | "pulse-outbox" save (o .. [state := "sent"]), sent [st, o message, o record]]]]]

#time : "time, as 1.0's PULSE keeps it: tap the work you're on to start the clock (where you are goes with it, the host's fix), the next to switch, Stop to finish; or add hours straight away. Each piece is a CORE time record (the Time app's: who, the work, the day, hours to the quarter); the clock running is the person's own record, so it's there after a reload"
general-work : [["general-supervision", "Supervision"], ["general-safety", "Safety: talks, inspections, orientation"], ["general-meetings", "Meetings and coordination"], ["general-travel", "Travel between sites"], ["general-training", "Training"]]
wbs-top : [ws id | r : (ws keep [x | x id = id]), p : (if (r count = 0) ["", text-of (r 1 get "parent")]), if (p = "") [id, wbs-top [ws, p]]]
wbs-name : [ws id | r : (ws keep [x | x id = id]), if (r count = 0) [id, text-of (r 1 get "name")]]
#scopes : "the work a person books to: the installation work packages (or a construction package that has none), under the project in view, grouped by their project, and the general codes every job has"
scopes-of : [s |
  ws : "wbs" records
  iwp : (ws keep [w | w get "type" = "IWP"])
  cwp : (ws keep [w | w get "type" = "CWP" and (iwp keep [i | i get "parent" = (w id)] count = 0)])
  v : (s view project)
  tops : ((iwp .. cwp) each [w | [w, wbs-top [ws, w id]]])
  mine : (tops keep [p | v = "ALL" or (p 2 = v)])
  (mine each [p | [id : (p 1 id), name : text-of (p 1 get "name"), group : wbs-name [ws, p 2]]]) .. (general-work each [g | [id : g 1, name : g 2, group : "General"]])
]
clock-of : [who | cs : ("pulse-clock" records keep [x | x id = "clock-{who as-id}" and (x running = true)]), if (cs count = 0) [[], cs 1]]
ticking : [s | s clock get "running" = true]
minutes : [hm | p : (hm split ":"), (p 1 digits) * 60 + (p 2 digits)]
time-opened : [s | s .. [pane := "time", capturing := "", scopes := scopes-of s, clock := clock-of (s who), hours := ("time" records keep [r | r get "person" = (s who) and (r get "date" = (s today))])]]
book : [s w d h n | r : [id : ("time" next-id ("time" records each [x | x id])), project : project-for (s view), person : s who, scope : w, date : d, hours : h, note : n, status : "Draft"], "time" save r, s .. [hours := s hours .. [r]]]
booked : [s | c : s clock, mins : (minutes (time-of (s today at-now)) - (minutes (c at))), book [s, c scope, c day, (mins / 15 + 0.5) floor / 4 max 0.25, "From PULSE{if (text-of (c get "place") = "") ["", ", clocked in at {c place}"]}"]]
clock-in : [s w | if (ticking s and (s clock scope = w)) [s, (s1 : (if (ticking s) [booked s, s]), c : [id : "clock-{s who as-id}", who : s who, scope : w, day : s today, at : time-of (s today at-now), place : "", running : true], "pulse-clock" save c, s1 .. [clock := c])]]
clock-fixed : [s e | if (ticking s = false) [s, (c : (s clock with ["place", text-of (e get "text")]), "pulse-clock" save c, s .. [clock := c])]]
clock-out : [s | if (ticking s = false) [s, (s1 : booked s, c : s clock .. [running := false], "pulse-clock" save c, s1 .. [clock := []])]]
dropped : [s | if (ticking s = false) [s, (c : s clock .. [running := false], "pulse-clock" save c, s .. [clock := []])]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "apps", listed-apps state
    "project", (s : state .. [view := state view .. [project := event is], chan := "", focus-report := "", round-source := "", find := "", field-limit := 12], ready : s .. [field-known := known-for s], if (ready legacy) [open-thread [ready, channel ready], ready .. [thread := channel ready]])
    "draft", typing [enter-channels state, event text]
    "complete", typing [state .. [panel := ""], event text]
    "photo", state .. [photo := event text, panel := ""]
    "place", state .. [place := event text, panel := ""]
    "unphoto", state .. [photo := "", place := ""]
    "send", send state
    "thread", open-thread [state, event id]
    "show", if (event id = "pulse-threads") [enter-channels state, (s : open-thread [state, event id], round : ("actions" records find [a | a id = (event id) and ((a id starts-with "action-rounds-") or (a title starts-with "ROUNDS · ")) and (a project = (project-for (s view)))]), s .. [focus-report := event id, round-source := (if (round = none) ["", round id])])]
    "threads", state .. [list := (state list = false), panel := ""]
    "plus", state .. [panel := (if (state panel = "plus" or (state panel = "apps")) ["", "plus"])]
    "more", state .. [panel := (if (state panel = "menu") ["", "menu"])]
    "panel", state .. [panel := event is]
    "name", gave-name [state, event text]
    "anon", send (state .. [anon := true, asking := false])
    "react", react [state, event id, if (event get "say" = none) ["Read", event say]]
    "find", state .. [find := event text, field-limit := 12]
    "field-more", state .. [field-limit := (state field-limit + 12)]
    "feed", state .. [feed := event is]
    "take-back", take-back [state, event id]
    "up", recall [state, event back]
    "tab", tabbed [state, event text]
    "apply", settle [state, event id, true]
    "turn-down", settle [state, event id, false]
    "csv", state .. [csv := (if (state csv = event id) ["", event id])]
    "pin", post [state, [text : "Pinned.", kind : "pin", report : (state messages find [m | m id = (event id)]) report]]
    "unfollow", send (state .. [draft := "? {event say}"])
    "capture", quick-start [state, event]
    "quick-kind", quick-kind [state, event is]
    "details-more", state .. [details-more := (state details-more = false)]
    "remove-shot", state .. [took := state took .. [photo := "", name := ""]]
    "close-capture", if (capture-dirty (state took)) [state .. [discard := true], state .. [capturing := "", took := blank-took]]
    "report-open", state .. [focus-report := event id]
    "report-close", state .. [focus-report := ""]
    "keep-capture", state .. [discard := false]
    "discard-capture", state .. [capturing := "", took := blank-took, discard := false]
    "kind", chose-kind [state, event is]
    "fix", if (event get "for" = "clock" or (event get "for" = (state took id) and (state capturing != ""))) [fixed [state, event], state]
    "shot", if (state capturing = "") [state, state .. [took := state took .. [photo := event text, name := text-of (event get "name"), say := ""]]]
    "step", state .. [capturing := event is, took := state took .. [say := ""]]
    "value", state .. [took := state took .. [values := (state took values with [event part, "{said event}"])]]
    "took-notes", state .. [took := state took .. [notes := event text]]
    "took-level", state .. [took := state took .. [level := event text]]
    "file", if (state capturing = "" or (state took kind = "")) [state, file state]
    "signal", signalled [state, event get "online" = true]
    "time", if (state pane = "time") [state .. [pane := ""], time-opened (state .. [panel := ""])]
    "clock-in", clock-in [state, event is]
    "stop", clock-out state
    "drop", dropped state
    "add-hours", book [state, event id, state today, event is, "Added as hours"]
    "time-find", state .. [tfind := event text]
    any, state

#live-card : "a record named in a message, as it is now (round 13's record line): tapping its id opens its thread"
card : [s id | r : (s records keep [x | x id = id]), if (r count = 0) [nothing, (x : r 1, box [record-line [x, [on : "thread", id : x id]], row [if (text-of (x get "due") = "") [nothing, due-chip [x due, is-late [x, s today]]], late-chip (if (text-of (x get "due") = "") [false, is-late [x, s today]])]] .. [class := "box record"])]]
#report-card : "a report (an earlier step only as its line; the latest, and a pinned one, in full): its plain line, which names matched, each column a chip that takes it off, Less, More and Back, the table (one card a row on a phone), why a column isn't shown, and Pin and CSV"
report-card :
  s m |
  tb : result-of [s, m id]
  steps : (in-thread [s, m thread] keep [x | x report != "" and (x kind != "pin")])
  if (tb = none or (m kind != "pin" and (steps last id != (m id))))
    if (tb = none) [nothing, para (tb line) .. [class : "quiet"]]
    box
      label (tb line)
      if (tb matched count = 0) [nothing, para "Matched {tb matched join ", "}." .. [class : "quiet"]]
      row ((m report columns each [c | button ["{label-of c} ×", [on : "unfollow", say : "remove {c}"]]]) .. [button ["Less", [on : "unfollow", say : "less detail"]], button ["More", [on : "unfollow", say : "more detail"]], button ["Back", [on : "unfollow", say : "back"]]]) .. [class : "chips"]
      if (tb hidden count = 0) [nothing, para "{tb hidden join ", "} isn't shown: it's personal, and a {s role small}'s role may not see it." .. [class : "quiet"]]
      output [t : "table", cols : tb cols, rows : tb rows, more : 0] .. [class : "report"]
      row [button ["Pin", [on : "pin", id : m id]], button ["CSV", [on : "csv", id : m id]] .. [active : (s csv = (m id))]] .. [class : "chips"]
      if (s csv = (m id)) [code-view [text : csv-of tb, line : 1] .. [class : "bare"], nothing]
#a-proposal : "a change the assistant proposes, as the command a person would type, read from its proposals record (the message keeps its id): while it waits, Apply runs it as the person and Turn down sets it aside; once settled, here or in Changes waiting, which"
proposal : [s message | found : (s proposals find [one | one id = (message apply)]), stage : (if (found = none) ["", found state]), box [label "Proposed: a person applies it" .. [class : "quiet"], code-view [text : (if (found = none) [message apply, found command]), line : 1] .. [class : "bare"], stage match ["waiting", row [button ["Apply", [on : "apply", id : message id]] .. [class : "primary"], button ["Turn down", [on : "turn-down", id : message id]]], "applied", chip "Applied", "dropped", chip "Turned down", any, nothing]] .. [class := "box proposal"]]
#how-a-message-shows : "who as shown (how the assistant answered goes beside the time), the time (24-hour) and the day, the records a message names (chips in its text that open their threads) and the people it @mentions"
shown-name : [w | if (w = "") ["Someone", w split " (" 1]]
how : [w | ps : (w split " ("), if (ps count < 2) ["", " · " .. (ps 2 split ")" 1)]]
time-of : [at | ws : at words, if (ws count < 2) ["", ws 2]]
day-of : [at | ws : at words, if (ws count = 0) ["", ws 1]]
links-of : [m | (ids-in (m text) .. (m cites)) unique each [i | [i, [on : "thread", id : i]]]]
mentions-in : [s t | s people each [p | "@{p name}"] keep [x | t split x count > 1]]
#one-message : "a message in its turn: what was said (a command as code, the rest as prose with its records as chips), its photo and place, the records in shown as live cards, the cited ones not in its words as chips, its report, a proposal's card, and its reactions (Read, on another's talk)"
message-box :
  s m more shown |
  body : (if (m kind = "command") [code-view [text : m text, line : 1] .. [class : "bare"], if (m kind = "field-report") [capture-card [s, m], prose [m text, links-of m, mentions-in [s, m text]]]])
  cards : (shown each [i | card [s, i]])
  cited : (m cites keep [i | ids-in (m text) keep [j | j = i] count = 0])
  rs : reactions [s, m id]
  undone : (s messages keep [x | x kind = "undone" and (x reply-to = (m id))] count > 0)
  back : (if (m get "undo" = true and (undone = false)) [row [button ["Undo", [on : "take-back", id : m id]] .. [hint : "Take back what this command changed"]] .. [class : "chips"], nothing])
  acks : (if (rs count = 0 and (m kind != "field-report") and (m kind != "talk" or (m who = (s who)))) [nothing, row (reaction-words keep [w | rs count = 0 or (rs keep [x | x text = w] count > 0)] each [w | xs : (rs keep [x | x text = w]), button [if (xs count = 0) [w, "{w} {xs count}"], [on : "react", id : m id, say : w]] .. [class : (if (xs count = 0) ["reaction none", "reaction"]), active : (xs keep [x | x who = (s who)] count > 0), hint : (xs each [x | shown-name (x who)] unique join ", ")]]) .. [class : "reactions"]])
  message [shown-name (m who), time-of (m at) .. (how (m who)), [body] .. (if (m photo = "" or (m kind = "field-report")) [[], [image [m photo, "Photo with {m id}"]]]) .. (if (m place = "" or (m kind = "field-report")) [[], [chip "at {m place}"]]) .. cards .. (if (cited count = 0 or (cards count > 0)) [[], [row (cited each [i | button [i, [on : "thread", id : i]] .. [class : "cite"]]) .. [class : "chips"]]]) .. (if (m report = "") [[], [report-card [s, m]]]) .. (if (m apply = "") [[], [proposal [s, m]]]) .. [back, acks], more]
#a-thread-as-talk : "a thread's messages in turns: a line for each new day, New before the first the reader hadn't seen (when they had seen some), a person's messages one after another the same day as one turn, and a record's live card once, with the last talk, app's reply or proposal naming it"
carded : [m t | if (m kind = "talk" or (m kind = "reply") or (m kind = "undone") or (m kind = "proposal")) [(ids-in (m text) .. (m cites)) unique keep [i | i != t], []]]
fresh-of : [s t | f : (s fresh get t), if (f = none) [in-thread [s, t] count, f]]
talk :
  s t |
  ms : visible-talk [s, t]
  from : (if (s find = "" and (s feed = "all")) [fresh-of [s, t], 0])
  ms count times [k |
    m : ms k
    p : (if (k = 1) [none, ms (k - 1)])
    day : day-of (m at)
    newday : (p = none or (day-of (p at) != day))
    unseen : (k = (from + 1) and (from > 0))
    (if (newday) [[day-divider day], []]) .. (if (unseen) [[label "New" .. [class : "divider new", anchor : "new-{t}"]], []]) .. [message-box [s, m, p != none and (newday = false) and (unseen = false) and (p who = (m who)), carded [m, t] keep [i | (ms drop k) keep [x | carded [x, t] keep [j | j = i] count > 0] count = 0]]]
  ] fold [[], [a x | a .. x]]
#search : "search text and source, including field-report location, notes and level"
found-in : [m q | ws : (q small words), r : (m get "capture"), said : "{m text} {m who} {text-of (m get "place")} {if (r = none) ["", "{text-of (r get "location")} {text-of (r get "level")} {text-of (r get "notes")}"]}" small, ws keep [w | said includes w] count = (ws count)]
visible-talk : [s t | in-thread [s, t] keep [m | m kind != "pin" and (s feed != "reports" or (m kind = "field-report")) and (s find = "" or (found-in [m, s find]))]]
#mentions : "how many of a thread's messages the reader hasn't seen name them (@ and their name)"
mentions : [s t | if (s who = "") [0, in-thread [s, t] drop (seen-of [s, t]) keep [m | m text split "@{s who}" count > 1] count]]
#options : "what could come next while typing, each [what it shows, what it makes the line]: the apps after /; an app's commands after /rfi (those for no one record first, then a record's own); the ids that start with a word being typed; questions after ?; people after @"
options :
  s |
  d : s draft
  ws : d words
  c : (if (d = "") ["", d split "" 1])
  tip : (if (ws count = 0) ["", ws last])
  e : (s menu typed)
  c match
    "", []
    "/", if (s menu ids count > 0) [s menu ids each [i | ["{i 1}  {i 2}", "{drop-last-word d} {i 1} "]], if (s menu app = "" or (ws count < 2 and ((d split "" last) != " "))) [s apps keep [x | "/{x name}" starts-with (ws 1 small)] each [x | ["/{x name}", "/{x name} "]], ((s menu commands keep [x | x id = ""]) .. (s menu commands keep [x | x id != ""])) keep [x | said-as x starts-with e or (typed-as x starts-with e)] take 8 each [x | [said-as x, typed-as x]]]]
    "?", ["how many RFIs are late", "show me all resources named Steve", "what's open on the punch list"] each [q | ["? {q}", "? {q}"]]
    any, if (tip starts-with "@") [s people keep [p | "@{p name small}" starts-with (tip small)] take 6 each [p | ["@{p name}", "{drop-last-word d} @{p name} "]], []]
#hints : "a small menu over the box while typing (the options), the first what Tab takes"
hints : [s | os : options s, if (os count = 0) [nothing, column (os count times [k | button [os k 1, [on : "complete", text : (os k 2)]] .. [hint : (if (k = 1) ["Tab", ""])]]) .. [class : "menu"]]]
drop-last-word : [d | ws : d words, ws take (ws count - 1) join " "]
#the-name-box : "the person's name asked in a small box, in line (never a pop-up): its event says me, so the host keeps the name where CORE keeps it"
name-box : [why go | column [label why, row ([text-box [text : "", on : [on : "name", me : true], hint : "Your name"], button [go, [on : "named"]] .. [class : "primary"]] .. (if (go = "Save") [[], [button ["Not now", [on : "anon"]]]])) .. [class : "name-row"]] .. [class : "name-box"]]
#empty-channel : "two secondary actions in an empty channel; the field report stays in the header even once messages arrive"
starters : [s | column [heading "Nothing posted yet", para "Start the channel with a message or a field report." .. [class : "quiet"], row [button ["Ask a question", [on : "complete", text : "? "]], button ["Run an app action", [on : "panel", is : "apps"]]]] .. [class : "starters pulse-empty"]]
#the-plus-sheet : "what + opens over the box: a photo or the place to go with a message, a report from site, an app to do something with, a question; and the apps to pick from (an app picked starts its command in the box, its actions offered over it)"
plus-sheet : [s | s panel match [
  "plus", column [ask ["Photo\nA picture to go with your message", "photo", [on : "photo"]], ask ["Place\nWhere you are, to go with your message", "place", [on : "place"]], button ["Report from site\nA hazard, progress, a delivery: a photo, a few details, where you are", [on : "capture"]] .. [class : "capture"], button ["Do something with an app\nRaise an RFI, add a punch item…", [on : "panel", is : "apps"]], button ["Ask about the project\nHow many RFIs are late?", [on : "complete", text : "? "]]] .. [class : "plus-sheet"],
  "apps", column ([row [label "Pick an app, then what to do with it", button ["Close", [on : "panel", is : ""]]] .. [class : "sheet-head"]] .. (if (s apps count = 0) [[para "Finding the apps…" .. [class : "quiet"]], [row (s apps each [x | button [text-of (x get "title"), [on : "complete", text : "/{x name} "]]]) .. [class : "chips"]]])) .. [class : "plus-sheet apps"],
  any, nothing]]
#the-box : "the box to write in (it grows) at the foot of the screen, + before it and Send after; over it the name asked once, what + opens, the menu while typing (a line starting with / or ? still works as it did) and what's attached"
composer :
  s |
  attached : (if (s photo = "" and (s place = "")) [nothing, row ((if (s photo = "") [[], [image [s photo, "The photo to send"]]]) .. (if (s place = "") [[], [chip "at {s place}"]]) .. [button ["Take off", [on : "unphoto"]]])])
  waiting : (s outbox count)
  kept : (if (waiting = 0) [nothing, para "Outbox: {waiting} {if (waiting = 1) ["report waits", "reports wait"]} on this phone. {if (s online) ["Sending now.", "No signal: each posts by itself when the signal returns."]}" .. [class : "outbox"]])
  who : (if (s asking) [name-box ["Your name goes on your messages. Asked once; then your message is sent.", "Save and send"], nothing])
  column [kept, who, plus-sheet s, hints s, attached, row [button ["+", [on : "plus"]] .. [class : "plus", active : (s panel = "plus" or (s panel = "apps")), hint : "A photo, the place, a report from site, an app"], text-area [text : s draft, on : [on : "draft"], hint : "Message", live : true, enter : [on : "send"], tab : [on : "tab"], up : [on : "up"]], button ["Send", [on : "send"]] .. [class : "send"]] .. [class : "write-row"]] .. [class : "composer"]
#a-conversation : "a thread as it reads: its top line, its record's live card, its pinned report, a jump to what's new, its messages in turns (the newest kept in view), and the box"
conversation :
  s t top write |
  ms : in-thread [s, t]
  visible : visible-talk [s, t]
  current : (t = (s thread) or (s thread = ""))
  limited : (s feed = "reports" or (s find != ""))
  from : fresh-of [s, t]
  pins : (ms keep [m | m kind = "pin"])
  column
    top .. [class : "top-line"]
    if (t = (here s)) [[tag : "signal", on : [on : "signal"]], nothing]
    if (current) [row [button ["All activity", [on : "feed", is : "all"]] .. [active : (s feed = "all")], button ["Field reports", [on : "feed", is : "reports"]] .. [active : (s feed = "reports")], if (s online) [nothing, label "Offline" .. [class : "pulse-offline"]]] .. [class : "pulse-filters"], nothing]
    card [s, t]
    if (pins count = 0) [nothing, column [label "Pinned", report-card [s, pins last]]]
    if (current and (limited = false) and (from > 0) and (from < (ms count))) [pill ["↑ {ms count - from} new", "new-{t}"], nothing]
    if (s panel = "find" and current) [row [text-box [text : s find, on : [on : "find"], hint : "Search messages, names or locations", kind : "search", live : true], button ["Done", [on : "panel", is : ""]]] .. [class : "find-row"], nothing]
    if (s find != "" and current) [row [label "{visible count} found for {s find}" .. [class : "quiet"], button ["Clear search", [on : "find", text : ""]]], nothing]
    column (talk [s, t]) .. [class : "talk", follow : t]
    if (current and (visible count = 0)) [if (limited) [para "No matching activity." .. [class : "pulse-empty quiet"], if (is-channel [s, t]) [starters s, para "No messages yet." .. [class : "quiet"]]], nothing]
    write
#side-list : "the threads: today and the project in view, then its channel and every record's thread with talk, the newest first, each with how many are new"
side-list :
  s all |
  k : (channels s count)
  item : [x | n : unread [s, x], m : mentions [s, x], row [button [if (is-channel [s, x]) ["# {thread-title [s, x]}", thread-title [s, x]], [on : "thread", id : x]] .. [active : (x = (s thread))], if (m = 0) [nothing, chip "@{m}" .. [class : "unread mention", hint : "Mentions you"]], if (n = 0) [nothing, chip "{n}" .. [class : "unread"]]] .. [class : (if (n = 0) ["thread", "thread new"])]]
  column ([row [heading "PULSE", today-label (s today), button ["Close", [on : "threads"]] .. [class : "phone"]], project-pick (s view), label "Channels" .. [class : "section"]] .. (all take k each item) .. (if (all count > k) [[label "Threads" .. [class : "section"]], []]) .. (all drop k each item))

#a-field-report : "a report from the field as its card: its kind (in 1.0's colour), id and title, the photo, what was said for each field, where (a small map pin and how sure) and which way the camera faced; under it Read, On it and Done, a Reply that opens the report's own thread, and what its app makes of it (an RFI raised, a punch item added) put in the box for the person to send"
capture-card : [s m |
  r : m capture
  kd : report-kind (r type)
  x : (r get "fix")
  fs : (if (kd = none) [[], kd fields keep [f | v : text-of (r fields get (f id)), v != "" and (v words join " " != (r title))] each [f | row [label (f label) .. [class : "quiet"], label (said-value [f, text-of (r fields get (f id))])] .. [class : "said-field"]]])
  location : text-of (r get "location")
  source : "{r id} · {shown-name (m who)} · {r at split "T" 1 ddmmmyyyy} {time-of (m at)}"
  where : (if (x = none) [para "No GPS attached" .. [class : "quiet"], row [[tag : "pin", latitude : x latitude, longitude : x longitude, accuracy : text-of (x get "accuracy"), heading : text-of (r get "compass")], column [label (m place) .. [class : "quiet"], label (heading-said (r get "compass")) .. [class : "quiet"]]] .. [class : "where"]])
  q : text-of (r fields get "question")
  acts : [button ["Reply", [on : "thread", id : r id]] .. [hint : "Talk about it in its own thread"]] .. (r type match ["rfi", [button ["Raise the RFI", [on : "draft", text : "/rfi raise \"{r title}\" \"{q}\" {text-of (r fields get "neededBy")}"]] .. [hint : "Put the RFI app's command in the box, to check and send"]], "deficiency", [button ["Add to the punch list", [on : "draft", text : "/punch add item \"{r title}\" "]] .. [hint : "Put the punch list's command in the box, to finish and send"]], any, []])
  box ([row [chip (if (kd = none) [r type, kd label]) .. [class : "kind kind-{r type}"], if (location = "") [nothing, label location .. [class : "pulse-location"]]] .. [class : "pulse-report-meta"], para (r title) .. [class : "pulse-report-title"], label source .. [class : "quiet pulse-source"]] .. (if (m photo = "") [[], [image [m photo, "Photo with {r id}"]]]) .. fs .. [where, row acts .. [class : "chips"]]) .. [class := "box capture"]
]
asked-view : [t f |
  v : text-of (t values get (f id))
  o : [on : "value", part : f id]
  ph : (if (f ph = "") [f label, f ph])
  w : (f how match ["lines", [tag : "write", text : v, on : o, hint : ph, lines : 3, known : t known], "choice", [tag : "pick", options : f options, chosen : v, on : o, hint : f label], "segments", row (f options each [x | button [x 2, o .. [is : x 1]] .. [active : (v = (x 1))]]) .. [class : "segments"], "percent", row [[tag : "slider", min : 0, max : 100, value : (if (v number = none) [0, v number]), on : o, hint : f label], label "{v}%"], "date", text-box [text : v, on : o, hint : f label, kind : "date"], any, [tag : "write", text : v, on : o, hint : ph, lines : 1, known : t known]])
  column [label "{f label}{if (f need) ["", " (optional)"]}", w] .. [class : "field"]
]
#the-time-pane : "the work to book to, found by a few letters; the clock running, with where it started; today's time"
time-pane : [s |
  on-it : ticking s
  name-of : [i | x : (s scopes keep [w | w id = i]), if (x count = 0) [i, x 1 name]]
  shown : (s scopes keep [w | s tfind = "" or ("{w name} {w group} {w id}" small includes (s tfind small))])
  total : (s hours fold [0, [a r | a + (r hours)]])
  head : [row [button ["‹ Talk", [on : "time"]] .. [hint : "Back to the talk"], heading "Time", today-label (s today)] .. [class : "top-line"], if (s who = "") [name-box ["Your name: time is kept under it.", "Save"], para "{s who} · {total} h today"]]
  clock : (if (on-it) [box [label "On the clock since {s clock at}{if (text-of (s clock get "place") = "") [" · no GPS fix yet", " · {s clock place}"]}" .. [class : "quiet"], heading (name-of (s clock scope)), thumbs [button ["Stop", [on : "stop"]] .. [class : "primary"], button ["Throw it away", [on : "drop"]]], para "Tap other work below to switch: this time is kept and the clock moves." .. [class : "quiet"]] .. [class := "box clock on"], box [heading "Tap what you're working on", para "The clock starts, and where you are goes with it." .. [class : "quiet"]]])
  find : text-box [text : s tfind, on : [on : "time-find"], hint : "Find the work", live : true]
  one : [w | row [ask ["{w name}\n{w id}", "fix", [on : "fix", for : "clock"]] .. [first : [on : "clock-in", is : w id], class : (if (on-it and (s clock scope = (w id))) ["scope on", "scope"])], row ([1, 2, 4] each [h | button ["+{h}", [on : "add-hours", id : w id, is : h]] .. [hint : "Add {h} hours to {w name}"]]) .. [class : "adds"]] .. [class : "scope-row"]]
  groups : (shown each [w | w group] unique each [g | column ([label g .. [class : "section"]] .. (shown keep [w | w group = g] each one))])
  today : box ([heading "Today"] .. (if (s hours count = 0) [[para "Nothing yet today." .. [class : "quiet"]], s hours each [r | para "{r hours} h {name-of (r scope)}{if (text-of (r get "note") = "") ["", " · {r note}"]}"]]))
  column (head .. [clock, find] .. groups .. [today]) .. [class : "time-pane"]
]

#summary : "the project's talk, for the project's home: its threads and how many messages are new to the reader"
summary : [s | all : threads s, [[all count, if (all count = 1) ["thread", "threads"]], [all fold [0, [n x | n + (unread [s, x])]], "new"]]]

#the-top-line : "the channel's name in full; at a desk the search box and Time beside it; on a phone those and the threads behind one Menu (with how many messages are new), where looking back in time (the host's) and the licence line are too"
header :
  s c waiting |
  more : menu [button [if (waiting = 0) ["Menu", "Menu · {waiting} new"], [on : "more"]] .. [hint : "Threads, search and time"], s panel = "menu", [button ["Close", [on : "more"]] .. [class : "close"], button ["Search activity", [on : "panel", is : "find"]], button [if (ticking s) ["Time · on the clock", "Time · clock in to your work"], [on : "time"]], [tag : "frame", on : [host : "time"]] .. [button ["Look back in time", [on : "open"]]], [tag : "home-hint"], para "© 2026 TaskIAP. Released under the MIT licence." .. [class : "quiet"]]]
  row [heading (if (c = (channel s)) [thread-title [s, c], "# {thread-title [s, c]}"]), text-box [text : s find, on : [on : "find"], hint : "Search", kind : "search", live : true] .. [class : "find desk"], button [if (ticking s) ["On the clock", "Time"], [on : "time"]] .. [class : "time-button desk", hint : "Clock in to the work you're on"], more .. [class := "pop-menu phone-only"], button [if (waiting = 0) ["Channels", "Channels · {waiting} new"], [on : "threads"]] .. [class : "pulse-channels phone-only"], button ["Field report", [on : "capture", id : c]] .. [class : "pulse-new primary"]]
legacy-draw :
  s |
  c : here s
  t : s thread
  open : (t != c and (t != ""))
  all : threads s
  waiting : (all fold [0, [n x | n + (unread [s, x])]])
  main : (if (s pane = "time") [time-pane s, conversation [s, c, header [s, c, waiting], if (open) [nothing, composer s]]])
  surface : sides [side-list [s, all], main, if (s capturing != "") [quick-form s, if (open) [conversation [s, t, row [button ["‹ Back", [on : "thread", id : c]] .. [hint : "Back to the channel"], heading (thread-title [s, t]), button ["Search", [on : "panel", is : "find"]], button ["Field report", [on : "capture", id : t]] .. [class : "pulse-new primary"]], composer s], nothing]], s list]
  surface .. [class := "pulse-ui {surface class}{if (s capturing = "") ["", " pulse-capture-open"]}"]


#camera-first : "The field log is PULSE's default. HAL can open the existing channel view with show=pulse-threads."
quick-start : [s e |
  if (s capturing != "") [s,
    (st : s .. [capture-thread := ((e get "id") else (channel s)), capture-project := project-for (s view), took := blank-took, pane := "", panel := "", discard := false, details-more := (e get "note" = true)],
     picked : chose-kind [st, "as-found"],
     picked .. [capturing := "details"])]
]
capture-dirty : [t | t photo != "" or (t kind != "" and (t kind != "as-found")) or (t level != "") or (t notes != "") or (text-of (t values get "description") words count > 0) or (text-of (t values get "location") words count > 0)]
carry-type-notes : [t before old-main note |
  carried : (before fields keep [f | f id != "location" and ((old-main count = 0) or (f id != (old-main 1 id))) and (text-of (t values get (f id)) != "")] each [f | "{before label} · {f label}: {said-value [f, text-of (t values get (f id))]}"])
  ([note] .. carried) keep [n | n != ""] join "\n"
]
quick-kind : [s k |
  if (s took kind = k) [s,
    (t : s took, made : chose-kind [s, k], d : made took,
     loc : text-of (t values get "location"), before : report-kind (t kind), after : report-kind k,
     old-main : (before fields keep [f | f how = "lines"]), new-main : (after fields keep [f | f how = "lines"]),
     main-text : (if (old-main count = 0) ["", text-of (t values get (old-main 1 id))]),
     empty : blank-report-values after,
     vs : (empty with ["location", loc]),
     vals : (if (main-text = "" or (new-main count = 0)) [vs, vs with [(new-main 1) id, main-text]]),
     note : (if (main-text = "" or (new-main count > 0)) [t notes, if (t notes = "") [main-text, "{t notes}\n{main-text}"]]),
     all-notes : (carry-type-notes [t, before, old-main, note]),
     made .. [capturing := "details", took := d .. [values := vals, photo := t photo, name := t name, notes := all-notes, level := t level, fix := t fix]])]
]
#field-history : "Join register rows to messages for photos without hiding older reports."
field-entries : [s |
  captured : (in-view [s messages, s view] keep [m | m kind = "field-report" and (m get "capture" != none)]),
  logged : in-view [s field-rows, s view],
  known : (logged group [r | r id]),
  by-report : (captured group [m | m capture id]),
  docs : (logged .. (by-report fields keep [id | (known has id) = false] each [id | ((by-report get id) 1) capture])),
  docs sort-by [r | text-of (r get "at")] reversed each [r |
    matches : (by-report get (r id)),
    original : (if (matches = none) [none, (photos : (matches keep [m | m photo != ""]), if (photos count > 0) [photos 1, matches 1])]),
    if (original = none)
      [capture : r, photo : "", who : text-of (r get "by"), text : text-of (r get "title"), at : text-of (r get "at"), place : "", id : r id, kind : "field-report"]
      original .. [capture := r]]
]
report-date : [r | d : text-of (r get "at"), if (d = "") ["Date not set", d split "T" 1 ddmmmyyyy]]
report-time : [r | d : (text-of (r get "at") split "T"), if (d count < 2) ["", d 2 split ":" take 2 join ":"]]
report-by : [r m | n : text-of (r get "by"), if (n = "") [shown-name (m who), n]]
report-title : [r | t : text-of (r get "title"), if (t = "") ["Site observation", t]]
report-kind-name : [r | k : report-kind (text-of (r get "type")), if (k = none) ["Observation", k label]]
report-place : [r | text-of (r get "location")]
found-field : [m q |
  r : m capture,
  ws : (q small words),
  haystack : "{m text} {r id} {report-kind-name r} {report-title r} {report-by [r, m]} {report-place r} {text-of (r get "level")} {text-of (r get "notes")} {m place}" small,
  ws keep [w | haystack includes w] count = (ws count)
]
report-tile : [m |
  r : m capture,
  place : report-place r,
  box [row [chip (report-kind-name r) .. [class : "kind kind-{text-of (r get "type")}"], label (report-date r) .. [class : "quiet"]] .. [class : "pulse-report-meta"],
    button [report-title r, [on : "report-open", id : r id]] .. [class : "pulse-report-open", hint : "Open {r id}: {report-title r}"],
    if (place = "") [nothing, label place .. [class : "pulse-location"]],
    label "{report-by [r, m]} {report-time r}" .. [class : "quiet pulse-source"]] .. [class := "box pulse-report-tile"]
]
report-comments : [s id | in-view [s messages, s view] keep [m | m thread = id and (m kind = "talk" or (m kind = "reply") or (m kind = "field-comment"))]]
report-details : [s m |
  r : m capture,
  raw-fix : (r get "fix"),
  x : (if (raw-fix = none or (raw-fix = "")) [[], raw-fix]),
  raw-fields : (r get "fields"),
  saved-fields : (if (raw-fields = none or (raw-fields = "")) [[], raw-fields]),
  kd : report-kind (text-of (r get "type")),
  extra : (if (kd = none) [[], kd fields keep [f | v : text-of (saved-fields get (f id)), f id != "location" and (v != "") and (v words join " " != (report-title r))] each [f | row [label (f label) .. [class : "quiet"], label (said-value [f, text-of (saved-fields get (f id))])] .. [class : "said-field"]]]),
  comments : report-comments [s, r id],
  photo : (if (m photo = "") [nothing, image [m photo, "Field photo for {r id}"]]),
  gps : (if (x get "latitude" = none or (x get "longitude" = none) or (x get "latitude" = "") or (x get "longitude" = "")) [nothing,
    row [[tag : "pin", latitude : x latitude, longitude : x longitude, accuracy : text-of (x get "accuracy"), heading : text-of (r get "compass")],
      column [label (if (m place = "") ["{x latitude}, {x longitude}", m place]) .. [class : "quiet"], label (heading-said (r get "compass")) .. [class : "quiet"]]] .. [class : "where"]]),
  note : text-of (r get "notes"),
  place : ([report-place r, text-of (r get "level")] keep [t | t != ""] join " · "),
  body : ([chip (report-kind-name r) .. [class : "kind kind-{text-of (r get "type")}"], heading (report-title r),
    label "{r id} · {report-by [r, m]} · {report-date r} {report-time r}" .. [class : "quiet pulse-source"],
    if (place = "") [nothing, label place .. [class : "pulse-location"]], photo, gps] .. extra .. [if (note = "") [nothing, para note]]),
  history : (if (comments count = 0) [para "No comments on this report yet." .. [class : "quiet"], column (comments each [c | column [label "{shown-name (c who)} · {c at}" .. [class : "quiet"], para (c text)] .. [class : "pulse-comment"]])]),

  column [
    row [button ["‹ Field log", [on : "report-close"]], ([tag : "link", go : "?hal=thread&show={r id}"] .. [label "Ask HAL about this report"]), link ["../lab/rounds.html?project={text-of (r get "project")}&show={r id}", [label "Plan walkdown"]]] .. [class : "top-line pulse-record-header"],
    box body .. [class := "box capture pulse-detail"],
    row [if (text-of (r get "from") starts-with "action-rounds-") [link ["../lab/rounds.html?project={text-of (r get "project")}&view=saved&show={text-of (r get "from")}", [label "Open planned check"]], nothing], link ["site-pulse.html?project={text-of (r get "project")}&report={r id}", [label "Map observation"]] .. [class : "v-button"], link ["pulse-path.html?project={text-of (r get "project")}&show={r id}", [label "Field timeline"]] .. [class : "v-button"]],
    box [heading "Report history", history]
  ] .. [class : "pulse-record"]
]
capture-actions : [id |
  row [ask ["Take photo", "camera", [on : "shot"]] .. [first : [on : "capture", id : id], class : "pulse-new primary"],
       ask ["Choose photo", "photo", [on : "shot"]] .. [first : [on : "capture", id : id], class : "pulse-gallery"],
       button ["Write a note", [on : "capture", id : id, note : true]] .. [class : "pulse-note"]] .. [class : "pulse-capture-actions"]
]
outbox-bar : [s |
n : (s outbox count),
  if (n = 0 and (s online)) [nothing, para (if (n = 0) ["Offline. Field reports queue here until the signal returns.", "{n} in the outbox. {if (s online) ["Sending now.", "They post automatically when the signal returns."]}"]) .. [class : "outbox pulse-outbox"]]
]
field-log : [s entries |
  shown : (if (s find words count = 0) [entries, entries keep [m | found-field [m, s find]]]),
  planned : (if (s round-source = "") [none, "actions" records find [a | a id = (s round-source)]]),
  column [row [heading "PULSE", today-label (s today), button [if (ticking s) ["On the clock", "Time"], [on : "time"]]] .. [class : "top-line pulse-log-head"],
    box [if (s round-source = "") [nothing, row [column [label "PLANNED CHECK" .. [class : "quiet"], para (if (planned = none) ["Walkdown", planned title])] .. [class : "pulse-check-name"], link ["pulse.html", [label "Clear"]]] .. [class : "pulse-check-context"]], capture-actions (channel s), para "Capture from a safe position. Urgent hazards: follow site procedures first." .. [class : "pulse-safety"]] .. [class := "box pulse-start"],
    outbox-bar s,
    row [heading "Field log", link ["../lab/rounds.html", [label "Plan walkdown"]] .. [class : "pulse-walkdown-link"], text-box [text : s find, on : [on : "find"], hint : "Search field reports", kind : "search", live : true]] .. [class : "pulse-log-search"],
    if (shown count = 0) [para (if (s find = "") ["No reports in this project yet.", "No field reports match your search."]) .. [class : "pulse-empty quiet"], column (shown take (s field-limit) each report-tile) .. [class : "pulse-list"]],
    if (shown count > (s field-limit)) [row [label "{s field-limit} of {shown count} matching reports" .. [class : "quiet"], button ["Show 12 more", [on : "field-more"]]] .. [class : "pulse-more"], nothing]
  ] .. [class : "pulse-log"]
]
quick-form : [s |
  t : s took,
  kd : report-kind (t kind),
  x : t fix,
  kind : column [label "Report type", row (["as-found", "as-left", "hazard", "deficiency", "progress", "delivery", "near-miss", "rfi", "site-instruction", "inspection"] each [code | k : report-kind code, button [k label, [on : "quick-kind", is : k key]] .. [class : "pulse-type kind-{k key}", active : (t kind = (k key)), hint : k hint]]) .. [class : "pulse-types"]] .. [class : "field pulse-kind"],
  location : (kd fields find [f | f id = "location"]),
  loc : (if (location = none) [asked ["location", "Location", "text"] .. [ph := "Area, gridline or landmark"], location]),
  where : column [label "{loc label}{if (loc need) ["", " (optional)"]}", text-box [text : text-of (t values get "location"), on : [on : "value", part : "location"], hint : (if (loc ph = "") [loc label, loc ph]), live : true]] .. [class : "field"],
  basic : (kd fields keep [f | f need and (f id != "location")]),
  wanted : (if (t kind = "as-found") [column [label (if (t photo = "") ["Observation", "Observation (optional)"]), text-area [text : text-of (t values get "description"), on : [on : "value", part : "description"], hint : "What did you find?", live : true]] .. [class : "field"], column (basic each [f | asked-view [t, if (t photo = "") [f, f .. [need := false]]]])]),
  photo : (if (t photo = "") [nothing, row [image [t photo, "Draft field photo"], button ["Remove photo", [on : "remove-shot"]] .. [class : "pulse-remove"]] .. [class : "pulse-draft-photo"]]),
  gps : (if (x count = 0) [nothing, para (fix-text x) .. [class : "quiet"]]),
  extras : (kd fields keep [f | f need = false and (f id != "location")]),
  optional : (if (s details-more) [column ((extras each [f | asked-view [t, if (f how = "choice") [f .. [how := "segments"], f]]]) .. [column [label "Level (optional)", text-box [text : t level, on : [on : "took-level"], hint : "Ground"]] .. [class : "field"], column [label "Notes (optional)", [tag : "write", text : t notes, on : [on : "took-notes"], hint : "Notes", lines : 3, known : t known]] .. [class : "field"]]), nothing]),
  prompt : box [heading "Discard this draft?", para "Your photo and notes won’t be kept.", row [button ["Keep editing", [on : "keep-capture"]] .. [class : "primary"], button ["Discard draft", [on : "discard-capture"]]]],
  body : column [photo, row [ask [if (t photo = "") ["Take photo", "Retake photo"], "camera", [on : "shot"]] .. [class : "pulse-camera"], ask ["Choose photo", "photo", [on : "shot"]] .. [class : "pulse-gallery"], ask [if (x get "latitude" = none) ["Attach GPS", "Update GPS"], "fix", [on : "fix", for : t id]] .. [class : "pulse-gps"]] .. [class : "pulse-capture-actions pulse-photo-tools"], gps,
     kind, if (t photo != "" and ((t kind = "hazard" and (text-of (t values get "madeSafe") = "")) or (t kind = "inspection" and (text-of (t values get "result") = "")))) [para "Photo only does not confirm safe conditions or a passed inspection." .. [class : "quiet"], nothing], button [if (s details-more) ["Hide details", "Add details (optional)"], [on : "details-more"]] .. [class : "pulse-extra"],
     if (s details-more) [column [wanted, where, optional, if (s who = "") [column [label "Your name (optional)", text-box [text : "", on : [on : "name", me : true], hint : "Your name"]] .. [class : "field"], nothing]] .. [class : "pulse-optional-details"], nothing],
     if (t say = "") [nothing, para (t say) .. [class : "fault"]],
     if (s online) [nothing, para "Offline. This report will post when the signal returns." .. [class : "quiet"]],
     thumbs [button [if (s online) ["Post field report", "Save to outbox"], [on : "file"]] .. [class : "primary"]]] .. [class : "pulse-form"],
  column [row [heading "Field report", button ["Cancel", [on : "close-capture"]]] .. [class : "top-line"],
    label "{thread-title [s, s capture-thread]} · {if (s online) ["Online", "Offline"]}" .. [class : "quiet pulse-destination"],
    if (s discard) [prompt, body]] .. [class : "capturing"]
]
draw : [s |
  if (s legacy) [legacy-draw s,
    (page : (if (s capturing != "") [nothing, if (s pane = "time") [time-pane s,
       (entries : field-entries s,
        focused : (if (s focus-report = "") [none, entries find [m | m capture id = (s focus-report)]]),
        if (focused = none) [field-log [s, entries], report-details [s, focused]])]]),
     surface : sides [nothing, column [[tag : "signal", on : [on : "signal"]], page], if (s capturing = "") [nothing, quick-form s], false],
     surface .. [class := "pulse-ui pulse-field {surface class}{if (s capturing = "") ["", " pulse-capture-open"]}"])]
]

#tests-run-the-pieces : "the words read from a message, the assistant's plain answers over CORE's RFIs, the owner's four messages building a report on CORE's people, a thread drawn in turns (days, New, one person's messages as one turn), and a proposal kept as a record, settled, and its card reading it"
tests :
  (s : start .. [apps := [[name : "rfi"], [name : "issues"], [name : "change-orders"]]], [app-of [s, "RFI"], app-of [s, "issue"], app-of [s, "pco"], app-of [s, "nope"]]) = ["rfi", "issues", "change-orders", ""]
  [lead ["/rfi raise", "/rfi rfi-004"], unique-last ["/a", "/b", "/a"], found-in [[text : "Crane lift at 10", who : "Ann Lee"], "crane ann"]] = ["/rfi r", ["/b", "/a"], true]
  (s : start .. [apps := [[name : "rfi"], [name : "risks"], [name : "issues"]], draft := "/r"], options s each [o | o 1]) = ["/rfi", "/risks"]
  (s : start .. [messages := [[id : "m1", who : "", kind : "command", text : "/x", thread : "t"], [id : "m2", who : "", kind : "question", text : "? y", thread : "t"]]], [(recall [s, 1]) draft, (recall [recall [s, 1], 1]) draft, (recall [recall [recall [s, 1], 1], -1]) draft]) = ["? y", "/x", "? y"]
  ids-in "See rfi-004, and potential-change-06." = ["rfi-004", "potential-change-06"]
  [kind-of "rfi-004", kind-of "rfi-hi-02", kind-of "potential-change-06", kind-of "organization-05", kind-of "punch-08", kind-of "ALL"] = ["rfis", "rfis", "changes", "orgs", "punch", ""]
  [kind-in (plain "how many RFIs are late?"), kind-in (plain "all resources named Steve")] = ["rfis", "contacts"]
  (t : table [new-report [plain "how many RFIs are late", in-view [examples, view-for-tests]], in-view [examples, view-for-tests], [], "Project manager", "2027-04-19"], t ids) = ["rfi-004"]
  (r1 : new-report [plain "show me all resources named Steve", people-for-tests], t : table [r1, people-for-tests, orgs-for-tests, "Project manager", "2027-04-19"], [t cols, t rows]) = [["name", "company", "role", "email", "phone", "last contact"], [["Steve Novak", "Keel Shoring", "Site superintendent", "s.novak@example.com", "905-555-0117", "15APR2027"]]]
  (r1 : new-report [plain "show me all resources named Steve", people-for-tests], r2 : follow [r1, plain "less detail", people-for-tests], t : table [r2, people-for-tests, orgs-for-tests, "Project manager", "2027-04-19"], [t cols, t line]) = [["name", "company", "phone"], "Contacts where first name is Steve · name, company, phone · 1 found"]
  (r2 : follow [new-report [plain "show me all resources named Steve", people-for-tests], plain "less detail", people-for-tests], r3 : follow [r2, plain "add DOB", people-for-tests], t : table [r3, people-for-tests, orgs-for-tests, "Project manager", "2027-04-19"], [r3 columns, t cols, t hidden]) = [["name", "org", "phone", "born"], ["name", "company", "phone"], ["DOB"]]
  (r3 : follow [follow [new-report [plain "show me all resources named Steve", people-for-tests], plain "less detail", people-for-tests], plain "add DOB", people-for-tests], t : table [r3, people-for-tests, orgs-for-tests, "Human resources", "2027-04-19"], t rows) = [["Steve Novak", "Keel Shoring", "905-555-0117", "02JUN1979"]]
  (r4 : follow [follow [follow [new-report [plain "show me all resources named Steve", people-for-tests], plain "less detail", people-for-tests], plain "add DOB", people-for-tests], plain "show Stephens too", people-for-tests], t : table [r4, people-for-tests, orgs-for-tests, "Project manager", "2027-04-19"], [t rows each [r | r 1], t matched, t line]) = [["Steve Novak", "Stephen Osei", "Steven Park"], ["Steve", "Stephen", "Steven"], "Contacts where first name is Steve or Stephen or Steven or Stevie · name, company, phone · 3 found"]
  follow [new-report [plain "show me all resources named Steve", people-for-tests], plain "what is this", people-for-tests] = none
  csv-of [cols : ["name", "note"], rows : [["A", "say \"hi\""]]] = "\"name\",\"note\"\n\"A\",\"say \"\"hi\"\"\""
  (s : start .. [messages := [[id : "message-001", thread : "rfi-004", project : "", kind : "talk", text : "a"], [id : "message-002", thread : "rfi-004", project : "", kind : "talk", text : "b"]], view := view-for-tests], [unread [s, "rfi-004"], threads s]) = [2, ["harbour-island", "rfi-004"]]
  (draw (start .. [view := view-for-tests, thread := "harbour-island"])) class = "pulse-ui pulse-field sides"
  [avatar "steve novak" text, avatar "" text, (day-divider "2027-04-19") text] = ["SN", "·", "19APR2027"]
  (mk : [i a x | [id : i, thread : "t", project : "", who : "Ann Lee", at : a, text : x, kind : "talk", photo : "", place : "", cites : [], apply : "", report : "", base : "", reply-to : ""]], s : start .. [view := view-for-tests, messages := [mk ["m1", "2027-04-18 09:00", "a"], mk ["m2", "2027-04-19 09:00", "b"], mk ["m3", "2027-04-19 09:05", "c"]], fresh := [t : 1]], talk [s, "t"] each [v | v class]) = ["divider", "message", "divider", "divider new", "message", "message more"]
  [starters start count, (send (start .. [draft := "Hi"])) asking, (send (start .. [draft := "Hi"])) draft, (send start) asking, (composer (send (start .. [draft := "Hi"])) 2) class, (composer start 2) get "tag"] = [3, true, "Hi", false, "name-box", "nothing"]
  (h : header [start .. [view := view-for-tests], "harbour-island", 2], [h 1 text, h 4 1 text, h count]) = ["Harbour Island", "Menu · 2 new", 6]
  (s : start .. [messages := [[id : "m1", kind : "talk", thread : "harbour-island", project : "harbour-island", text : "Level 3, west"], [id : "m2", kind : "field-report", thread : "harbour-island", project : "harbour-island", text : "Rebar delivery", who : "Ann Lee", capture : [location : "Level 3 west"]]], view := view-for-tests, feed := "reports", find := "west ann"], visible-talk [s, "harbour-island"] each [m | m id]) = ["m2"]
  (s : start .. [capturing := "details", took := blank-took .. [kind := "hazard", notes := "My draft"]], asked : update [s, [on : "close-capture"]], kept : update [asked, [on : "keep-capture"]], tossed : update [asked, [on : "discard-capture"]], [asked discard, kept capturing, kept took notes, tossed capturing, tossed took notes]) = [true, "details", "My draft", "", ""]
  (s : start .. [view := view-for-tests, thread := "harbour-island", capture-thread := "harbour-island", capturing := "details", took := blank-took .. [kind := "as-found"]], (draw s) class) = "pulse-ui pulse-field sides beside pulse-capture-open"
  (r : capture-actions "harbour-island", [r 1 text, r 1 on on, r 1 first id, r 2 text, r 3 text, (update [start, [on : "show", id : "pulse-threads"]]) legacy]) = ["Take photo", "shot", "harbour-island", "Choose photo", "Write a note", true]
  [capture-dirty blank-took, capture-dirty (blank-took .. [kind := "as-found", photo := "test-image"]), capture-dirty (blank-took .. [kind := "as-found", values := [description : "Gate is blocked"]])] = [false, true, true]
  (made : proposal-of [start .. [view := view-for-tests, who := "Ann Lee", thread := "rfi-004", proposals := [[id : "proposal-001"]]], [app : "rfi", text : "Close", id : "rfi-004"], "? close rfi-004", "2027-04-19 09:00"], [made id, made kind, made target, made command, made title, made why, made by label, made project, made thread, made state]) = ["proposal-002", "command", [app : "rfi", id : "rfi-004"], "/rfi rfi-004 close ", "Close rfi-004", "Ann Lee asked: close rfi-004", "PULSE's assistant", "harbour-island", "rfi-004", "waiting"]
  (waiting-one : [id : "proposal-001", command : "/rfi rfi-004 close ", state : "waiting"], drawn : [one | proposal [start .. [proposals := [one]], [id : "m1", apply : "proposal-001"]] 3], down : settled [waiting-one, false, "Ann Lee", "2027-04-19 09:00"], [drawn waiting-one 1 text, drawn waiting-one 2 text, drawn down text, down droppedBy, drawn (settled [waiting-one, true, "Ann Lee", "2027-04-19 09:00"]) text]) = ["Apply", "Turn down", "Turned down", "Ann Lee", "Applied"]

  #field-fast-path : "Group message photos by id, keep orphan reports, preserve first attachment on duplicate messages; a second click after Post is harmless."
  (a : [id : "a-one", project : "harbour-island", at : "2027-04-19T09:00"], b : [id : "b-two", project : "harbour-island", at : "2027-04-19T10:00"], x : [id : "x-three", project : "harbour-island", at : "2027-04-19T11:00"], one : [kind : "field-report", project : "harbour-island", capture : a, photo : "first"], two : one .. [photo := "second"], three : one .. [capture := x, photo := "other"], s : start .. [view := view-for-tests, field-rows := [a, b], messages := [one, two, three, three]], got : field-entries s, [got each [m | m capture id], got each [m | m photo]]) = [["x-three", "b-two", "a-one"], ["other", "", "first"]]
  (update [start, [on : "file"]]) = start

  (k : report-kind "hazard", v : blank-report-values k, t : blank-took .. [kind := "hazard", photo := "test-photo", values := v], [v get "severity", v get "madeSafe", needed-fields [t, k] count, needed-fields [t .. [photo := ""], k] count]) = ["", "", 0, 1]

  (t : blank-took .. [values := [activity : "Pour", percent : "70", location : "Gate A"]], carry-type-notes [t, report-kind "progress", [], "Existing note"]) = "Existing note\nProgress · Activity: Pour\nProgress · Percent complete: 70%"
