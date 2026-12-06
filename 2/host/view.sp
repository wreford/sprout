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
#bar-fields : "bar [from, to, float, today, critical]: one line of a Gantt in 40 places, each a stretch of the schedule (the page works out the places, 1 to 40): · outside it, ▇ from its start to its finish, ░ for its float after, │ at today (0: not shown); a critical one is drawn in red (class critical), never green. (bar [3, 6, 2, 1, false] reads │·▇▇▇▇░░ then 32 ·)"
bar : [a b fl now crit | label (40 times [i | if (i = now) ["│", if (i >= a and (i <= b)) ["▇", if (i > b and (i <= (b + fl))) ["░", "·"]]]] fold ["", [t c | t .. c]]) .. [class : if (crit) ["bar critical", "bar"]]]
