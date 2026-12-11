title : "PULSE"
kind : "app"
about : "The project's chat (decision 67), with the field built in. A channel for the project in view, one for each trade on it, and a thread on every record (an RFI, a change, a punch item); a record named in a message (rfi-004) shows as a live card that changes when the record does. One box does three things: plain text is talk to people; a line starting with / runs an app's action, sending that app's update the very events its own buttons send (/rfi raise \"Slab edge at grid C\" \"Is the edge form to stay?\" 2027-04-26; /rfi rfi-004 answer \"Use a platform lift\"), the commands found from the apps' own pages, not listed here (a record's too: its choices and fields, as its app draws them shown); Tab completes an app, a command, a record's id or a person, the up arrow brings back what was sent, an app or a record can be written as 1.0's glossary writes it (/RFI rfi-4), and a command's answer carries the record as a live card and an Undo; a line starting with ? asks the assistant, which answers from the records, citing each one it used, makes reports you refine in a few words (? show me all resources named Steve; ? less detail; ? add DOB; ? show Stephens too), and proposes changes as commands a person applies or dismisses. With no model connected it works by plain rules and says so. A photo and the place it was taken attach to a message. Messages are records in the one store, only ever added, with who and when. The project, people and records are CORE's demonstration: made up."
requires : ["save", "apps"]

#examples-for-tests : "a few of CORE's records and messages, for the tests cell; the app reads the store's own"
examples :
  [id : "rfi-002", project : "riverside-tower-site-offices", title : "Stair risers over 180 mm", due : "2027-04-21", status : "Open"]
  [id : "rfi-003", project : "riverside-tower-site-offices", title : "Which guard height governs on the landing", due : "2027-04-16", status : "Answered"]
  [id : "rfi-004", project : "riverside-tower-site-offices", title : "Ramp length for 1 in 15 within the pad", due : "2027-04-15", status : "Open"]
  [id : "rfi-008", project : "riverside-tower", title : "Rebar congestion at the core wall coupling beams", due : "2027-04-16", status : "Draft"]
people-for-tests : [[id : "contact-03", name : "Rui Costa", org : "organization-03", role : "Engineer of record", email : "r.costa@example.com", phone : "416-555-0103", last : "2027-04-16", born : ""], [id : "contact-17", name : "Steve Novak", org : "organization-05", role : "Site superintendent", email : "s.novak@example.com", phone : "905-555-0117", last : "2027-04-15", born : "1979-06-02"], [id : "contact-18", name : "Stephen Osei", org : "organization-08", role : "Foreman", email : "s.osei@example.com", phone : "416-555-0118", last : "2027-04-12", born : "1985-11-20"], [id : "contact-19", name : "Steven Park", org : "organization-06", role : "Estimator", email : "s.park@example.com", phone : "905-555-0119", last : "2027-04-07", born : "1991-03-14"]]
orgs-for-tests : [[id : "organization-05", name : "Keel Shoring"], [id : "organization-08", name : "Brant Structural"]]
view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"], [id : "riverside-tower", title : "Riverside Tower", portfolio : "capital-projects"]], portfolios : []]

start :
  today : "2027-04-19", who : "", role : "Project manager", view : [project : "ALL", projects : [], portfolios : []], begin : [on : "begin"], apps : [], messages : [], seen : [], records : [], people : [], results : [], menu : [app : "", id : "", commands : [], ids : [], typed : ""], chan : "", trades : [], find : "", back : 0, thread : "", fresh : [], list : false, draft : "", photo : "", place : "", csv : "", note : ""

#the-assistant : "who answers a ? with no model connected: plain rules over the records, said plainly"
assistant : "Assistant"

#reading-words : "a text made small, its punctuation (but not the - in an id) made spaces, then its words"
plain : [t | ((["?", ",", ".", ";", ":", "!", "(", ")", "\""] fold [t, [x p | x split p join " "]]) small) words]
#an-id : "a word that's a record's id: words joined by - ending in a number (rfi-004, potential-change-06)"
is-id : [w | ps : w split "-", ps count > 1 and (ps last count > 0) and ((ps last split "" 1) number != none)]
ids-in : [t | plain t keep is-id unique]
#text-of : "a field read as text: \"\" where it's none"
text-of : [v | if (v = none) ["", "{v}"]]
is-date : [w | w count = 10 and (w split "-" count = 3) and ((w split "-" 1) number != none)]
#kind-of-an-id : "the kind of record an id is (rfi-004 is one of rfis): the word before its number, as CORE names its kinds"
odd-kinds : [organization : "orgs", activity : "activities", meeting : "meetings", contact : "contacts"]
kind-of : [id | ps : id split "-", w : if (ps count < 2) ["", ps take (ps count - 1) last], odd : odd-kinds get w, if (odd != none) [odd, (ks : record-kinds keep [k | k = w or (k = "{w}s")], if (ks count = 0) ["", ks 1])]]
#words-for-kinds : "the words a question may use for a kind of record: its own name, one of it, and people for CORE's contacts"
kind-in : [ws | people : [people : "contacts", resources : "contacts", persons : "contacts", contacts : "contacts", contact : "contacts"], named : ws each [w | p : people get w, if (p != none) [p, (ks : record-kinds keep [k | k = w or (k = "{w}s") or (w = "{k}s")], if (ks count = 0) ["", ks 1])]] keep [k | k != ""], if (named count = 0) ["", named 1]]

#where-messages-go : "the project's channel (its id; ALL with everything in view), a channel for each trade on it (a subcontractor's id: its people and its work) and the thread a record has (its id)"
channel : [s | s view project]
channels : [s | [channel s] .. (s trades each [o | o id])]
is-channel : [s t | channels s keep [c | c = t] count > 0]
#here : "the channel in the main pane: the one picked, else the project's"
here : [s | if (s chan = "" or (is-channel [s, s chan] = false)) [channel s, s chan]]
#in-thread : "a thread's messages, without the reactions to them (each is kept with the message it answers)"
in-thread : [s t | s messages keep [m | m thread = t and (m kind != "reaction")]]
seen-id : [who | "seen-{who as-id}"]
seen-of : [s t | n : if (s seen count = 0) [none, s seen 1 counts get t], if (n = none) [0, n]]
unread : [s t | in-thread [s, t] count - (seen-of [s, t]) max 0]
#threads-here : "the channel first, then every thread with messages in view, the newest talk first"
threads : [s | ms : in-view [s messages, s view], channels s .. ((ms each [m | m thread]) .. [s thread] keep [t | t != "" and (is-channel [s, t] = false)] unique sort [a b | last-at [s, a] > (last-at [s, b])])]
last-at : [s t | ms : in-thread [s, t], if (ms count = 0) ["", ms last id]]
thread-title : [s t | r : s records keep [x | x id = t], o : s trades keep [x | x id = t], if (o count > 0) [o 1 name, if (t = (channel s)) [if (t = "ALL") ["Everything", (p : s view projects keep [x | x id = t], if (p count = 0) [t, p 1 title])], if (r count = 0) [t, "{t} {text-of (r 1 get "title")}"]]]]

#first-open : "the messages and the reader's marks, the apps in the list of apps (but those that drive the apps, as this one does), the records the messages name (so their cards are live: when one of those kinds changes, this is sent begin again), and the people; opened by another page (the project home), nothing marked seen; the channel of the project in view to start"
opened :
  s e |
  ms : "messages" records
  me : e who
  listed : e get "apps"
  s1 : s .. [today := e today, who := me, view := e project view-of, begin := e, messages := ms, seen := "seen" records keep [x | x id = (seen-id me)], apps := if (listed = none) [[], listed keep [x | x name app get "kind" = "app" and (drives (x name) = false)]], menu := start menu]
  s2 : if (e get "again" = true and (s thread != "")) [s1, s1 .. [thread := channel s1]]
  s3 : s2 .. [records := named-records s2, people := "contacts" records, trades := "orgs" records keep [o | o get "type" = "Subcontractor"]]
  if (e get "again" = true or (e get "by" != none)) [s3 .. [results := results-for s3], open-thread [s3, here s3]]
#drives-the-apps : "a page that drives the other apps (this one, the project home): it requires apps"
drives : [name | rs : name app get "requires", rs != none and (rs keep [r | r = "apps"] count > 0)]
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
  said : [c | p : c on get "part", if (p = none) [c on on, p]]
  mine : cs keep [c | c on get "id" = id and (c on on != "show") and (c on on != "thread")]
  sets : mine keep [c | c kind = "button" and (c on get "is" != none)] each [c | [app : name, text : "{said c} {c on is}", id : id, on : c on, opens : o, needs : [], field : false]]
  boxes : mine keep [c | c kind = "text-box"] each [c | [app : name, text : said c, id : id, on : c on, opens : o, needs : [c], field : true]]
  sets .. boxes
#aliases : "other names for an app: 1.0's glossary (RFI, PCO, CO, PO), its records' kind, and one of them (issue for issues)"
app-aliases : [rfis : "rfi", request-for-information : "rfi", pco : "change-orders", co : "change-orders", potential-change : "change-orders", change-order : "change-orders", changes : "change-orders", po : "commitments", purchase-order : "commitments", meetings : "minutes", meeting : "minutes", activities : "path", schedule : "path", punch-list : "punch", toolbox : "toolbox-talks", reports : "report", organizations : "orgs", people : "contacts"]
app-of : [s w | n : w small, a : app-aliases get n, names : s apps each [x | x name], if (names keep [x | x = n] count > 0) [n, if (a != none and (names keep [x | x = a] count > 0)) [a, (p : names keep [x | x = "{n}s"], if (p count > 0) [p 1, ""])]]]
#id-aliases : "an id as 1.0's glossary also writes it: rfi-4 for rfi-004, pco-6 for potential-change-06; else as it is"
id-prefixes : [pco : "potential-change", co : "potential-change", rfi : "rfi"]
known : [i | k : kind-of i, k != "" and ((k records) keep [r | r id = i] count > 0)]
id-of : [w | ps : w small split "-", pre : ps take (ps count - 1) join "-", num : ps last number, full : id-prefixes get pre, p2 : if (full = none) [pre, full], k : kind-of "{p2}-1", if (k = "" or (num = none)) [w, (rs : k records keep [r | r id starts-with "{p2}-" and ((r id split "-" last number) = num)], if (rs count = 0) [w, rs 1 id])]]
#a-command-said : "a command as typed: its app, the record (if any), the action and what it needs, the boxes as their hints in quotes and the choices by what they choose"
said-as : [c | parts : c needs keep [n | n kind = "button"] each [n | text-of (n on get "part")] keep [p | p != ""] unique, "/{c app} {if (c id = "") ["", "{c id} "]}{c text small}" .. ((c needs keep [n | n kind = "text-box"] each [n | " \"{n text}\""]) .. (parts each [p | " {p}"]) join "")]
typed-as : [c | "/{c app} {if (c id = "") ["", "{c id} "]}{c text small} "]

#run-a-command : "a / command run as a person would at that app: the button for the action named (and the record's, when an id is given), its text boxes filled (dates to date boxes, quoted texts to the rest in order) and its choices pressed (a quoted text that is one); what the app says back (its note) is the reply, which cites the records it names"
run :
  s line |
  qs : line split "\""
  quoted : qs count times [i | i] keep [i | i mod 2 = 0] each [i | qs i]
  outside : (qs count times [i | i] keep [i | i mod 2 = 1] each [i | qs i]) join " " words
  said : if (outside count = 0) ["", outside 1 split "" drop 1 join ""]
  name : app-of [s, said]
  if (name = "")
    [who : "PULSE", text : "There is no app called {said}. The apps: {s apps each [x | "/{x name}"] join ", "}.", cites : []]
    (
      rest : outside drop 1 each [w | if (is-id w) [id-of w, w]]
      ids : rest keep [w | is-id w and (known w)]
      id : if (ids count = 0) ["", ids 1]
      cs : commands-of [s, name] .. (if (id = "") [[], record-commands [s, name, id]])
      action : rest keep [w | is-date w = false and (w != id)] join " " small
      also : (action .. " " .. (quoted join " ")) small
      hit : cs keep [c | (c text small = action or (c text small = also)) and (id = "" or (c id = id) or (c id = ""))]
      found : if (hit keep [c | c id = id] count > 0) [hit keep [c | c id = id], hit]
      if (found count = 0)
        [who : "PULSE", text : "{name} has no {if (action = "") ["action named", action]}{if (id = "") ["", " for {id}"]}. It can: {cs each [c | c text small] unique join ", "}.", cites : if (id = "") [[], [id]]]
        if (id = "" and (found keep [c | c id != ""] count > 1))
          [who : "PULSE", text : "Which one? {found take 6 each [c | said-as c] join "; "}", cites : found take 6 each [c | c id]]
          perform [s, name, found 1, if (found 1 text small = also) [[], quoted], rest keep is-date]
    )
perform :
  s name c quoted dates |
  a : name app
  choices : c needs keep [n | n kind = "button"]
  boxes : c needs keep [n | n kind = "text-box"]
  picked : choices keep [n | quoted keep [q | q small = (n text small)] count > 0]
  left : quoted keep [q | choices keep [n | n text small = (q small)] count = 0]
  ds : (left keep is-date) .. dates
  ts : left keep [q | is-date q = false]
  dbox : boxes keep [b | b box = "date"]
  tbox : boxes keep [b | b box != "date"]
  fill : [bs vs | bs count times [k | k] keep [k | k <= (vs count)] each [k | (bs k) on .. [text : vs k]]]
  value : (quoted .. dates) .. [""] 1
  done : if (c get "field" = true) [act [a, opened-app [s, name], c .. [on := c on .. [text : value]], []], act [a, opened-app [s, name], c, (fill [tbox, ts]) .. (fill [dbox, ds]) .. (picked each [n | n on])]]
  note : done get "note"
  text : if (note = none or (note = "")) ["{c text}{if (c id = "") ["", " " .. (c id)]}: done.", note]
  named : s apps keep [x | x name = name]
  [who : if (named count = 0) [a title, named 1 title], text : text, cites : (ids-in text .. [c id]) keep [i | i != ""] unique, undo : true]

#reports : "a report is one small value: a kind, conditions (where), columns, sort, group and detail; each follow-up makes a changed copy (..), never a new query, and every step stays in the thread, so back works"
labels : [org : "company", born : "DOB", last : "last contact", title : "title", name : "name", due : "due", status : "status", phone : "phone", role : "role", email : "email"]
said-fields : [dob : "born", birth : "born", birthday : "born", company : "org", organization : "org", firm : "org", contacted : "last"]
#personal : "fields about a person's private life, shown only to a role that may see them (decisions 69 and 70: never more visible than its sources)"
personal : ["born"]
may-see : ["Human resources"]
label-of : [c | l : labels get c, if (l = none) [c, l]]
short-set : ["title", "name", "org", "phone", "status", "due"]
#close-forms : "names that are one name to a person searching (say which matched)"
close-forms : [steve : ["steve", "steven", "stephen", "stevie"], stephen : ["stephen", "steven", "steve", "stevie"], steven : ["steven", "stephen", "steve", "stevie"], mike : ["mike", "michael", "mick"], michael : ["michael", "mike", "mick"], dan : ["dan", "daniel", "danny"], daniel : ["daniel", "dan", "danny"]]
forms-of : [n | f : close-forms get n, if (f = none) [[n], f]]
one-of : [w | if (w count > 3 and ((w split "" last) = "s")) [w split "" take (w count - 1) join "", w]]
fields-of : [rs | rs fold [[], [a r | a .. (r fields)]] unique keep [f | f != "id" and (f != "project") and (f != "links") and (f != "from")]]
#core-order : "the order CORE lists a kind's fields in (a record's fields come by name)"
core-order : ["title", "name", "org", "role", "status", "due", "email", "phone", "last"]
full-set : [rs | fs : fields-of rs keep [f | personal keep [p | p = f] count = 0], (core-order keep [f | fs keep [g | g = f] count > 0]) .. (fs keep [f | core-order keep [g | g = f] count = 0])]
first-name : [r | n : r get "name", t : if (n = none or (n = "")) [text-of (r get "title"), n], ws : t small words, if (ws count = 0) ["", ws 1]]
holds : [r w today | w field match ["first name", w is keep [x | x = (first-name r)] count > 0, "state", w is match ["late", is-late [r, today], "open", r status = "Open" or (r status = "Draft"), any, r status = "Closed" or (r status = "Done")], any, w is keep [x | x = (text-of (r get (w field)))] count > 0]]
#a-new-report : "? show (or list) a kind, perhaps named someone, late, open or closed: the kind's whole set of columns"
new-report : [ws rs | k : kind-in ws, at : ws count times [i | i] keep [i | ws i = "named" or (ws i = "called")], name : if (at count = 0 or (at last = (ws count))) [[], [ws (at last + 1)]], state : ws keep [w | w = "late" or (w = "open") or (w = "closed")], [kind : k, where : (if (name count = 0) [[], [[field : "first name", is : name]]]) .. (if (state count = 0) [[], [[field : "state", is : state 1]]]), columns : full-set rs, sort : "", group : "", detail : "full"]]
#a-follow-up : "a follow-up changes a copy: less or more detail, add or remove a column, sort or group by one, only someone, someone too (and their close forms), late or open; none when the words aren't one"
follow : [rep ws rs |
  w : [i | if (i <= (ws count) and (i > 0)) [ws i, ""]]
  at : [x | p : ws count times [i | i] keep [i | ws i = x], if (p count = 0) [0, p 1]]
  field : [x | f : said-fields get x, n : if (f = none) [x, f], if (fields-of rs keep [g | g = n] count > 0) [n, ""]]
  names : rep where keep [c | c field = "first name"]
  others : rep where keep [c | c field != "first name"]
  had : if (names count = 0) [[], names 1 is]
  too : at "too" + (at "also")
  if (at "less" > 0) [rep .. [columns := short-set keep [f | rep columns keep [c | c = f] count > 0], detail := "short"],
  if (at "more" > 0) [rep .. [columns := full-set rs .. (rep columns keep [c | personal keep [p | p = c] count > 0]), detail := "full"],
  if (at "add" > 0 and (field (w (at "add" + 1)) != "")) [rep .. [columns := rep columns .. [field (w (at "add" + 1))] unique],
  if ((at "remove" + (at "drop") + (at "without")) > 0) [(f : field (w (at "remove" + (at "drop") + (at "without") + 1)), rep .. [columns := rep columns keep [c | c != f]]),
  if (at "sort" > 0 and (field (w (at "sort" + 2)) != "")) [rep .. [sort := field (w (at "sort" + 2))],
  if (at "group" > 0 and (field (w (at "group" + 2)) != "")) [rep .. [group := field (w (at "group" + 2))],
  if (too > 0) [(n : one-of (w (if (at "show" > 0) [at "show" + 1, too - 1])), rep .. [where := others .. [[field : "first name", is : (had .. (forms-of n)) unique]]]),
  if (at "only" > 0) [rep .. [where := others .. [[field : "first name", is : [one-of (w (at "only" + 1))]]]],
  if (ws keep [x | x = "late" or (x = "open") or (x = "closed")] count > 0) [rep .. [where := (rep where keep [c | c field != "state"]) .. [[field : "state", is : ws keep [x | x = "late" or (x = "open") or (x = "closed")] 1]]], none]]]]]]]]]
]
#a-report-run : "a report over its kind's records (those in view): the rows, the columns shown (a personal one only to a role that may see it, else said why), sorted and grouped, a company's id shown as its name, and the report in one plain line"
table :
  rep rs orgs role today |
  rows : rs keep [r | rep where keep [w | holds [r, w, today] = false] count = 0]
  hid : rep columns keep [c | personal keep [p | p = c] count > 0 and (may-see keep [m | m = role] count = 0)]
  cs : (if (rep group = "") [[], [rep group]]) .. (rep columns keep [c | hid keep [h | h = c] count = 0 and (c != (rep group))])
  by : if (rep group != "") [rep group, rep sort]
  sorted : if (by = "") [rows, rows sort [a b | text-of (a get by) < (text-of (b get by))]]
  shown : [r c | v : text-of (r get c), o : orgs keep [x | x id = v], if (o count > 0) [o 1 name, if (c = "born" or (c = "last") or (c = "due")) [v ddmmmyyyy, "{v}"]]]
  name : rep where keep [c | c field = "first name"]
  matched : if (name count = 0) [[], rows each [r | first-name r capitalized] unique]
  where : rep where each [c | if (c field = "first name") ["first name is {c is each [x | x capitalized] join " or "}", "{c is}"]] join " and "
  [cols : cs each label-of, rows : sorted each [r | cs each [c | shown [r, c]]], ids : sorted each [r | r id], hidden : hid each label-of, matched : matched, line : "{rep kind capitalized}{if (where = "") ["", " where {where}"]} · {cs each label-of join ", "} · {sorted count} found"]
#results : "the report of each message in the open thread, run on what the store holds now (live: run again when its kind changes)"
results-for : [s | (in-thread [s, here s] .. (if (s thread = (here s)) [[], in-thread [s, s thread]])) keep [m | m report != ""] each [m | [id : m id, table : table [m report, (m report kind) records, "orgs" records, s role, s today]]]]
result-of : [s id | r : s results keep [x | x id = id], if (r count = 0) [none, r 1 table]]
csv-of : [t | ([t cols] .. (t rows)) each [r | r each [x | "\"{x split "\"" join "\"\""}\""] join ","] join "\n"]

#the-assistant-answers : "a ? answered by plain rules from the records: a follow-up to the thread's report; a proposal when it names a record and an action its app has (a person applies it); a report or a count of a kind (late, open or closed), citing each record; else it says plainly what it can do"
answer :
  s q |
  ws : plain q
  reps : in-thread [s, s thread] keep [m | m report != ""]
  base : if (reps count = 0) [none, reps last]
  k : kind-in ws
  rs : if (k = "") [[], in-view [k records, s view]]
  ids : ws keep is-id
  app : if (ids count = 0) [none, (n : kind-of (ids 1) split "" take (kind-of (ids 1) count - 1) join "", s apps keep [x | x name = n or (x name = (kind-of (ids 1)))])]
  acts : if (app = none or (app count = 0)) [[], commands-of [s, app 1 name] keep [c | c id = (ids 1) and (ws keep [w | w = (c text small)] count > 0)]]
  more : if (base = none) [none, follow [base report, ws, (base report kind) records]]
  if (base != none and (ws keep [w | w = "back"] count > 0))
    (b : s messages keep [m | m id = (base base)], if (b count = 0) [[text : "There's no step before this one.", cites : [], apply : "", report : "", base : ""], [text : "Back a step.", cites : [], apply : "", report : b 1 report, base : b 1 base]])
    if (more != none)
      [text : "Changed the report.", cites : [], apply : "", report : more, base : base id]
      if (acts count > 0)
        [text : "Proposed for a person to apply.", cites : [ids 1], apply : typed-as (acts 1), report : "", base : ""]
        if (k = "")
          [text : "I can't answer that yet. I can count and list records of a kind (RFIs, actions, punch items, people…), late, open or closed; make a report you refine (? show me all resources named Steve, then ? less detail); and propose an action on a record (? close, then an RFI's number).", cites : [], apply : "", report : "", base : ""]
          (
            rep : new-report [ws, rs]
            t : table [rep, rs, [], s role, s today]
            if (ws keep [w | w = "many" or (w = "count") or (w = "number")] count > 0)
              [text : "{q words keep [w | kind-in (plain w) = k] 1}{if (rep where count = 0) ["", " {rep where last is}"]} in view: {t rows count}{if (t ids count = 0) ["", " ({t ids take 12 join ", "}{if (t ids count > 12) [" and more", ""]})"]}. Worked out from the records by plain rules.", cites : t ids take 12, apply : "", report : "", base : ""]
              [text : "Here is the report.", cites : [], apply : "", report : rep, base : ""]
          )

#a-message : "a message kept: who, when (the demonstration's day, this device's time), its thread and project; only ever added"
post : [s m | r : m pairs fold [[id : "message" next-id (s messages each [x | x id]), project : project-for (s view), thread : s thread, who : s who, at : s today at-now, text : "", kind : "talk", photo : "", place : "", cites : [], apply : "", report : "", base : "", reply-to : "", undo : false], [c p | c with [p 1, p 2]]], "messages" save r, s .. [messages := s messages .. [r]]]
#read-marks : "what the reader has seen, by thread: a record of theirs, saved as a thread is opened or written in"
mark-seen : [s t | old : if (s seen count = 0) [[], s seen 1 counts], r : [id : seen-id (s who), who : s who, counts : old with [t, in-thread [s, t] count]], "seen" save r, s .. [seen := [r]]]
#open-thread : "a thread opened: what the reader had seen of it kept for this visit (the New line and the jump to it), then marked seen"
open-thread : [s t | s2 : s .. [thread := t, chan := if (is-channel [s, t]) [t, s chan], find := if (is-channel [s, t]) ["", s find], list := false, csv := "", fresh := s fresh with [t, seen-of [s, t]]], s3 : s2 .. [records := named-records s2], mark-seen [s3 .. [results := results-for s3], t]]
#send : "what's typed goes by its first mark: / a command, ? the assistant, else talk (with the photo and place, if any)"
send :
  s |
  t : s draft words join " "
  c : if (t = "") ["", t split "" 1]
  s1 : s .. [draft := "", photo := "", place := "", note := "", back := 0, menu := start menu]
  if (t = "" and (s photo = "") and (s place = ""))
    s
    (
      s2 : c match ["/", (r : run [s1, t], post [post [s1, [text : t, kind : "command"]], [who : r who, text : r text, kind : "reply", cites : r cites, undo : r get "undo" = true]]), "?", (a : answer [s1, t], post [post [s1, [text : t, kind : "question"]], [who : assistant, text : a text, kind : if (a apply = "") ["answer", "proposal"], cites : a cites, apply : a apply, report : a report, base : a base]]), any, post [s1, [text : t, photo : s photo, place : s place]]]
      s3 : s2 .. [records := named-records s2]
      s4 : mark-seen [s3 .. [results := results-for s3], s thread]
      s4 .. [fresh := s4 fresh with [s thread, in-thread [s4, s thread] count]]
    )
#apply-or-dismiss : "a proposal applied (its command run as the person who applies it, the reply after it) or dismissed; either is a message after it, so it's settled"
settle :
  s id yes |
  p : (s messages keep [m | m id = id]) 1
  if (yes)
    (r : run [s, p apply], s2 : post [post [s, [text : "Applied: {p apply}", kind : "applied", reply-to : id]], [who : r who, text : r text, kind : "reply", cites : r cites]], s2 .. [records := named-records s2])
    post [s, [text : "Dismissed.", kind : "dismissed", reply-to : id]]
#take-back : "a command's change undone from its answer's card: the turn it ran in taken back (the host's undo, the messages kept), said after it"
take-back : [s id | m : (s messages keep [x | x id = id]) 1, id undo-of, s2 : post [s, [text : "Undone: {if (m cites count = 0) ["the change", m cites join ", "]} back as before.", kind : "undone", thread : m thread, reply-to : id, cites : m cites]], s3 : s2 .. [records := named-records s2], s4 : mark-seen [s3, m thread], s4 .. [fresh := s4 fresh with [m thread, in-thread [s4, m thread] count]]]
#history : "what this person sent (commands and questions), newest first: the up arrow goes back through it, down forward"
history : [s | unique-last (s messages keep [m | m who = (s who) and (m kind = "command" or (m kind = "question"))] each [m | m text])]
unique-last : [ts | ts count times [i | i] keep [i | ts drop i keep [t | t = (ts i)] count = 0] each [i | ts i]]
recall : [s b | h : history s, n : s back + b, k : if (n < 0) [0, if (n > (h count)) [h count, n]], typing [s .. [back := k], if (k = 0) ["", h (h count + 1 - k)]]]
#tab : "Tab completes: the one way on, else what every way on starts with, else the first"
lead : [a b | n : if (a count < (b count)) [a count, b count], k : n times [i | i] keep [i | (a split "" take i join "") = (b split "" take i join "")], if (k count = 0) ["", a split "" take (k last) join ""]]
tabbed : [s t | s1 : typing [s, t], os : options s1 each [o | o 2], c : if (os count = 0) [t, os fold [os 1, [a o | lead [a, o]]]], typing [s1, if (os count = 1) [os 1, if (c count > (t count)) [c, if (os count = 0) [t, os 1]]]]]
#reactions : "a reaction: a few plain words (seen it, on it, done), each kept as a message (kind reaction) answering the one it's about, once a person and word"
reaction-words : ["Seen it", "On it", "Done"]
react : [s id say | m : (s messages keep [x | x id = id]) 1, if (reactions [s, id] keep [x | x who = (s who) and (x text = say)] count > 0) [s, post [s, [text : say, kind : "reaction", thread : m thread, reply-to : id]]]]
reactions : [s id | s messages keep [x | x kind = "reaction" and (x reply-to = id)]]
#completion : "while a / is typed: the app named (by its name or another, RFI for rfi) and the record (rfi-4 for rfi-004), the commands of both (worked out once, then kept), and the ids that start with a word being typed"
typing :
  s t |
  ws : t words
  name : if (ws count = 0 or ((t split "" 1) != "/")) ["", app-of [s, ws 1 split "" drop 1 join ""]]
  id : if (name = "" or (ws count < 2) or (is-id (ws 2) = false)) ["", (i : id-of (ws 2), if (known i) [i, ""])]
  tip : if (ws count = 0 or ((t split "" last) = " ")) ["", ws last]
  ids : if (name = "" or (ws count < 2) or (tip split "-" count < 2)) [[], (k : kind-of tip, if (k = "") [[], k records keep [r | r id starts-with (tip small) and (r id != (tip small))] take 8 each [r | [r id, first-line r]]])]
  typed : if (name = "") [t, "/{name}" .. (ws drop 1 each [w | " " .. (if (is-id w) [id-of w, w])] join "") .. (if ((t split "" last) = " ") [" ", ""])]
  s2 : s .. [draft := t, menu := s menu .. [ids := ids, typed := typed]]
  if (name = "" or (name = (s menu app) and (id = (s menu id))) or (ws count < 2 and ((t split "" last) != " ")))
    s2
    (cs : commands-of [s, name] .. (if (id = "") [[], record-commands [s, name, id]]), s2 .. [menu := [app : name, id : id, commands : cs, ids : ids, typed : typed]])
first-line : [r | t : text-of (r get "title"), if (t = "") [text-of (r get "name"), t]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", (s : state .. [view := state view .. [project := event is], chan := ""], open-thread [s, channel s])
    "draft", typing [state, event text]
    "complete", typing [state, event text]
    "photo", state .. [photo := event text]
    "place", state .. [place := event text]
    "unphoto", state .. [photo := "", place := ""]
    "send", send state
    "thread", open-thread [state, event id]
    "show", open-thread [state, event id]
    "threads", state .. [list := state list = false]
    "react", react [state, event id, if (event get "say" = none) ["Seen it", event say]]
    "find", state .. [find := event text]
    "take-back", take-back [state, event id]
    "up", recall [state, event back]
    "tab", tabbed [state, event text]
    "apply", settle [state, event id, true]
    "dismiss", settle [state, event id, false]
    "csv", state .. [csv := if (state csv = event id) ["", event id]]
    "pin", post [state, [text : "Pinned.", kind : "pin", report : (state messages keep [m | m id = (event id)]) 1 report]]
    "unfollow", send (state .. [draft := "? {event say}"])
    any, state

#live-card : "a record named in a message, as it is now (round 13's record line): tapping its id opens its thread"
card : [s id | r : s records keep [x | x id = id], if (r count = 0) [nothing, (x : r 1, box [record-line [x, [on : "thread", id : x id]], row [if (text-of (x get "due") = "") [nothing, due-chip [x due, is-late [x, s today]]], late-chip (if (text-of (x get "due") = "") [false, is-late [x, s today]])]] .. [class := "box record"])]]
#report-card : "a report (an earlier step only as its line; the latest, and a pinned one, in full): its plain line, which names matched, each column a chip that takes it off, Less, More and Back, the table (one card a row on a phone), why a column isn't shown, and Pin and CSV"
report-card :
  s m |
  tb : result-of [s, m id]
  steps : in-thread [s, m thread] keep [x | x report != "" and (x kind != "pin")]
  if (tb = none or (m kind != "pin" and (steps last id != (m id))))
    if (tb = none) [nothing, para (tb line) .. [class : "quiet"]]
    box
      label (tb line)
      if (tb matched count = 0) [nothing, para "Matched {tb matched join ", "}." .. [class : "quiet"]]
      row ((m report columns each [c | button ["{label-of c} ×", [on : "unfollow", say : "remove {c}"]]]) .. [button ["Less", [on : "unfollow", say : "less detail"]], button ["More", [on : "unfollow", say : "more detail"]], button ["Back", [on : "unfollow", say : "back"]]]) .. [class : "chips"]
      if (tb hidden count = 0) [nothing, para "{tb hidden join ", "} isn't shown: it's personal, and a {s role small}'s role may not see it." .. [class : "quiet"]]
      output [t : "table", cols : tb cols, rows : tb rows, more : 0] .. [class : "report"]
      row [button ["Pin", [on : "pin", id : m id]], button ["CSV", [on : "csv", id : m id]] .. [active : s csv = (m id)]] .. [class : "chips"]
      if (s csv = (m id)) [code-view [text : csv-of tb, line : 1] .. [class : "bare"], nothing]
#a-proposal : "a change the assistant proposes, as the command a person would type: Apply runs it as them, Dismiss sets it aside; once either is done, which"
proposal : [s m | done : s messages keep [x | x reply-to = (m id) and (x kind != "reaction")], box [label "Proposed: a person applies it" .. [class : "quiet"], code-view [text : m apply, line : 1] .. [class : "bare"], if (done count > 0) [chip (if (done 1 kind = "applied") ["Applied", "Dismissed"]), row [button ["Apply", [on : "apply", id : m id]] .. [class : "primary"], button ["Dismiss", [on : "dismiss", id : m id]]]]] .. [class := "box proposal"]]
#how-a-message-shows : "who as shown (how the assistant answered goes beside the time), the time (24-hour) and the day, the records a message names (chips in its text that open their threads) and the people it @mentions"
shown-name : [w | if (w = "") ["Someone", w split " (" 1]]
how : [w | ps : w split " (", if (ps count < 2) ["", " · " .. (ps 2 split ")" 1)]]
time-of : [at | ws : at words, if (ws count < 2) ["", ws 2]]
day-of : [at | ws : at words, if (ws count = 0) ["", ws 1]]
links-of : [m | (ids-in (m text) .. (m cites)) unique each [i | [i, [on : "thread", id : i]]]]
mentions-in : [s t | s people each [p | "@{p name}"] keep [x | t split x count > 1]]
#one-message : "a message in its turn: what was said (a command as code, the rest as prose with its records as chips), its photo and place, the records in shown as live cards, the cited ones not in its words as chips, its report, a proposal's card, and its reactions (Seen it, on another's talk)"
message-box :
  s m more shown |
  body : if (m kind = "command") [code-view [text : m text, line : 1] .. [class : "bare"], prose [m text, links-of m, mentions-in [s, m text]]]
  cards : shown each [i | card [s, i]]
  cited : m cites keep [i | ids-in (m text) keep [j | j = i] count = 0]
  rs : reactions [s, m id]
  undone : s messages keep [x | x kind = "undone" and (x reply-to = (m id))] count > 0
  back : if (m get "undo" = true and (undone = false)) [row [button ["Undo", [on : "take-back", id : m id]] .. [hint : "Take back what this command changed"]] .. [class : "chips"], nothing]
  acks : if (rs count = 0 and (m kind != "talk" or (m who = (s who)))) [nothing, row (reaction-words keep [w | rs count = 0 or (rs keep [x | x text = w] count > 0)] each [w | xs : rs keep [x | x text = w], button [if (xs count = 0) [w, "{w} {xs count}"], [on : "react", id : m id, say : w]] .. [class : if (xs count = 0) ["reaction none", "reaction"], active : xs keep [x | x who = (s who)] count > 0, hint : xs each [x | shown-name (x who)] unique join ", "]]) .. [class : "reactions"]]
  message [shown-name (m who), time-of (m at) .. (how (m who)), [body] .. (if (m photo = "") [[], [image [m photo, "Photo with {m id}"]]]) .. (if (m place = "") [[], [chip "at {m place}"]]) .. cards .. (if (cited count = 0 or (cards count > 0)) [[], [row (cited each [i | button [i, [on : "thread", id : i]] .. [class : "cite"]]) .. [class : "chips"]]]) .. (if (m report = "") [[], [report-card [s, m]]]) .. (if (m apply = "") [[], [proposal [s, m]]]) .. [back, acks], more]
#a-thread-as-talk : "a thread's messages in turns: a line for each new day, New before the first the reader hadn't seen (when they had seen some), a person's messages one after another the same day as one turn, and a record's live card once, with the last talk, app's reply or proposal naming it"
carded : [m t | if (m kind = "talk" or (m kind = "reply") or (m kind = "undone") or (m kind = "proposal")) [(ids-in (m text) .. (m cites)) unique keep [i | i != t], []]]
fresh-of : [s t | f : s fresh get t, if (f = none) [in-thread [s, t] count, f]]
talk :
  s t |
  ms : in-thread [s, t] keep [m | m kind != "pin" and (s find = "" or (found-in [m, s find]))]
  from : if (s find = "") [fresh-of [s, t], 0]
  ms count times [k |
    m : ms k
    p : if (k = 1) [none, ms (k - 1)]
    day : day-of (m at)
    newday : p = none or (day-of (p at) != day)
    unseen : k = (from + 1) and (from > 0)
    (if (newday) [[day-divider day], []]) .. (if (unseen) [[label "New" .. [class : "divider new", anchor : "new-{t}"]], []]) .. [message-box [s, m, p != none and (newday = false) and (unseen = false) and (p who = (m who)), carded [m, t] keep [i | (ms drop k) keep [x | carded [x, t] keep [j | j = i] count > 0] count = 0]]]
  ] fold [[], [a x | a .. x]]
#search : "a message found by what's searched: every word in its text, or its who"
found-in : [m q | ws : q small words, said : "{m text} {m who}" small, ws keep [w | said split w count > 1] count = (ws count)]
#mentions : "how many of a thread's messages the reader hasn't seen name them (@ and their name)"
mentions : [s t | if (s who = "") [0, in-thread [s, t] drop (seen-of [s, t]) keep [m | m text split "@{s who}" count > 1] count]]
#options : "what could come next while typing, each [what it shows, what it makes the line]: the apps after /; an app's commands after /rfi (those for no one record first, then a record's own); the ids that start with a word being typed; questions after ?; people after @"
options :
  s |
  d : s draft
  ws : d words
  c : if (d = "") ["", d split "" 1]
  tip : if (ws count = 0) ["", ws last]
  e : s menu typed
  c match
    "", []
    "/", if (s menu ids count > 0) [s menu ids each [i | ["{i 1}  {i 2}", "{drop-last-word d} {i 1} "]], if (s menu app = "" or (ws count < 2 and ((d split "" last) != " "))) [s apps keep [x | "/{x name}" starts-with (ws 1 small)] each [x | ["/{x name}", "/{x name} "]], ((s menu commands keep [x | x id = ""]) .. (s menu commands keep [x | x id != ""])) keep [x | said-as x starts-with e or (typed-as x starts-with e)] take 8 each [x | [said-as x, typed-as x]]]]
    "?", ["how many RFIs are late", "show me all resources named Steve", "what's open on the punch list"] each [q | ["? {q}", "? {q}"]]
    any, if (tip starts-with "@") [s people keep [p | "@{p name small}" starts-with (tip small)] take 6 each [p | ["@{p name}", "{drop-last-word d} @{p name} "]], []]
#hints : "a small menu over the box while typing (the options), the first what Tab takes"
hints : [s | os : options s, if (os count = 0) [nothing, column (os count times [k | button [os k 1, [on : "complete", text : os k 2]] .. [hint : if (k = 1) ["Tab", ""]]]) .. [class : "menu"]]]
drop-last-word : [d | ws : d words, ws take (ws count - 1) join " "]
#the-box : "the box to write in (it grows), the menu over it while typing, what's attached, and under it / and ? to start a command or a question, Photo, Place and Send"
composer :
  s |
  attached : if (s photo = "" and (s place = "")) [nothing, row ((if (s photo = "") [[], [image [s photo, "The photo to send"]]]) .. (if (s place = "") [[], [chip "at {s place}"]]) .. [button ["Take off", [on : "unphoto"]]])]
  column [hints s, attached, text-area [text : s draft, on : [on : "draft"], hint : "Message, / for an app, ? to ask", live : true, enter : [on : "send"], tab : [on : "tab"], up : [on : "up"]], row [button ["/", [on : "complete", text : "/"]] .. [hint : "Run an app's action"], button ["?", [on : "complete", text : "? "]] .. [hint : "Ask the assistant"], ask ["Photo", "photo", [on : "photo"]], ask ["Place", "place", [on : "place"]], button ["Send", [on : "send"]] .. [class : "send"]] .. [class : "write-tools"]] .. [class : "composer"]
#a-conversation : "a thread as it reads: its top line, its record's live card, its pinned report, a jump to what's new, its messages in turns (the newest kept in view), and the box"
conversation :
  s t top write |
  ms : in-thread [s, t]
  from : fresh-of [s, t]
  pins : ms keep [m | m kind = "pin"]
  column
    top .. [class : "top-line"]
    card [s, t]
    if (pins count = 0) [nothing, column [label "Pinned", report-card [s, pins last]]]
    if (from > 0 and (from < (ms count))) [pill ["↑ {ms count - from} new", "new-{t}"], nothing]
    if (s find != "" and (t = (here s))) [row [label "{in-thread [s, t] keep [m | found-in [m, s find]] count} found for {s find}" .. [class : "quiet"], button ["Clear", [on : "find", text : ""]]], nothing]
    column (talk [s, t]) .. [class : "talk", follow : t]
    if (ms count = 0) [para "No messages yet. Say something, or start with / for an app or ? to ask." .. [class : "quiet"], nothing]
    write
#side-list : "the threads: today and the project in view, then its channel and every record's thread with talk, the newest first, each with how many are new"
side-list :
  s all |
  k : channels s count
  item : [x | n : unread [s, x], m : mentions [s, x], row [button [if (is-channel [s, x]) ["# {thread-title [s, x]}", thread-title [s, x]], [on : "thread", id : x]] .. [active : x = (s thread)], if (m = 0) [nothing, chip "@{m}" .. [class : "unread mention", hint : "Mentions you"]], if (n = 0) [nothing, chip "{n}" .. [class : "unread"]]] .. [class : if (n = 0) ["thread", "thread new"]]]
  column ([row [heading "PULSE", today-label (s today), button ["Close", [on : "threads"]] .. [class : "phone"]], project-pick (s view), label "Channels" .. [class : "section"]] .. (all take k each item) .. (if (all count > k) [[label "Threads" .. [class : "section"]], []]) .. (all drop k each item))

#summary : "the project's talk, for the project's home: its threads and how many messages are new to the reader"
summary : [s | all : threads s, [[all count, if (all count = 1) ["thread", "threads"]], [all fold [0, [n x | n + (unread [s, x])]], "new"]]]

draw :
  s |
  c : here s
  t : s thread
  open : t != c and (t != "")
  all : threads s
  waiting : all fold [0, [n x | n + (unread [s, x])]]
  main : conversation [s, c, row [button [if (waiting = 0) ["Threads", "Threads ({waiting})"], [on : "threads"]] .. [class : "phone"], heading (if (c = (channel s)) [thread-title [s, c], "# {thread-title [s, c]}"]), text-box [text : s find, on : [on : "find"], hint : "Search", kind : "search", live : true] .. [class : "find"]], if (open) [nothing, composer s]]
  sides [side-list [s, all], main, if (open) [conversation [s, t, row [button ["‹ Back", [on : "thread", id : c]] .. [hint : "Back to the channel"], heading (thread-title [s, t])], composer s], nothing], s list]

#tests-run-the-pieces : "the words read from a message, the assistant's plain answers over CORE's RFIs, the owner's four messages building a report on CORE's people, and a thread drawn in turns (days, New, one person's messages as one turn)"
tests :
  (s : start .. [apps := [[name : "rfi"], [name : "issues"], [name : "change-orders"]]], [app-of [s, "RFI"], app-of [s, "issue"], app-of [s, "pco"], app-of [s, "nope"]]) = ["rfi", "issues", "change-orders", ""]
  [lead ["/rfi raise", "/rfi rfi-004"], unique-last ["/a", "/b", "/a"], found-in [[text : "Crane lift at 10", who : "Ann Lee"], "crane ann"]] = ["/rfi r", ["/b", "/a"], true]
  (s : start .. [apps := [[name : "rfi"], [name : "risks"], [name : "issues"]], draft := "/r"], options s each [o | o 1]) = ["/rfi", "/risks"]
  (s : start .. [messages := [[id : "m1", who : "", kind : "command", text : "/x", thread : "t"], [id : "m2", who : "", kind : "question", text : "? y", thread : "t"]]], [(recall [s, 1]) draft, (recall [recall [s, 1], 1]) draft, (recall [recall [recall [s, 1], 1], -1]) draft]) = ["? y", "/x", "? y"]
  ids-in "See rfi-004, and potential-change-06." = ["rfi-004", "potential-change-06"]
  [kind-of "rfi-004", kind-of "potential-change-06", kind-of "organization-05", kind-of "punch-08", kind-of "ALL"] = ["rfis", "changes", "orgs", "punch", ""]
  [kind-in (plain "how many RFIs are late?"), kind-in (plain "all resources named Steve")] = ["rfis", "contacts"]
  (t : table [new-report [plain "how many RFIs are late", in-view [examples, view-for-tests]], in-view [examples, view-for-tests], [], "Project manager", "2027-04-19"], t ids) = ["rfi-004"]
  (r1 : new-report [plain "show me all resources named Steve", people-for-tests], t : table [r1, people-for-tests, orgs-for-tests, "Project manager", "2027-04-19"], [t cols, t rows]) = [["name", "company", "role", "email", "phone", "last contact"], [["Steve Novak", "Keel Shoring", "Site superintendent", "s.novak@example.com", "905-555-0117", "15APR2027"]]]
  (r1 : new-report [plain "show me all resources named Steve", people-for-tests], r2 : follow [r1, plain "less detail", people-for-tests], t : table [r2, people-for-tests, orgs-for-tests, "Project manager", "2027-04-19"], [t cols, t line]) = [["name", "company", "phone"], "Contacts where first name is Steve · name, company, phone · 1 found"]
  (r2 : follow [new-report [plain "show me all resources named Steve", people-for-tests], plain "less detail", people-for-tests], r3 : follow [r2, plain "add DOB", people-for-tests], t : table [r3, people-for-tests, orgs-for-tests, "Project manager", "2027-04-19"], [r3 columns, t cols, t hidden]) = [["name", "org", "phone", "born"], ["name", "company", "phone"], ["DOB"]]
  (r3 : follow [follow [new-report [plain "show me all resources named Steve", people-for-tests], plain "less detail", people-for-tests], plain "add DOB", people-for-tests], t : table [r3, people-for-tests, orgs-for-tests, "Human resources", "2027-04-19"], t rows) = [["Steve Novak", "Keel Shoring", "905-555-0117", "02JUN1979"]]
  (r4 : follow [follow [follow [new-report [plain "show me all resources named Steve", people-for-tests], plain "less detail", people-for-tests], plain "add DOB", people-for-tests], plain "show Stephens too", people-for-tests], t : table [r4, people-for-tests, orgs-for-tests, "Project manager", "2027-04-19"], [t rows each [r | r 1], t matched, t line]) = [["Steve Novak", "Stephen Osei", "Steven Park"], ["Steve", "Stephen", "Steven"], "Contacts where first name is Steve or Stephen or Steven or Stevie · name, company, phone · 3 found"]
  follow [new-report [plain "show me all resources named Steve", people-for-tests], plain "what is this", people-for-tests] = none
  csv-of [cols : ["name", "note"], rows : [["A", "say \"hi\""]]] = "\"name\",\"note\"\n\"A\",\"say \"\"hi\"\"\""
  (s : start .. [messages := [[id : "message-001", thread : "rfi-004", project : "", kind : "talk", text : "a"], [id : "message-002", thread : "rfi-004", project : "", kind : "talk", text : "b"]], view := view-for-tests], [unread [s, "rfi-004"], threads s]) = [2, ["riverside-tower-site-offices", "rfi-004"]]
  (draw (start .. [view := view-for-tests, thread := "riverside-tower-site-offices"])) class = "sides"
  [avatar "steve novak" text, avatar "" text, (day-divider "2027-04-19") text] = ["SN", "·", "19APR2027"]
  (mk : [i a x | [id : i, thread : "t", project : "", who : "Ann Lee", at : a, text : x, kind : "talk", photo : "", place : "", cites : [], apply : "", report : "", base : "", reply-to : ""]], s : start .. [view := view-for-tests, messages := [mk ["m1", "2027-04-18 09:00", "a"], mk ["m2", "2027-04-19 09:00", "b"], mk ["m3", "2027-04-19 09:05", "c"]], fresh := [t : 1]], talk [s, "t"] each [v | v class]) = ["divider", "message", "divider", "divider new", "message", "message more"]
