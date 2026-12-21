#note : "Views: what a page's draw gives back. Each is a cell with a tag (and its kids as parts); the tab turns it into the page's elements, and sends back the on of whatever is pressed or typed into, as the page's next event."
column : [kids | [tag : "column"] .. kids]
row : [kids | [tag : "row"] .. kids]
#split-panes : "split kids: panes side by side on a wide screen, the line after the first dragged to share the width (kept in this browser); on a phone the page shows one at a time (its own choice, as segments). Example: split [column [], column []] tag gives \"split\""
split : [kids | [tag : "split"] .. kids]
heading : [t | [tag : "heading", text : t]]
#para-paragraphs : "prose: a blank line starts a paragraph"
para : [t | [tag : "para", text : t]]
label : [t | [tag : "label", text : t]]
chip : [t | [tag : "chip", text : t]]
#button-key : "a button's key (as button [\"Save\", [on : \"save\"]] .. [key : \"Mod-s\"]): the shortcut that presses it, shown beside its words on a wide screen; Mod is ⌘ on a Mac, Ctrl elsewhere; Escape, Enter and letters as written"
button : [t on | [tag : "button", text : t, on : on]]
#code-edit-fields : "text, key, on, rest, values, errors, stale, words, names, caret, jump: a page's code to type into, one surface with a gutter (line numbers, a dot on a line with a mistake). text shows when key changes (another page); on comes back with text as typed, rest when typing pauses; values ([line, text]) as quiet text at each line's end, dimmed when stale; errors ([line, message]) underlined at the spot with the message and its one-tap fix; words for completion and colour, names (every name the page makes) to mark a name nothing makes; caret comes back with line when the caret moves to another line; jump [line, n] puts the caret on a line (a new n each time); keys: a page's own row of keys on a phone's keyboard; wrap: lines fold at the zone's edge and a note is drawn as prose (the IDE's)"
code-edit : [c | [tag : "code-edit"] .. c]
#code-view-fields : "text, line, values: code shown in colour"
code-view : [c | [tag : "code-view"] .. c]
#block-view-fields : "tree (the host's blocks gives it), on, values and errors (the cell's lines with a value or a mistake), words (what's in reach, for its palette), peeked (what steps it asked about give), note (the last refusal): a cell as blocks to tap, fold, inspect and drag"
block-view : [c | [tag : "blocks"] .. c]
#frame-events : "another page's view: its events come back inside on"
frame : [on v | [tag : "frame", on : on, v]]
nothing : [tag : "nothing"]
#text-box-fields : "text, on, hint (what it's for), kind (\"date\" for a date, kept as 2026-12-05; \"number\" for a count, a phone's number keys; \"signed\" for a number that may be less than 0, the plain keyboard, as no phone's number pad is sure to have a minus key): a line people type into; on comes back with text when they're done"
text-box : [c | [tag : "text-box"] .. c]
#dock-kids : "controls kept at the bottom of a phone's screen, in thumb reach, as the page scrolls under them (a message being written, Apply and Discard): a box of its kids. Example: dock [button [\"Send\", [on : \"send\"]]] class gives box dock"
dock : [kids | [tag : "column", class : "box dock"] .. kids]
#top-bar-kids : "top-bar kids: a tool's compact bar along the top (an editor's page, version, Run, History, Save), one line kept in view as the page scrolls; a kid with class wide is left out on a phone. Example: top-bar [label \"x\"] class gives \"top-bar\""
top-bar : [kids | row kids .. [class : "top-bar"]]
#menu-fields : "menu [button, open, kids]: a button that opens a short list over what's under it (a page switcher, a page's history), the button lit while it's open; the page closes it (a Close button with key Escape). Example: menu [button [\"Pages\", [on : \"pages\"]], false, []] count gives 1"
menu : [b open kids | column ([b .. [active : open]] .. (if (open) [[column kids .. [class : "pop"]], []])) .. [class : "pop-menu"]]
#segments-fields : "segments [options, chosen, on]: a segmented control, one of a few things shown at a time (Code, Preview, Blocks on a phone): a button for each option, each [value, what it says], the chosen one lit; pressing one sends on with is : its value. Example: segments [[[\"code\", \"Code\"]], \"code\", [on : \"show\"]] 1 on is gives \"code\""
segments : [options chosen on | row (options each [o | button [o 2, on .. [is : o 1]] .. [active : (chosen = (o 1))]]) .. [class : "segments"]]
#box-kids : "an app's record or form, framed: its kids one under another"
box : [kids | [tag : "column", class : "box"] .. kids]
#output-shape : "a value as the host describes it: a number, text, a table or a tree"
output : [o | [tag : "output", out : o]]
#due-chip : "due-chip [date, late]: a chip with the due date shown DDMMMYYYY, marked late (red) when late is true"
due-chip : [iso late | chip "due {iso ddmmmyyyy}" .. [class : (if (late) ["late", ""])]]
#late-chip : "a chip saying late (red) when late is true; nothing otherwise"
late-chip : [late | if (late) [chip "late" .. [class : "late"], nothing]]
#choices-fields : "choices [name, options, chosen, on]: a label, then a button for each option with the chosen one lit; pressing one sends on with is : the option (an app's filter)"
choices : [name options chosen on | row ([label name] .. (options each [x | button [x, on .. [is : x]] .. [active : (chosen = x)]]))]
#today-label : "today-label date: the app's today, quiet text beside its heading (the demonstration's today, or the day looked back to), shown DDMMMYYYY. Example: today-label \"2027-04-19\" text gives \"today 19APR2027\""
today-label : [d | label "today {d ddmmmyyyy}" .. [class : "quiet today"]]
#counts-fields : "counts [title, open, late, today]: an app's top line: its heading, a chip saying what's open (none when \"\"), how many are late (red; nothing when none are), and today (today-label)"
counts : [t open late today | row [heading t, if (open = "") [nothing, chip open], if (late > 0) [chip "{late} late" .. [class : "late"], nothing], today-label today]]
#short-money : "short-money n: an amount as a phone reads it at a glance, $1.9M, $27K, $6.4K or $800 (the owner, 18DEC2026: money short; a record's own page keeps the exact amount). Example: short-money 1930000 gives \"$1.9M\""
short-money : [n | a : (n max (0 - n)), "{if (n < 0) ["-", ""]}${if (a >= 999500000) ["{a / 100000000 + 0.5 floor / 10}B", if (a >= 999500) ["{a / 100000 + 0.5 floor / 10}M", if (a >= 9950) ["{a / 1000 + 0.5 floor}K", if (a >= 1000) ["{a / 100 + 0.5 floor / 10}K", "{a + 0.5 floor}"]]]]}"]
#counted : "counted [n, words]: n and its words for a chip, or \"\" when n is 0, so no chip says 0 (the owner, 18DEC2026). Example: counted [0, \"open\"] gives \"\""
counted : [n words | if (n = 0) ["", "{n} {words}"]]
#folds-fields : "folds [open, form, set, filters]: one row with an Add button and a Filter button (saying how many filters are set), and under it the form or the filters, whichever is open (open is \"add\", \"filter\" or \"\", kept in the page's state); a button sends [on : \"open\", is : …], and pressing the open one closes it. On a phone the first screen is then the counts and the items"
folds : [open form set filters | column [row [button ["Add", [on : "open", is : (if (open = "add") ["", "add"])]] .. [active : (open = "add")], button [if (set = 0) ["Filter", "Filter ({set})"], [on : "open", is : (if (open = "filter") ["", "filter"])]] .. [active : (open = "filter")]], open match ["add", form, "filter", filters, any, nothing]]]
#ball-chip : "ball-chip who: a chip saying who has to act next (the ball in court), as with Brant Structural; nothing when nobody has to"
ball-chip : [who | if (who = "") [nothing, chip "with {who}"]]
#pick-fields : "pick [name, options, chosen, on]: a label and a drop-down of options, each [value, what it says], the chosen one showing; choosing one sends on with is : its value"
pick : [name options chosen on | row [label name, [tag : "pick", options : options, chosen : chosen, on : on, hint : name]]]
#project-pick : "project-pick view: nothing, now the frame's picker at the top is the one way to choose the project in view (the owner, 18DEC2026: no duplicate components); a page's call goes when the page is next touched. Example: project-pick [project : \"harbour-island\", projects : [], portfolios : []] tag gives \"nothing\""
project-pick : [v | nothing]
#bar-fields : "bar [from, to, float, p50, p80, today, critical]: one line of a Gantt in 40 places, each a stretch of the schedule (the page works out the places, 1 to 40): · outside it, ▇ from its start to its finish (◆ at from for a milestone: to before from), ░ for its float after, ▒ where the runs finish it after that, from half of them (p50) to four in five (p80; 0: no runs yet), │ at today (0: not shown), unless the activity itself is there; a critical one is drawn in red (class critical), never green. (bar [3, 6, 2, 0, 9, 1, false] reads │·▇▇▇▇░░▒▒ then 31 ·)"
bar : [a b fl p50 p80 now crit | label (40 times [i | if (b < a and (i = a)) ["◆", if (i >= a and (i <= b)) ["▇", if (i = now) ["│", if (i > b and (i <= (b + fl))) ["░", if (i > b and (i >= p50) and (i <= p80)) ["▒", "·"]]]]]] fold ["", [t c | t .. c]]) .. [class : (if (crit) ["bar critical", "bar"])]]
#said : "said event: what a text box (its text) or a choice or pick (its is) sent, so one update case takes either"
said : [e | t : (e get "text"), if (t = none) [e get "is", t]]
#field-edit-fields : "field-edit [label, value, on, kind]: a record's field changed in place (CORE's drawer): its label, and a text box holding the value as text (none as empty), the label its hint; on comes back with text when it's changed; kind as a text box's"
field-edit : [l v on kind | row [label l, text-box [text : "{v else ""}", on : on, hint : l, kind : kind]]]
#record-line-fields : "record-line [r, on]: one line for a record another names: its id (a button sending on, unless on is nothing), its title (or name) and its status"
record-line : [r on | t : (r get "title"), n : (r get "name"), st : (r get "status"), row [if (on = nothing) [label (r id), button [r id, on]], label (if (t = none or (t = "")) [n else "", t]), if (st = none or (st = "")) [nothing, chip st]]]
#links-both-ways-fields : "links-both-ways [to, from, opens, off]: CORE's every link shown both ways: Links to (the records this one names, ring 3's links-to) and Linked from (those naming it, linked-from), each a record-line; opens r gives the event that opens r here, or nothing; off r the event that takes the link off (a Take off button), or nothing for a link this record doesn't hold itself"
links-both-ways : [to from opens off | column ([label "Links to"] .. (if (to count = 0) [[para "Nothing yet." .. [class : "quiet"]], to each [x | (record-line [x, opens x]) .. (o : off x, if (o = nothing) [[], [button ["Take off", o]]])]]) .. [label "Linked from"] .. (if (from count = 0) [[para "Nothing links here." .. [class : "quiet"]], from each [x | record-line [x, opens x]]]))]
#links-box-fields : "links-box [record, all, typed, opens]: a record's links both ways (links-both-ways, a Take off on each of its own) and a box to type an id into with Link. It sends [on : \"link-text\", text], [on : \"link\", id] and [on : \"take-off\", id, link]; opens x gives what tapping a linked record sends, or nothing. Example: (links-box [[id : \"a\", links : \"b\"], [[id : \"b\"]], \"\", [x | nothing]]) tag gives column"
links-box : [record all typed opens | box [links-both-ways [links-to [all, record], linked-from [all, record id], opens, [x | if (x id is-in (own-links record)) [[on : "take-off", id : record id, link : x id], nothing]]], row [text-box [text : typed, on : [on : "link-text"], hint : "Link to an id"], button ["Link", [on : "link", id : record id]]]]]
#delete-ask-fields : "delete-ask [id, asking]: a quiet Delete button that asks once before it does it: pressed, it sends [on : \"open\", is : \"delete\", id] (the id for a page that lists several, each with its own Delete); while asking, Delete id? with Delete (sends [on : \"delete\", id]) and Keep. Example: (delete-ask [\"rfi-004\", true]) 1 text gives Delete rfi-004?"
delete-ask : [id asking | if (asking) [row [label "Delete {id}?", button ["Delete", [on : "delete", id : id]], button ["Keep", [on : "open", is : ""]] .. [key : "Escape"]], row [button ["Delete", [on : "open", is : "delete", id : id]]]]]
#column-menu-fields : "column-menu [columns, hidden, open]: a Columns button that opens a short list of a sheet's columns (each [field, label]; a locked one isn't listed), each a toggle lit while it's shown; pressing one sends [on : \"columns\", is : the fields hidden after it] (the tab keeps it for the app, in this browser, and gives it back as the begin event's columns). Example: (m : column-menu [[[field : \"id\", lock : true], [field : \"due\", label : \"Due\"]], [\"due\"], true], [m 2 1 text, m 2 1 get \"active\", m 2 1 on is]) gives [\"Due\", false, []]"
column-menu : [columns hidden open | toggled : [f | if (f is-in hidden) [hidden keep [h | h != f], hidden .. [f]]], menu [button ["Columns", [on : "open", is : (if (open) ["", "columns"])]], open, (columns keep [c | c get "field" != none and (c get "lock" != true)] each [c | button [c label, [on : "columns", is : toggled (c field)]] .. [active : (c field is-in hidden = false)]]) .. [button ["Done", [on : "open", is : ""]] .. [key : "Escape"]]]]
#columns-shown : "columns-shown [columns, hidden]: a sheet's columns less the hidden ones (a locked one, or one worked out with no field, always stays). Example: columns-shown [[[field : \"id\", lock : true], [field : \"due\"], [label : \"Late\"]], [\"id\", \"due\"]] count gives 2"
columns-shown : [columns hidden | columns keep [c | c get "field" = none or (c get "lock" = true) or (c field is-in hidden = false)]]
#history-view-fields : "history-view entries: ring 3's history-of, newest first, a line each: when, who, and what changed (CORE's drawer's History)"
history-view : [hs | column ([label "History"] .. (hs each [h | para "{h when}{if (h who = "") ["", ", {h who}"]}: {h what join "; "}" .. [class : "quiet"]]))]
#image : "image [src, alt]: a picture (a photo taken in the field, kept as a data address), fitted to the width"
image : [src alt | [tag : "image", src : src, hint : alt]]
#link-fields : "link [go, kids]: its kids as one thing to tap that opens another page (go: its address), as a link does: a project home's tile, what the quick switcher found"
link : [go kids | [tag : "link", go : go] .. kids]
#tile-fields : "tile [title, figures, go, chart]: one tool on a project's home (Basecamp's): its name, then its few figures now, each [value, words] (late : true makes it red), the values right-aligned in figures of one width, then its chart under them when its page draws one (a view; nothing, the default, draws none); the whole tile opens the tool. Example: (tile [\"RFIs\", [[4, \"open\"], [1, \"late\", late : true]], \"rfi.html\"]) 2 class gives \"figs\""
tile : [t figs go chart : nothing | link [go, [label t, column (figs fold [[], [a f | c : (if (f get "late" = true and (f 1 != 0)) ["late", ""]), a .. [label "{f 1}" .. [class : "fig {c}"], label (f 2) .. [class : c]]]]) .. [class : "figs"]] .. (if (chart = nothing) [[], [column [chart] .. [class : "chart"]]])] .. [class : "tile"]]
#heights : "heights counts: each count as a bar's height for a spark, 1 to 8 against the biggest, 0 for none. Example: heights [0, 2, 4] gives [0, 5, 8]"
heights : [counts | top : (counts fold [0, [most one | most max one]]), counts each [one | if (one = 0) [0, one * 7 / top + 0.5 floor + 1]]]
#spark-chart : "spark-chart [heights, labels]: a small chart for the project's home's tile, drawn as the home draws the finish: one bar a height (0 to 8), then a quiet row of short labels naming the ends or the buckets; an empty spark saying Nothing yet when no bar has a height. Example: (spark-chart [[0, 8], [\"start\", \"end\"]]) 1 2 class gives \"b h8\""
spark-chart :
  bars labels |
  if (bars keep [bar | bar > 0] count = 0)
    column [row [] .. [class : "spark"], row [label "Nothing yet" .. [class : "quiet"]] .. [class : "quiet"]]
    column [row (bars each [bar | label "" .. [class : "b h{bar}"]]) .. [class : "spark"], row (labels each [words | label words .. [class : "quiet"]]) .. [class : "quiet"]]
#switcher-fields : "switcher [text, found]: the quick switcher, on every page (Slack's; Ctrl-K or ⌘-K, or Find at the top): a box to type into, then what's found as you type, each [what, id, title, go] a line that opens it; Enter opens the first, the arrow keys move between them, Escape closes it"
switcher : [t found | column ([text-box [text : t, on : [switch : "find"], hint : "Find a tool or record; / for commands", live : true]] .. (if (found count = 0) [[para (if (t = "") ["Type a few letters.", "Nothing found for {t}."]) .. [class : "quiet"]], found each [x | link [x go, [chip (x what), label (if (x what = "app") [x title, x id]), if (x what = "app" or (x title = "")) [nothing, label (x title) .. [class : "quiet"]]]] .. [class : "found"]]])) .. [class : "switcher"]]
#ask-fields : "ask [text, what, on]: a button that asks the phone for something and sends on with text: what \"photo\" (the camera or a picture, made small, as a data address) or \"place\" (where the phone is: latitude, longitude and how sure, ±8 m), or \"print\" (the browser's print), or \"copy\" (the node's copy field, a text, put on the clipboard: on comes back with text copied)"
ask : [t what on | [tag : "ask", text : t, ask : what, on : on]]
#controls : "controls view: what a person can press or type into in a view, in the order drawn: each button and text box as [kind, text, on, box] (a text box's text is its hint, box its kind: date, number…), so a page can send another app's update the very events that app's own buttons send (PULSE's / commands). Example: controls (row [text-box [text : \"\", on : [on : \"a\"], hint : \"Answer\"], button [\"Answer\", [on : \"b\"]]]) each [c | c text] gives [\"Answer\", \"Answer\"]"
controls : [v |
  t : (v get "tag")
  said : [f | x : (v get f), x else ""]
  mine : (if (t = "button" or (t = "text-box")) [[[kind : t, text : said (if (t = "button") ["text", "hint"]), on : v on, box : said "kind"]], []])
  if (t = none) [[], mine .. (v count times [i | controls (v i)] fold [[], [a x | a .. x]])]
]
#months : "months view: each month calendar drawn in a view (month-view's nodes), in the order drawn, so a page can gather another app's dated records with that app's own date field, marks and event for moving one (TODAY's calendar). Example: (months (column [para \"x\", month-view [records : [[id : \"a\", title : \"Pour\", due : \"2027-04-26\"]], date : \"due\", today : \"2027-04-19\", on : [on : \"set\"]]])) 1 part gives due"
months : [v | t : (v get "tag"), if (t = none) [[], if (t = "month") [[v], v count times [i | months (v i)] fold [[], [a x | a .. x]]]]]
#time-bar-fields : "time-bar t: the time machine with every app (decisions 94 and 144), drawn by the host from the change log, its events the host's. t: back (the day looked back to, or \"\"), at and days (the slider's place and its end, yesterday, in days from the log's first day), mine (the last change you made on this visit, [] when none: undo, whether it was an undo; when, as \"at 14:05\"; say, the page's own plain words for it or \"\"), open (the changes listed), changes (each [id, before, after, who], those since the day looked back to) and more (how many more). Looking back: one slim line, As of the day (tapped, the calendar again; the one date control, the owner, 18DEC2026), how many changes since (tapped, a small popup of sentences with ×) and Back to today; else, after a change you made, one short line: Saved at 14:05 (Undone at 14:05 after an Undo), or the page's own plain words, and Undo; else nothing"
text-of-say : [t | x : (t mine get "say"), x else ""]
time-bar : [t |
  n : (t changes count + (t more))
  said : [c | para (change-said c) .. [class : "quiet"]]
  since : (if (n = 0) [label "No changes" .. [class : "quiet"], button [if (n = 1) ["1 change", "{n} changes"], [on : "list"]] .. [active : (t open), class : "quiet", hint : "What changed since that day"]])
  if (t back != "")
    column ([row [label "As of {t back ddmmmyyyy}" .. [class : "today", hint : "Pick another day to look back to"], since, button ["Back to today", [on : "now"]]]] .. (if (t open and (n > 0)) [[column ([row [label "Changes since {t back ddmmmyyyy}" .. [class : "key"], button ["×", [on : "list"]] .. [class : "shut", hint : "Close"]]] .. (t changes each said) .. (if (t more > 0) [[para "and {t more} more" .. [class : "quiet"]], []])) .. [class : "since-pop"]], []])) .. [class : "time back"]
    if (t mine get "when" = none) [nothing, row [label (if (text-of-say t != "") [text-of-say t, "{if (t mine undo) ["Undone", "Saved"]} {t mine when}"]), button ["Undo", [on : "undo"]]] .. [class : "time"]]
]
#commands : "commands [name, page, s0, opens]: what another app can do, found from its own page (decision 85), never listed by hand: the app called name, its page (the host's \"rfi\" app) from s0, its state once begun (the host's \"rfi\" begun-with e), drawn after each list of events in opens ([[]]: its first screen; PULSE adds one with its Add form open); each action a button that isn't a choice (a choice's on says is) nor a record's own number, as [app (name), text, id (the record it's for, or \"\"), on, opens (the events that draw it), needs (the text boxes and choices drawn since the button before it)], each once"
command-id : [c | i : (c on get "id"), i else ""]
is-choice : [c | c kind = "button" and (c on get "is" != none) and (c on on != "open")]
is-action : [c | c kind = "button" and (c on get "is" = none) and (c text != (command-id c))]
is-edge : [c | c kind = "button" and (is-choice c = false)]
acts-in : [name cs o | cs count times [k | k] keep [k | is-action (cs k)] each [k | j : ((k - 1) times [i | i] keep [i | is-edge (cs i)]), from : (if (j count = 0) [0, j last]), [app : name, text : (cs k text), id : command-id (cs k), on : (cs k on), opens : o, needs : (cs take (k - 1) drop from)]]]
once-each : [all | all fold [[], [kept c | if (kept keep [x | x text = (c text) and (x id = (c id))] count > 0) [kept, kept .. [c]]]]]
commands : [name a s0 opens |
  once-each (opens fold [[], [acc o | acc .. (acts-in [name, controls (a draw (o fold [s0, [st x | a update [st, x]]])), o])]])
]
#record-acts : "record-acts [name, page, s0, id]: what can be done next with one record at its app when the app's first screen is a calm list (a row a record, no buttons but its number): found as a person would, the record opened (the app sent show with its id, as its row does), then each button there that opens choices (its on is open) pressed. Only what is drawn before the record's own fields (a field changed in place sends set): its next step, not its fields and links. Each as commands gives them, for that id, each once"
record-acts : [name a s0 id |
  o : [[on : "show", id : id]]
  seen : [oo | cs : controls (a draw (oo fold [s0, [st x | a update [st, x]]])), n : (cs count times [k | k] keep [k | cs k on get "on" = "set"]), if (n count = 0) [cs, cs take (n 1 - 1)]]
  folds : (seen o keep [c | c kind = "button" and (c on get "on" = "open")] each [c | o .. [c on]])
  once-each (([o] .. folds) fold [[], [acc oo | acc .. (acts-in [name, seen oo, oo])]] keep [c | c id = id])
]
#act : "act [page, s0, command, fill]: a command done as a person would at that app: from s0, its page's state once begun (the host's \"rfi\" begun-with e), the events that draw the command, those that fill what it needs (fill: each text box's on with text, each choice's on), then the command's own; the app's state after (its note says what it did). Its saves are the app's own, in this turn"
act : [a s0 c fill | (c opens .. fill .. [c on]) fold [s0, [st x | a update [st, x]]]]
#record-view : "record-view [r, labels, today, all]: a record shown the same in every app: its id and title (or name) as a heading; its status, due date (late marked) and who has the ball as chips; then each field that says something under its label (labels: CORE's, as the host's \"rfis\" field-labels gives them; a field with no label isn't shown), dates as 19APR2027; the first four, or every one with all true"
record-view : [r labels today all |
  text : [f | v : (r get f), "{v else ""}"]
  shown : [f | text f ddmmmyyyy]
  top : ["id", "title", "name", "status", "due", "project", "court"]
  fs : (labels fields keep [f | f is-in (top) = false and (text f != "")])
  late : (text "due" != "" and (r is-late today))
  column ([heading "{r id} {if (text "title" = "") [text "name", text "title"]}", row [if (text "status" = "") [nothing, chip (r status)], if (text "due" = "") [nothing, due-chip [r due, late]], late-chip late, if (text "status" = "") [nothing, ball-chip (r ball)]]] .. ((if (all) [fs, fs take 4]) each [f | column [label (labels get f), para (shown f)] .. [class : "field"]]))
]
#swipe-fields : "swipe [left, right, tap, kids]: one thing at a time, the height of a phone's screen (TikTok's, without its tricks): its kids one under another; swiped sideways it sends left or right, tapped anywhere but a button or a box it sends tap (each an event)"
swipe : [l r t kids | [tag : "column", class : "swipe", left : l, right : r, tap : t] .. kids]
#thumbs : "thumbs kids: big buttons at the bottom of the screen, where a thumb reaches"
thumbs : [kids | row kids .. [class : "thumbs"]]
#sheet-fields : "sheet [records, columns, what, on]: what a grid and a board are drawn from. Each column a cell: field and label (a field changed in place), with kind (\"date\", shown DDMMMYYYY; \"number\", right-aligned) and options (a choice of those) as it needs, or lock : true (shown, never changed); face : true shows it on a board card's front (as an owner) beside the dates; or label and step, a formula (a step over the record, its value shown, never changed). Each record goes as its id and its cells, each [v : the value, s : as shown]. what is [one, many], as [\"RFI\", \"RFIs\"]; on is the app's own event for a field changed in place, sent with id, part (the field) and text; adds (when the app takes them) its event for rows pasted as new records, sent with rows, each a record of the fields pasted"
sheet : [c |
  blank : [x | x else ""]
  cols : (c columns each [k | f : (k get "step"), o : (k get "options"), [label : k label, field : blank (k get "field"), kind : blank (k get "kind"), options : (o else []), lock : (f != none or (k get "lock" = true)), face : (k get "face" = true)]])
  rows : (c records each [r | [id : r id, cells : (c columns each [k | f : (k get "step"), v : (if (f = none) [blank (r get (k field)), f r]), [v : v, s : (if (k get "kind" = "date" and (v != "")) [v ddmmmyyyy, "{v}"])]])]])
  [what : c what, on : c on, cols : cols, rows : rows, adds : (c get "adds" else none)]
]
#grid-fields : "grid sheet: records as a spreadsheet (sheet's fields). Tap a cell to change it (the app's own event: its rules apply, it's saved and logged); tap a column's header to sort by it; fill down, paste a block copied from a spreadsheet and copy out; a change to several records is shown first, to apply or cancel. A keyboard works it as a spreadsheet's does: arrows, Enter, Tab, typing replaces"
grid : [c | [tag : "grid"] .. (sheet c)]
#board-fields : "board sheet: records as cards in a column for each option of the field named (sheet's fields and field, as \"status\"); drag a card to another column to change it (the app's own event); tap a card for its back, every field, changed in place"
board : [c | [tag : "board", field : c field] .. (sheet c)]
#view-as : "view-as [chosen, ways]: the one small switcher between the ways an app's records can be shown, as segments in fixed words: list as List, grid as Sheet, board as Board, calendar as Calendar; the one chosen lit; sends [on : \"as\", is : …]. Example: view-as [\"grid\", [\"list\", \"grid\"]] 2 text gives Sheet"
#kept-as : "kept-as [state, begin]: the way a list is shown as it opens: the way it was last shown in this browser (the begin's as), when it opens as itself; its own otherwise (opened by another page, as TODAY does, or read again)"
kept-as : [s e | a : (e get "as" else ""), if (a = "" or ((e get "by" else "") != "") or ((e get "again" else false) = true)) [s as, a]]
view-as : [chosen ways | segments [ways each [way | [way, way match ["list", "List", "grid", "Sheet", "board", "Board", "calendar", "Calendar"]]], chosen, [on : "as"]]]
#shown-as : "shown-as [as, list, sheet]: an app's records the way chosen: as a grid, a board or a month (month-view: the sheet's records with its date and today) of the sheet, else the list view as it is"
shown-as : [as l c | as match ["grid", grid c, "board", board c, "calendar", month-view c, any, l]]
#month-view-fields : "month-view [records, date, today, on, facts-of]: records on a month's calendar by the date in the field named date, each shown by its title (else subject, what or name; its id on hover), late in red and done ones faded when given facts-of (the app's own word for what its filter reads of a record: open and late, as record-facts gives them), a month at a time (today's month first, today marked; the months before and after a tap away). A record dragged to another day, or tapped and then the day tapped, sends on with id, part (the field) and text (the day, as 2027-04-26): the app's own event, so its rules apply and the change goes through the loop. Example: (month-view [records : [[id : \"a\", title : \"Pour\", due : \"2027-04-26\"]], date : \"due\", today : \"2027-04-19\", on : [on : \"set\"]]) items 1 day gives 2027-04-26; with facts-of : [r | [open : true, late : true]] its items 1 late gives true"
month-view : [sheet | f : (sheet get "facts-of"), [tag : "month", today : sheet today, part : sheet date, on : sheet on, items : (sheet records each [record | said : (if (f = none) [none, f record]), [id : record id, day : "{record get (sheet date) else ""}", text : "{["title", "subject", "what", "name"] each [field | record get field else ""] find [said | "{said}" != ""] else ""}", late : (if (said = none) [false, said late = true]), done : (if (said = none) [false, said open = false])]])]]
#csv-export-fields : "csv-export [name, sheet]: a quiet CSV button that saves what a sheet holds (its records and columns, each cell as a grid shows it) as name.csv, for a spreadsheet. Example: (csv-export [\"rfis\", [records : [], columns : [[field : \"id\", label : \"RFI\"]], what : [\"RFI\", \"RFIs\"], on : [on : \"set\"]]]) file gives rfis.csv"
csv-export : [name table | [tag : "csv", text : "CSV", file : "{name}.csv", class : "v-button", hint : "Save these as a CSV file, for a spreadsheet"] .. (sheet table)]
#the-shared-list : "the shared list (decision 145): any kind's records drawn the same way: the filter bar (in a page's Filter fold, its parts read through record-facts), a line saying when it hides some, the view bar (the switcher, Columns and CSV) and a calm row a record; each kind keeps its own screen for one record"
#filter-bar-fields : "filter-bar [filter, choices, statuses, dated]: the one filter bar: a box to find by words, as they're typed, then a drop-down for each part with two or more choices (choices as filter-choices gives them) or one set: type, owner, area or work package, status (All statuses, Not closed, then the kind's statuses in their order; none when it has none), due (Any date, Late, Next 7 days, No date; when dated, true unless given) and who it's waiting on (With anyone, as a row says with Rui Costa). Each first option names it; each sends [on : \"filter\", part, is] (the box: text). Example: (filter-bar [no-filter, [type : [], owner : [[\"a\", \"Ann\"], [\"b\", \"Bo\"]], place : [], status : [], waiting : []], [\"Open\", \"Done\"]]) 1 keep [part | part tag != \"nothing\"] each [part | part hint] gives [\"Find\", \"Owner\", \"Status\", \"Due\"]"
filter-bar : [filter choices statuses dated : true |
  drop-down : [part words options | [tag : "pick", options : options, chosen : (filter get part else "any"), on : [on : "filter", part : part], hint : words]]
  offered : [part words first | found : (choices get part else []), if (found count > 1 or (filter get part else "any" != "any")) [drop-down [part, words, [["any", first]] .. found], nothing]]
  status : (if (statuses count = 0) [nothing, drop-down ["status", "Status", [["any", "All statuses"], ["open", "Not closed"]] .. (statuses each [one | [one, one]])]])
  due : (if (dated) [drop-down ["due", "Due", [["any", "Any date"], ["late", "Late"], ["week", "Next 7 days"], ["none", "No date"]]], nothing])
  box [row [text-box [text : (filter get "find" else ""), on : [on : "filter", part : "find"], hint : "Find", live : true], offered ["type", "Type", "Any type"], offered ["owner", "Owner", "Anyone"], offered ["place", "Area or work package", "Any area"], status, due, offered ["waiting", "Waiting on", "With anyone"]] .. [class : "filters"]]
]
#shown-line-fields : "shown-line [seen, all]: one quiet line under a list's Filter, drawn only when the filter hides some records: how many of them are shown, and Show all (it sends [on : \"unfilter\", is : \"all\"], a choice, so no other app takes it for something to do). Example: [(shown-line [[1], [1, 2]]) each [part | part text], (shown-line [[1], [1]]) tag] gives [[\"1 of 2 shown\", \"Show all\"], \"nothing\"]"
shown-line : [seen all | if (seen count < (all count)) [row [label "{seen count} of {all count} shown", button ["Show all", [on : "unfilter", is : "all"]]] .. [class : "quiet"], nothing]]
#view-bar-fields : "view-bar [as, ways, table, hidden, open, name]: what sits over every list: the switcher (view-as) between the ways, Columns while it's a sheet or a board (column-menu: table's columns, hidden, open), and CSV (the columns shown, saved as name.csv). table is the list's sheet with every column. Example: (view-bar [\"list\", [\"list\", \"grid\"], [records : [], columns : [[field : \"id\", label : \"Id\", lock : true]], what : [\"Issue\", \"Issues\"], on : [on : \"set\"]], [], false, \"issues\"]) each [part | part tag] gives [\"row\", \"nothing\", \"csv\"]"
view-bar : [as ways table hidden open name | row [view-as [as, ways], if (as = "grid" or (as = "board")) [column-menu [table columns, hidden, open], nothing], csv-export [name, table .. [columns := columns-shown [table columns, hidden]]]]]
#record-row-fields : "record-row [r, today, opens, more, acts]: a record of any kind in a list, one calm row (the RFI log's): its id (a button sending opens; a link when opens has go, an address), its title (else name or summary), its status, one due chip (the date due-field names, late said and red), who has the ball (a record with a status), the kind's own chips (more), then the kind's buttons (acts, each carrying the id) in a row of their own; a field it lacks is left out. Example: (record-row [[id : \"action-01\", title : \"Redesign the stair\", status : \"Open\", owner : \"Marc Tremblay\", due : \"2027-04-12\"], \"2027-04-19\", [on : \"show\", id : \"action-01\"], [], []]) each [part | part get \"text\"] gives [\"action-01\", \"Redesign the stair\", \"Open\", \"due 12APR2027, late\", \"with Marc Tremblay\"]"
record-row : [r today opens more acts |
  facts : record-facts ["", r, today]
  record-id : "{r get "id" else ""}"
  called : (["title", "name", "summary"] each [field | "{r get field else ""}"] find [said | said != ""] else "")
  due : (if (facts due = "") [nothing, chip "due {facts due ddmmmyyyy}{if (facts late) [", late", ""]}" .. [class : (if (facts late) ["late", ""])]])
  row ([if (opens get "go" = none) [button [record-id, opens], link [opens go, [label record-id]]], label called, if (facts status = "") [nothing, chip (facts status)], due, ball-chip (facts waiting)] .. more .. (if (acts count = 0) [[], [row acts .. [class : "acts"]]])) .. [class : "box calm"]
]
#headline-fields : "headline figures: an app's few figures under its top line (1.0's headline numbers), each [value, words], as one quiet row in text inks, never green; a figure of 0 left out (the owner, 18DEC2026). Example: (headline [[3, \"placed\"], [1, \"safety\"]]) 1 text gives 3 placed"
headline : [figures | shown : (figures keep [figure | figure 1 is-in [0, "0", "$0", "$0.00"] = false]), if (shown count = 0) [nothing, row (shown each [figure | label "{figure 1} {figure 2}"]) .. [class : "headline"]]]
#holds-up-fields : "holds-up [kind, record, activities, kinds, waits]: the schedule's activities waiting on a record of that kind while it holds work (ring 3's holds-work and holds-through, through the links the records carry; kinds as holds-through's), a line each: its id, name and start, and what it holds it through; then, given PATH's waits (none before PATH has said), what waiting on it costs in PATH's own words (ring 3's wait-line, as PATH, the project home and TODAY print it); nothing when it holds none. Example: (holds-up [\"rfis\", [id : \"rfi-1\", status : \"Open\", links : \"a\"], [[id : \"a\", name : \"Stair\", start : \"2027-04-20\", wbs : \"\"]], [], none]) 2 text gives a Stair, starts 20APR2027"
holds-up : [kind record activities through waits |
  waiting : (activities keep [a | done : (a get "pct" else ""), done = "" or (done < 100)])
  held : (if (holds-work [kind, record]) [holds-through [record, waiting, through], []])
  item : (if (waits = none) [none, waits items find [i | i id = (record id)]])
  cost : (if (item = none) [[], [label "What waiting on it costs", para "{wait-line [item, waits] capitalized}." .. [class : "quiet"]]])
  if (held count = 0) [nothing, box ([label "Holds up"] .. (held each [h | activity : (waiting find [a | a id = (h id)]), para "{activity id} {activity name}, starts {activity start ddmmmyyyy}{if (h by count = 0) ["", " through {h by join ", "}"]}" .. [class : "quiet"]]) .. cost)]
]
#prose-box-fields : "prose-box [text, on, hint]: paragraphs people write (a blank line starts the next); on comes back with text when they're done"
prose-box : [c | [tag : "prose-box"] .. c]
#live-figures : "live-figures [items, open, on]: a report's live figures, a notebook's cells: each a button saying its label and value; pressing one sends on with is : its key, and under the row opens what it was worked out from (its rule, then each record it counted: the editor's why); pressing it again closes it. An item: key, label, value, rule, from. Example: live-figures [[[key : \"late\", label : \"Late\", value : \"1\", rule : \"past due\", from : [\"rfi-002\"]]], \"late\", [on : \"why\"]] 2 1 3 text gives \"rfi-002\""
live-figures : [fs open on | column ([row (fs each [f | button ["{f label}: {f value}", on .. [is : f key]] .. [active : (f key = open), class : "figure"]])] .. (fs keep [f | f key = open] each [f | column ([label "Worked out from", para (f rule) .. [class : "quiet"]] .. (f from each [x | para x .. [class : "quiet"]])) .. [class : "why"]]))]
#conversation : "Slack's and a chat's shapes, for any app that talks (PULSE, a record's thread, a meeting's minutes)"
#avatar : "avatar name: a round badge of the name's first letters (two at most), the same quiet grey for everyone: who said it, never a rank. Example: avatar \"steve novak\" text gives \"SN\""
avatar : [n | i : (n words take 2 each [w | w capitalized split "" 1] join ""), chip (if (i = "") ["·", i]) .. [class : "avatar"]]
#message-fields : "message [who, time, kids, more]: one message in a conversation: an avatar, who and the time (24-hour) over what was said (its kids, one under another); more true when it follows one by the same person the same day, drawn as part of that turn (no avatar or name; the time shows beside it on a wide screen)"
message : [who time kids more | row [if (more) [label time .. [class : "gutter"], avatar who], column ((if (more) [[], [row [label who, label time .. [class : "quiet"]] .. [class : "said-by"]]]) .. kids) .. [class : "said"]] .. [class : (if (more) ["message more", "message"])]]
#day-divider : "day-divider date: a thin line across a conversation with the day in its middle, shown DDMMMYYYY. Example: day-divider \"2027-04-19\" text gives \"19APR2027\""
day-divider : [d | label (d ddmmmyyyy) .. [class : "divider"]]
#prose-fields : "prose [text, links, marks]: well-set text to read (a blank line starts a paragraph; a new line is kept); each [word, on] in links (a record's id) a small chip in the text that sends its on; each text in marks (an @mention) highlighted"
prose : [t links marks | [tag : "para", class : "prose", text : t, links : links, marks : marks]]
#sides-fields : "sides [side, main, beside, open]: a page in up to three parts: a side (channels; a drawer on a phone, shown while open is true), the main part, and beside it another (a thread, a card's back; nothing for none), which goes over the main part on a phone. On a wide screen each scrolls on its own"
sides : [side main beside open | [tag : "row", class : "sides{if (open) [" open", ""]}{if (beside get "tag" = "nothing") ["", " beside"]}"] .. [column [side] .. [class : "side"], column [main] .. [class : "main"], column [beside] .. [class : "beside"]]]
#text-area-fields : "text-area [text, on, hint, live, enter]: text-box's fields, for writing more than a line (a message): it grows with what's typed; Enter sends on with the text and then enter, Shift and Enter starts a new line"
text-area : [c | [tag : "text-area"] .. c]
#monday-of : "monday-of date: the Monday of its week (on or before it), a date: where the home's weeks ahead, the weekly report, the pull-planning wall and the people on site by week all start. Example: [monday-of \"2027-04-21\", monday-of \"2027-04-19\", monday-of \"2027-04-25\"] gives [\"2027-04-19\", \"2027-04-19\", \"2027-04-19\"]"
monday-of : [date | n : (date day-number), n - (n + 3 mod 7) date]
#pill : "pill [text, to]: a small button floating at the top of what scrolls; pressing it scrolls to the part drawn with anchor : to (a jump to the first unread)"
pill : [t to | [tag : "button", class : "pill", text : t, jump : to]]
#follow : "a column with follow : k keeps its newest (last) part in view: when k changes (another thread) or a part is added (a new message)"
#gantt-fields : "gantt [rows, zoom, today, sel, on, tap, pinch]: a Gantt to drag, drawn by the host: each row an activity (id, name, start, finish, bstart and bfinish its baseline, late-finish, float, critical, milestone, pct, pushed and was (where it would start but for its logic), variance, after (each [id, \"fs\" or \"ss\"]), constraint, p50, p80, chance), bars over a date axis with today and the next three weeks marked; zoom day, week or month. A bar dragged sends on with id, part (\"move\", or \"end\" for its right end) and days (calendar days); a tap sends tap with id; a pinch sends pinch with is : the zoom. Example: gantt [rows : []] tag gives \"gantt\""
#gantt-to-look-at : "gantt also takes fixed (true: only to look at; no dragging, a tap opens the row's go, a page's address, else sends tap), head (the names column's heading; Activity when not given), zooms (the zooms a pinch steps through, farthest first; zoom quarter too) and, on a row, group (true: a heading row, no bar), marks (each [date, title, done]: a diamond on the bar, filled when done) and tip (its hover text)"
gantt : [c | [tag : "gantt"] .. c]
#wall-fields : "wall [trades, weeks, notes, picked, on, tap]: a pull-planning wall, drawn by the host: a row per trade, a column per week (each [k, its Monday]), each note (id, trade, week, text, days, constraint) a sticky; one dragged to another cell sends on with id, week and trade, a tap sends tap with id. Example: wall [notes : []] tag gives \"wall\""
wall : [c | [tag : "wall"] .. c]


#wbs-subtree-ids : "a WBS node and its descendants in the provided subset, once each, in hierarchy order"
wbs-subtree-ids : [nodes id | walk : [at seen | if (at is-in seen) [seen, nodes keep [n | n get "parent" = at] fold [seen .. [at], [so-far n | walk [n id, so-far]]]]], walk [id, []]]

#wbs-ancestor-closure : "retain only the WBS nodes addressed by scheduled work or hired equipment, and the ancestors of those nodes; match exact IDs, not name prefixes. No scan of unrelated descendants."
wbs-ancestor-closure : [nodes ids |
  gather : [wanted kept depth |
    if (wanted count = 0 or (depth >= (nodes count))) [kept,
      (key : "|{wanted join "|"}|", selected : (nodes keep [n | key includes "|{n id}|"]), seen : (kept .. selected each [n | n id]), parents : (selected each [n | n get "parent" else ""] keep [p | p != "" and (p is-in seen = false)] unique), gather [parents, kept .. selected, depth + 1])]
  ]
  gather [ids unique, [], 0]
]

#bounded-lists : "One shared bounded operational list: full sheet/board data stays intact. The list renders only the current page and gives an explicit extent at both ends."
page-list : [items requested limit | number : (requested max 1 min (((items count + limit - 1) / limit floor) max 1)), offset : ((number - 1) * limit), [rows : (items drop offset take limit), number : number, limit : limit, offset : offset, total : items count]]
page-nav : [p | if (p total <= (p limit)) [[], [row [if (p number > 1) [button ["Previous", [on : "page", is : (p number - 1)]], nothing], label "{p offset + 1}–{p offset + (p rows count)} of {p total}", if (p offset + (p rows count) < (p total)) [button ["Next", [on : "page", is : (p number + 1)]], nothing]] .. [class : "register-pages"]]]]

#hold-scope-refs : "Candidate reference IDs for exact host reads. Includes all activity IDs and their directly named WBS nodes; not their unrelated descendants."
hold-scope-refs : [acts | (acts each [a | a id]) .. (acts each [a | a get "wbs" else ""] keep [w | w != ""] unique)]
hold-extend-refs : [refs rows | refs .. (rows each [r | r id])]
#hold-candidate-sources : "Read only candidates for native open-items: unfinished activity/package IDs, components that build them, requirements citing them, then all holding kinds citing those IDs. Keep original kind/record order; open-items verifies exact links. near receives [kind, refs], so a host without a related query can return full records instead."
hold-candidate-sources : [acts near |
  active : (acts keep [a | a pct = "" or (a pct < 100)])
  refs : hold-scope-refs active
  cs : near ["components", refs]
  c-refs : hold-extend-refs [refs, cs]
  qs : near ["requirements", c-refs]
  all-refs : hold-extend-refs [c-refs, qs]
  ((holding-kinds each [k | [k, near [k, all-refs]]]) .. [["components", cs]]) from-pairs
]
