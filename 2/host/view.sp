#note : "Views: what a page's draw gives back. Each is a cell with a tag (and its kids as parts); the tab turns it into the page's elements, and sends back the on of whatever is pressed or typed into, as the page's next event."
column : [kids | [tag : "column"] .. kids]
row : [kids | [tag : "row"] .. kids]
#split-on-a-phone : "side by side on a wide screen; one at a time on a phone"
split : [kids | [tag : "split"] .. kids]
pane : [n kids | [tag : "pane", name : n] .. kids]
heading : [t | [tag : "heading", text : t]]
#para-paragraphs : "prose: a blank line starts a paragraph"
para : [t | [tag : "para", text : t]]
label : [t | [tag : "label", text : t]]
chip : [t | [tag : "chip", text : t]]
button : [t on | [tag : "button", text : t, on : on]]
#code-edit-fields : "text, key, on, values, errors: code you type into"
code-edit : [c | [tag : "code-edit"] .. c]
#code-view-fields : "text, line, values: code shown in colour"
code-view : [c | [tag : "code-view"] .. c]
#block-view-fields : "tree (the host's blocks gives it), on, chosen ([at, end] of what's picked), errors (the cell's lines with a mistake): a cell as blocks to tap and drag"
block-view : [c | [tag : "blocks"] .. c]
#frame-events : "another page's view: its events come back inside on"
frame : [on v | [tag : "frame", on : on, v]]
nothing : [tag : "nothing"]
#text-box-fields : "text, on, hint (what it's for), kind (\"date\" for a date, kept as 2026-12-05; \"number\" for a count, a phone's number keys; \"signed\" for a number that may be less than 0, the plain keyboard, as no phone's number pad is sure to have a minus key): a line people type into; on comes back with text when they're done"
text-box : [c | [tag : "text-box"] .. c]
#box-kids : "an app's record or form, framed: its kids one under another"
box : [kids | [tag : "column", class : "box"] .. kids]
#card-fields : "name, uses (the names it reads), status, pulse, focus, on: one cell of a notebook"
card : [c | [tag : "card"] .. c]
#output-shape : "a value as the host describes it: a number, text, a table or a tree"
output : [o | [tag : "output", out : o]]
#due-chip : "due-chip [date, late]: a chip with the due date shown DDMMMYYYY, marked late (red) when late is true"
due-chip : [iso late | chip "due {iso ddmmmyyyy}" .. [class : if (late) ["late", ""]]]
#late-chip : "a chip saying late (red) when late is true; nothing otherwise"
late-chip : [late | if (late) [chip "late" .. [class : "late"], nothing]]
#choices-fields : "choices [name, options, chosen, on]: a label, then a button for each option with the chosen one lit; pressing one sends on with is : the option (an app's filter)"
choices : [name options chosen on | row ([label name] .. (options each [x | button [x, on .. [is : x]] .. [active : chosen = x]]))]
#counts-fields : "counts [title, open, late, today]: an app's top line: its heading, a chip saying what's open, how many are late (red when any), and today shown DDMMMYYYY"
counts : [t open late today | row [heading t, chip open, chip "{late} late" .. [class : if (late > 0) ["late", ""]], chip "today {today ddmmmyyyy}"]]
#folds-fields : "folds [open, form, set, filters]: one row with an Add button and a Filter button (saying how many filters are set), and under it the form or the filters, whichever is open (open is \"add\", \"filter\" or \"\", kept in the page's state); a button sends [on : \"open\", is : …], and pressing the open one closes it. On a phone the first screen is then the counts and the items"
folds : [open form set filters | column [row [button ["Add", [on : "open", is : if (open = "add") ["", "add"]]] .. [active : open = "add"], button [if (set = 0) ["Filter", "Filter ({set})"], [on : "open", is : if (open = "filter") ["", "filter"]]] .. [active : open = "filter"]], open match ["add", form, "filter", filters, any, nothing]]]
#ball-chip : "ball-chip who: a chip saying who has to act next (the ball in court), as with Brant Structural; nothing when nobody has to"
ball-chip : [who | if (who = "") [nothing, chip "with {who}"]]
#pick-fields : "pick [name, options, chosen, on]: a label and a drop-down of options, each [value, what it says], the chosen one showing; choosing one sends on with is : its value"
pick : [name options chosen on | row [label name, [tag : "pick", options : options, chosen : chosen, on : on, hint : name]]]
#project-pick : "project-pick view: which project is in view (as the host's view-of gives it), CORE's choice: everything, a portfolio or a project; choosing one sends [on : \"project\", is : its id], and the tab keeps it for CORE too"
project-pick : [v | pick ["Project", [["ALL", "Everything"]] .. (v portfolios each [p | [p id, p title]]) .. (v projects each [p | [p id, p title]]), v project, [on : "project"]]]
#bar-fields : "bar [from, to, float, p50, p80, today, critical]: one line of a Gantt in 40 places, each a stretch of the schedule (the page works out the places, 1 to 40): · outside it, ▇ from its start to its finish (◆ at from for a milestone: to before from), ░ for its float after, ▒ where the runs finish it after that, from half of them (p50) to four in five (p80; 0: no runs yet), │ at today (0: not shown), unless the activity itself is there; a critical one is drawn in red (class critical), never green. (bar [3, 6, 2, 0, 9, 1, false] reads │·▇▇▇▇░░▒▒ then 31 ·)"
bar : [a b fl p50 p80 now crit | label (40 times [i | if (b < a and (i = a)) ["◆", if (i >= a and (i <= b)) ["▇", if (i = now) ["│", if (i > b and (i <= (b + fl))) ["░", if (i > b and (i >= p50) and (i <= p80)) ["▒", "·"]]]]]] fold ["", [t c | t .. c]]) .. [class : if (crit) ["bar critical", "bar"]]]
#said : "said event: what a text box (its text) or a choice or pick (its is) sent, so one update case takes either"
said : [e | t : e get "text", if (t = none) [e get "is", t]]
#field-edit-fields : "field-edit [label, value, on, kind]: a record's field changed in place (CORE's drawer): its label, and a text box holding the value as text (none as empty), the label its hint; on comes back with text when it's changed; kind as a text box's"
field-edit : [l v on kind | row [label l, text-box [text : if (v = none) ["", "{v}"], on : on, hint : l, kind : kind]]]
#record-line-fields : "record-line [r, on]: one line for a record another names: its id (a button sending on, unless on is nothing), its title (or name) and its status"
record-line : [r on | t : r get "title", n : r get "name", st : r get "status", row [if (on = nothing) [label (r id), button [r id, on]], label (if (t = none or (t = "")) [if (n = none) ["", n], t]), if (st = none or (st = "")) [nothing, chip st]]]
#links-both-ways-fields : "links-both-ways [to, from, opens, off]: CORE's every link shown both ways: Links to (the records this one names, ring 3's links-to) and Linked from (those naming it, linked-from), each a record-line; opens r gives the event that opens r here, or nothing; off r the event that takes the link off (a Take off button), or nothing for a link this record doesn't hold itself"
links-both-ways : [to from opens off | column ([label "Links to"] .. (if (to count = 0) [[para "Nothing yet." .. [class : "quiet"]], to each [x | (record-line [x, opens x]) .. (o : off x, if (o = nothing) [[], [button ["Take off", o]]])]]) .. [label "Linked from"] .. (if (from count = 0) [[para "Nothing links here." .. [class : "quiet"]], from each [x | record-line [x, opens x]]]))]
#history-view-fields : "history-view entries: ring 3's history-of, newest first, a line each: when, who, and what changed (CORE's drawer's History)"
history-view : [hs | column ([label "History"] .. (hs each [h | para "{h when}{if (h who = "") ["", ", {h who}"]}: {h what join "; "}" .. [class : "quiet"]]))]
#image : "image [src, alt]: a picture (a photo taken in the field, kept as a data address), fitted to the width"
image : [src alt | [tag : "image", src : src, hint : alt]]
#ask-fields : "ask [text, what, on]: a button that asks the phone for something and sends on with text: what \"photo\" (the camera or a picture, made small, as a data address) or \"place\" (where the phone is: latitude, longitude and how sure, ±8 m)"
ask : [t what on | [tag : "ask", text : t, ask : what, on : on]]
#controls : "controls view: what a person can press or type into in a view, in the order drawn: each button and text box as [kind, text, on, box] (a text box's text is its hint, box its kind: date, number…), so a page can send another app's update the very events that app's own buttons send (PULSE's / commands). Example: controls (row [text-box [text : \"\", on : [on : \"a\"], hint : \"Answer\"], button [\"Answer\", [on : \"b\"]]]) each [c | c text] gives [\"Answer\", \"Answer\"]"
controls : [v |
  t : v get "tag"
  said : [f | x : v get f, if (x = none) ["", x]]
  mine : if (t = "button" or (t = "text-box")) [[[kind : t, text : said (if (t = "button") ["text", "hint"]), on : v on, box : said "kind"]], []]
  if (t = none) [[], mine .. (v count times [i | controls (v i)] fold [[], [a x | a .. x]])]
]
#conversation : "Slack's and a chat's shapes, for any app that talks (PULSE, a record's thread, a meeting's minutes)"
#avatar : "avatar name: a round badge of the name's first letters (two at most), the same quiet grey for everyone: who said it, never a rank. Example: avatar \"steve novak\" text gives \"SN\""
avatar : [n | i : n words take 2 each [w | w capitalized split "" 1] join "", chip (if (i = "") ["·", i]) .. [class : "avatar"]]
#message-fields : "message [who, time, kids, more]: one message in a conversation: an avatar, who and the time (24-hour) over what was said (its kids, one under another); more true when it follows one by the same person the same day, drawn as part of that turn (no avatar or name; the time shows beside it on a wide screen)"
message : [who time kids more | row [if (more) [label time .. [class : "gutter"], avatar who], column ((if (more) [[], [row [label who, label time .. [class : "quiet"]] .. [class : "said-by"]]]) .. kids) .. [class : "said"]] .. [class : if (more) ["message more", "message"]]]
#day-divider : "day-divider date: a thin line across a conversation with the day in its middle, shown DDMMMYYYY. Example: day-divider \"2027-04-19\" text gives \"19APR2027\""
day-divider : [d | label (d ddmmmyyyy) .. [class : "divider"]]
#prose-fields : "prose [text, links, marks]: well-set text to read (a blank line starts a paragraph; a new line is kept); each [word, on] in links (a record's id) a small chip in the text that sends its on; each text in marks (an @mention) highlighted"
prose : [t links marks | [tag : "para", class : "prose", text : t, links : links, marks : marks]]
#sides-fields : "sides [side, main, beside, open]: a page in up to three parts: a side (channels; a drawer on a phone, shown while open is true), the main part, and beside it another (a thread, a card's back; nothing for none), which goes over the main part on a phone. On a wide screen each scrolls on its own"
sides : [side main beside open | [tag : "row", class : "sides{if (open) [" open", ""]}{if (beside get "tag" = "nothing") ["", " beside"]}"] .. [column [side] .. [class : "side"], column [main] .. [class : "main"], column [beside] .. [class : "beside"]]]
#text-area-fields : "text-area [text, on, hint, live, enter]: text-box's fields, for writing more than a line (a message): it grows with what's typed; Enter sends on with the text and then enter, Shift and Enter starts a new line"
text-area : [c | [tag : "text-area"] .. c]
#pill : "pill [text, to]: a small button floating at the top of what scrolls; pressing it scrolls to the part drawn with anchor : to (a jump to the first unread)"
pill : [t to | [tag : "button", class : "pill", text : t, jump : to]]
#follow : "a column with follow : k keeps its newest (last) part in view: when k changes (another thread) or a part is added (a new message)"
