title : "Sprout IDE"
kind : "app"
about : "A page's code, each cell's value quiet at its end, and the page running beside it as you type: its result, its events this session to step back and forth through, and the cell the caret is in, inspected. Any number in the code slides under a thumb, the page running again as it moves. On a phone the code, the result and the library are a swipe apart, with Run under the thumb. The library sits on the left: its rings, their words, and each word's note, example, source and uses here, to drag into the code. The map shows the page's cells and what each uses, the records it reads and saves, and the rings its words come from.

The IDE is a page too, so it can be changed while it runs: open ide with Go to anything (Ctrl-P or ⌘-P) and edit it. Every command is in one list, command-list, which the palette (Ctrl-Shift-P or ⌘-Shift-P) finds by a few letters."
requires : ["save", "swap", "draft"]

start :
  self : "ide", today : "", name : "", source : "", saved : "", version : 0, at : "", opens : 0
  pages : [], result : false, good : false, lines : 0, preview : false, note : "", history : [], draft : false, drafted : ""
  typing : false, line : 1, jump : [0, 0], zone : "live", library : false, live : true
  palette : false, query : "", chosen : 1, map : false, finding : 0
  fresh : false, undo : "", noted : 0, nudges : 0, backs : 0, values : true, numbers : false
  puzzle : false, solved : [], sheet : false, sending : [link : "", said : "", share : false]
  tutorials : [], tutorial : false

#command-list : "every command, in one place: the palette finds them by name, and the later steps add theirs here. Each [words, event, key]"
command-list : [
  ["Run the page again from its start", [on : "run"], "Mod-Enter"]
  ["Save a version", [on : "save"], "Mod-s"]
  ["Go to a cell or a page", [on : "palette", is : "anything"], "Mod-p"]
  ["Open an earlier version", [on : "palette", is : "versions"], ""]
  ["Show problems", [on : "palette", is : "problems"], "Mod-Shift-m"]
  ["Show or fold the library", [on : "fold", is : "library"], ""]
  ["Show or fold the live zone", [on : "fold", is : "live"], ""]
  ["Step the preview back an event", [on : "step", is : "back"], ""]
  ["Step the preview forward an event", [on : "step", is : "forward"], ""]
  ["Step the preview to now", [on : "now"], ""]
  ["Find a word in the library", [on : "library"], ""]
  ["Show or hide the map", [on : "map"], ""]
  ["Random change: change one number", [on : "surprise"], ""]
  ["Copy: keep this example as your own page", [on : "remix"], ""]
  ["Show or hide the live values", [on : "values"], ""]
  ["Show or hide the line numbers", [on : "numbers"], ""]
  ["Open an example", [on : "palette", is : "examples"], ""]
  ["Puzzles", [on : "puzzles"], ""]
  ["Tutorials", [on : "tutorials"], ""]
  ["Next tutorial step", [on : "tutorial-move", by : 1], ""]
  ["Previous tutorial step", [on : "tutorial-move", by : (0 - 1)], ""]
  ["Send this page", [on : "send"], ""]
]

#preview-kept : "The initial guarded begin and accepted preview events. Up to 200 actual states are kept for fast scrub; source changes replay once when typing rests, never silently reuse a state from an old update."
history-limit : 200
preview-of :
  old page today text typing |
  if (old != false and (old has "frames") and (old start = (page start))) [
    if ((old get "trace-source" else "") = text) [old, if (typing) [old .. [stale := true, pending-source := text], rebuild-preview [old, page, text]]]
    (answer : debug-guard [page update, [page start, [on : "begin", today : today]]],
    initial : (if (answer ok) [answer value, page start]),
    [start : page start, state : initial, first : initial, first-effects : answer effects, first-count : answer effectCount, first-message : [on : "begin", today : today], events : [], frames : [], offset : 0, trace-source : text, stale : false, pending-source : "", replay : false, fault : (if (answer ok) ["", answer errors 1]), line : answer line, failed : false, failed-at : 0, branch : 0])
  ]

#look-checks : "new text: the page checked (each cell's value and mistakes; while typing, the tests cell waits until typing rests); the last check that reads is kept as good, and while the page doesn't read the preview stays, so nothing jumps under the fingers"
look :
  ide text |
  checked : (if (ide typing) [check-typed text, check text])
  runs : (checked loads and (checked runs) and (ide name != (ide self)))
  ide source := text
  ide result := checked
  ide good := (if (checked loads) [checked, ide good])
  ide lines := (if (checked loads) [text split "\n" count, ide lines])
  ide preview := (if (runs) [preview-of [ide preview, checked page, ide today, text, ide typing], if (checked loads) [false, ide preview]])
  puzzled ide

#swaps-itself : "an edit; when the page is the IDE itself and it runs, the IDE swaps to it at once"
apply :
  ide text |
  next : look [ide, text]
  if (next result ok and (next name = (next self))) [([name : next name, source : next source] swap, next), next]

#a-whole-page : "a page opened: its text in the code, its caret on line 1, the palette closed"
opened :
  ide page |
  ide name := page name
  ide saved := page source
  ide version := page version
  ide at := page at
  ide opens := (ide opens + 1)
  ide preview := false
  ide note := ""
  ide palette := false
  ide line := 1
  ide draft := (if (page has "draft") [page draft, false])
  ide drafted := ""
  ide fresh := false
  ide tutorial := false
  ide undo := ""
  look [ide, page source]

#drafts-in-sqlite : "edits not saved are kept as a draft in SQLite: when typing rests, on Run, or when the page is left; one back where it was saved clears it. The next open offers it: keep or discard"
drafting :
  ide on |
  due : (on match ["rest", true, "run", true, "leaving", true, any, false])
  want : (if (ide source = (ide saved)) ["", ide source])
  go : (due and (ide name != "") and (want != (ide drafted)))
  if (go) [[name : ide name, base : ide version, source : want] draft, false]
  ide drafted := (if (go) [want, ide drafted])
  ide
keep-draft : [ide | kept : ide draft, next : opened [ide, [name : ide name, source : kept source, version : ide version, at : ide at]], next saved := ide saved, next drafted := kept source, next note := "the draft from {kept at} kept: Save makes it a version", next]
discard-draft : [ide | [name : ide name, base : ide version, source : ""] draft, ide draft := false, ide note := "the draft was discarded", ide]
old-version : [ide number | earlier : (ide history keep [one | one version = number]) 1, next : opened [ide, earlier], next note := "version {number} of {ide name}, {earlier at}, {earlier origin}: Save makes it the latest", next]
#changes-as-sentences : "said [sentences, lead]: what changed, in plain words: the first four, and how many more"
said : [sentences lead | many : sentences count, if (many = 0) [nothing, para "{lead}{(sentences take 4) join "; "}{if (many > 4) ["; and {many - 4} more", ""]}" .. [class : "quiet"]]]
saved : [ide kept | ide saved := ide source, ide version := kept version, ide at := kept at, ide pages := kept pages, ide draft := false, ide drafted := "", ide fresh := false, ide note := "saved {ide name} as version {kept version}, {kept at}", ide]
#remix : "Copy: an example becomes the person's own page in one tap, kept under its name. Example: (remixed [start .. [name := \"life\", fresh := true], [version : 1, at : \"\", pages : [\"life\"]]]) fresh gives false"
remixed : [ide kept | next : saved [ide, kept], next note := "{ide name} is yours now: change anything", next]

#new-page : "a page started from a name (spaces become hyphens): a title cell, nothing saved until Save; a name already kept opens that page"
new-page :
  ide name |
  fresh : [ide | next : opened [ide, [name : name, source : "title : \"{name}\"\n", version : 0, at : ""]], next note := "a new page, {name}: Save keeps it", next]
  true match
    name = "", ide
    ide pages keep [page-name | page-name = name] count > 0, opened [ide, name read]
    any, fresh ide

#examples : "the examples (2/ide/examples/, in the order of its index.json), shipped as pages named example-…: each is found by its name in plain words, and one picked opens as a page not saved yet, under a name no kept page has, so nothing of the person's is written over. Example: example-words \"example-03-cells-and-fields\" gives \"Cells and fields\""
example-words : [page-name | (page-name split "-" drop 2) join " " capitalized]
example :
  ide page-name |
  plain : ((page-name split "-" drop 2) join "-")
  free : (([plain] .. (9 times [again | "{plain}-{again + 1}"])) find [name | name is-in (ide pages) = false] else plain)
  next : opened [ide, [name : free, source : (page-name read source), version : 0, at : ""]]
  next fresh := true
  next note := "an example, not saved yet: Copy keeps it as {free}"
  next

#opens-alive : "the IDE opens on something alive: the page the person had last, when it is still kept; else an example, running, to change (the first visit)"
first-example : "example-13-a-curve-to-play-with"
first-open :
  ide last |
  true match
    last != "" and (last is-in (ide pages)), opened [ide, last read]
    first-example is-in (ide pages), (shown : example [ide, first-example], shown note := "", shown)
    any, opened [ide, "counter" read]

#run : "Run (Ctrl-Enter, ⌘-Enter): the page checked now, its tests too, and its preview started again from its start"
run : [ide | ide typing := false, ide preview := false, apply [ide, ide source]]

#trace-frame : "The actual guarded update result, not a modelled simulation. Effects are stand-ins, named for inspection but never carried out."
trace-frame : [answer | [state : answer value, effects : answer effects, effect-count : answer effectCount]]
#rebuild-preview : "Replay the retained event stream once against changed source; stop on the first actual failure and keep later events available for retry. No effects are carried out."
rebuild-preview :
  old page text |
  trace : (old events fold [[state : old first, frames : [], fault : "", failed : false, line : 0, failed-at : 0], [trail event |
    if (trail fault != "") [trail,
      (answer : debug-guard [page update, [trail state, event]], if (answer ok) [trail .. [state := (answer value), frames := (trail frames .. [trace-frame answer])], trail .. [fault := (answer errors 1), failed := event, line := (answer line), failed-at := (trail frames count + 1)]])]
  ]])
  place : (if (old replay = false) [trace frames count, (old replay min (trace frames count))])
  old .. [state := (trace state), frames := (trace frames), trace-source := text, stale := false, pending-source := "", replay := (if (place >= (trace frames count)) [false, place]), fault := (trace fault), line := (trace line), failed := (trace failed), failed-at := (trace failed-at)]

#poke-the-preview : "Send a message to update from the selected actual state. A successful event on an earlier step discards later events; a failed event does not alter the existing branch."
poke :
  ide event |
  original : ide preview
  running : (if (original get "stale" else false) [rebuild-preview [original, ide good page, original pending-source], original])
  ide preview := running
  place : moment ide
  kept : (running events take place)
  before-frames : ((running get "frames" else []) take place)
  answer : debug-guard [ide good page update, [shown-state ide, event]]
  next : (if (answer ok) [
    running .. [state := (answer value), events := (kept .. [event]), frames := (before-frames .. [trace-frame answer]), branch := (original events count - place), replay := false, fault := "", line := 0, failed := false, failed-at := 0]
    running .. [fault := (answer errors 1), line := (answer line), failed := event, failed-at := (place + 1)]
  ])
  trimmed : (if (answer ok and (next events count > history-limit)) [
    next .. [first := (next frames 1 state), first-effects := (next frames 1 effects), first-count := (next frames 1 effect-count), first-message := (next events 1), offset := ((next get "offset" else 0) + 1), events := (next events drop 1), frames := (next frames drop 1)]
    next
  ])
  ide preview := trimmed
  ide

#time-travel : "The retained event positions index actual accepted states. On changing update, rebuild once; older pre-debugger states can still use the original replay path."
available : [running | if (running has "frames") [running frames count, running events count]]
moment : [ide | running : ide preview, if (running replay = false) [available running, running replay min (available running)]]
replayed : [ide place | running : ide preview, (running events take place) fold [running first, [state event | answer : guard [ide good page update, [state, event]], if (answer ok) [answer value, state]]]]
at-moment : [ide place | running : ide preview, if (place = 0) [running first, if (running has "frames") [running frames place state, if (place = (running events count)) [running state, replayed [ide, place]]]]]
shown-state : [ide | at-moment [ide, moment ide]]
travel :
  ide place |
  running : ide preview
  running replay := (if (place >= (available running)) [false, place max 0])
  ide preview := running
  ide

#cells-of-the-page : "the cell holding line n: the last that starts at or before it (0 above the first, or while the page doesn't read)"
cell-at : [ide line-number | if (ide result != false and (ide result loads)) [(ide result cells keep [cell | cell line <= line-number]) count, 0]]
here : [ide | place : cell-at [ide, ide line], if (place = 0) [false, ide result cells place]]

#mistakes : "every mistake on the page as the checker gives it, each once, in line order: its line and message, and what it was asked of (seen) and why, or a failed test's two sides (expected, got)"
mistakes-of :
  ide |
  checked : ide result
  all : (if (checked = false) [[], if (checked loads) [checked cells fold [[], [so-far cell | so-far .. (cell errors)]], checked errors]])
  all fold [[], [kept mistake | if (kept keep [one | one line = (mistake line) and (one message = (mistake message))] count > 0) [kept, kept .. [mistake]]]]

#said-plainly : "a mistake in a line: why, and what it was asked of, when the checker says; a failed test's two sides; else its message. Example: said-plainly [line : 3, message : \"x has no field 9\", seen : \"there are 2\", why : \"ask for 1 to 2\"] gives \"ask for 1 to 2 (there are 2)\""
said-plainly : [mistake | why : (mistake get "why"), expected : (mistake get "expected"), if (why != none) ["{why} ({mistake seen})", if (expected != none) ["{mistake message}: expected {expected}, got {mistake got}", mistake message]]]

#fits : "a fuzzy match, as Sublime Text's Go to Anything: the letters typed, in order, anywhere in the words, case aside. Example: [fits [\"svv\", \"Save a version\"], fits [\"vs\", \"Save\"]] gives [true, false]"
fits :
  typed words |
  left : (typed small split "" fold [words small, [rest letter | if (rest = false) [false, (parts : (rest split letter), if (parts count < 2) [false, (parts drop 1) join letter])]]])
  typed = "" or (left != false)

#found : "what the palette offers for what's typed, fuzzy-matched, those starting with it first: the commands; or the page's cells, the pages and the commands (Go to anything), and a new page by that name; or the page's versions; or its problems, each going to its line. Each [kind, words, event, key]"
found :
  ide |
  typed : ide query
  cells : (if (ide result != false and (ide result loads)) [ide result cells keep [entry | entry name != "" and (entry name starts-with "#" = false)] each [entry | ["cell", entry name, [on : "goto", line : entry line], ""]], []])
  pages : (ide pages keep [page-name | page-name starts-with "example-" = false and (page-name starts-with "puzzle-" = false and (page-name starts-with "tutorial-" = false))] each [page-name | ["page", page-name, [on : "open", name : page-name], ""]])
  examples : (ide pages keep [page-name | page-name starts-with "example-"] each [page-name | ["example", example-words page-name, [on : "example", name : page-name], ""]])
  commands : (command-list each [entry | ["command", entry 1, entry 2, entry 3]])
  versions : (ide history each [earlier | ["version", "version {earlier version}, {earlier at}, {earlier origin}", [on : "version", page-name : earlier version], ""]])
  problems : (mistakes-of ide each [mistake | ["problem", "line {mistake line}: {said-plainly mistake}", [on : "goto", line : mistake line], ""]])
  all : (ide palette match ["commands", commands, "versions", versions, "problems", problems, "examples", examples, any, cells .. pages .. commands .. examples .. (puzzles-found ide) .. (tutorials-found ide)])
  hits : (all keep [item | fits [typed, item 2]] sort-by [item | if (item 2 small starts-with (typed small)) [0, 1]])
  fresh : (if (ide palette = "anything" and (typed != "") and (pages keep [item | item 2 = typed] count = 0)) [[["page", "New page {typed}", [on : "new", text : typed], ""]], []])
  hits take (if (ide palette = "anything") [12, 40]) .. fresh

#picked : "the k-th thing found, done as its event, the palette closed"
pick :
  ide place |
  items : found ide
  closed : ide .. [palette := false, query := ""]
  if (items count = 0) [closed, update [closed, items (place min (items count)) 3]]

#free-name : "a name no kept page has: the plain one, else the first of plain-2, plain-3 and so on that is free, so a page opened from a puzzle or a link never lands on a kept page (nor on the IDE's own). Example: free-name [[pages : [\"jar\", \"jar-2\"], opens : 0], \"jar\"] gives \"jar-3\""
free-name : [ide plain | ([plain] .. (98 times [again | "{plain}-{again + 1}"])) find [name | name is-in (ide pages) = false] else "{plain}-{ide opens + 100}"]

#puzzles : "the puzzles (2/ide/puzzles/, in the order of its index.json; decision 118), shipped as pages named puzzle-…. A puzzle is a page with a goal, a hint, begin (the code it opens with), a solution (the suite's) and check, a cell that takes [page, text] and gives true once the goal is met. One picked opens as a page not saved yet, under a free name, its first line the note #puzzle naming it. From then on the page itself says which puzzle it is, so it is checked after every run, kept or sent on as it may be. Nothing is counted, timed or compared: the tab remembers which are done, on this device only (more.js). Example: puzzle-words \"puzzle-05-the-cookie-jar\" gives \"The cookie jar\""
puzzle-words : [page-name | (page-name split "-" drop 2) join " " capitalized]
puzzle-pages : [ide | ide pages keep [page-name | page-name starts-with "puzzle-"]]
puzzle-of :
  ide name |
  page-name : "puzzle-{name}"
  made : (if (page-name is-in (ide pages)) [check (page-name read source), false])
  whole : (made != false and (made loads) and (["goal", "hint", "begin", "check"] keep [part | made page has part] count = 4))
  if (whole) [[name : name, page : made page, met : false, hinted : false], false]

#puzzled : "after every check of the page (look): the puzzle its #puzzle note names, read once and kept, and whether its check is satisfied now. The check runs as a preview does (guard): its mistakes kept apart, its effects not carried out. While the page doesn't read, the puzzle stays and waits"
puzzled :
  ide |
  checked : ide result
  reads : (checked != false and (checked loads))
  named : (if (reads) ["{checked page get "#puzzle" else ""}", if (ide puzzle = false) ["", ide puzzle name]])
  current : (true match
    named = "", false
    ide puzzle != false and (ide puzzle name = named), ide puzzle
    any, puzzle-of [ide, named])
  satisfied : (current != false and (reads) and ((guard [[sent | current page check sent = true], [checked page, ide source]]) get "value" = true))
  ide puzzle := (if (current = false) [false, current .. [met := satisfied]])
  ide solved := (if (satisfied and (named is-in (ide solved) = false)) [ide solved .. [named], ide solved])
  ide

puzzle-opened :
  ide page-name |
  kept : drafting [ide, "leaving"]
  free : free-name [kept, (page-name split "-" drop 2) join "-"]
  made : puzzle-of [kept, (page-name split "-" drop 1) join "-"]
  next : (if (made = false) [kept, opened [kept, [name : free, source : "#puzzle : \"{made name}\"\n{made page begin}\n", version : 0, at : ""]]])
  next note := (if (made = false) ["{page-name} is not a puzzle: it needs a goal, a hint, begin and check", "a puzzle, not saved yet: Save keeps it as {free}"])
  next sheet := false
  next zone := (if (next preview = false) ["code", "live"])
  next

#a-page-from-a-link : "a page that came in a link (more.js reads the address; decision 118): opened as a page not saved yet, under a free name, so nothing kept is written over. Its text is untrusted and gets no more than any page here: it is checked and previewed with every effect stood in for (check, guard)"
link-opened :
  ide event |
  kept : drafting [ide, "leaving"]
  free : free-name [kept, event name]
  next : opened [kept, [name : free, source : event text, version : 0, at : ""]]
  next note := (if (event get "snapshot" = true) ["Local project cells captured. Edit this isolated preview; project records stay unchanged. Page-link sharing is disabled for this snapshot.", if (event get "formula" = true) ["Editable calculation snapshot. Running or saving this IDE page never changes the project baseline.", "a page from a link, running here and not saved: Save keeps it as {free}"]])
  next sheet := false
  next zone := (if (next preview = false) ["code", "live"])
  next

puzzles-and-links :
  state event |
  event on match
    "puzzles", (state sheet := "puzzles", state)
    "puzzle", puzzle-opened [state, event name]
    "hint", if (state puzzle = false) [state, (state puzzle hinted := (state puzzle hinted = false), state)]
    "solved", (state solved := event names, state)
    "send", (state sheet := "send", state sending := [link : "", said : "Making the link…", share : false], state)
    "sent", (state sending := [link : event link, said : event said, share : event share], state)
    "link", if (event get "problem" = none) [link-opened [state, event], (state note := event problem, state)]
    "sheet", (state sheet := false, state)
    any, state

#puzzles-found : "the puzzles for Go to anything, each found by its name in plain words"
puzzles-found : [ide | puzzle-pages ide each [page-name | ["puzzle", puzzle-words page-name, [on : "puzzle", name : page-name], ""]]]

#the-puzzle : "one line while the page is a puzzle: whether its check is satisfied (green only then), its name, Hint, and the way to the next one; its goal and hint are with the result (puzzle-said)"
puzzle-view :
  ide |
  puzzle : ide puzzle
  names : puzzle-pages ide
  place : (if (puzzle = false) [0, names place-of [page-name | page-name = "puzzle-{puzzle name}"] else 0])
  if (puzzle = false) [nothing, column [
    row [
      label (if (puzzle met) ["Satisfied", "Not yet"]) .. [class : "puzzle-check"]
      label (puzzle-words "puzzle-{puzzle name}") .. [class : "puzzle-name"]
      button ["Hint", [on : "hint"]] .. [active : puzzle hinted, hint : "Show or hide the hint"]
      if (puzzle met and (place > 0) and (place < (names count))) [button ["Next puzzle", [on : "puzzle", name : names (place + 1)]] .. [class : "next"], button ["Puzzles", [on : "puzzles"]]]
    ] .. [class : "puzzle-head"]
  ] .. [class : "puzzle{if (puzzle met) [" met", ""]}", anchor : "puzzle-{puzzle name}"]]
#the-tutorial : "one line while the page is a tutorial step, over the foot where a thumb reaches: Previous, where it is (3 of 8, its title) and Next step (Tutorials at the last); the step's notes are with the result (tutorial-said)"
tutorial-view :
  ide |
  current : ide tutorial
  chosen : (if (current = false) [false, tutorial-of [ide, current name]])
  many : (if (chosen = false) [0, chosen steps count])
  if (chosen = false) [nothing, column [row [
    if (current number > 1) [button ["‹ Previous", [on : "tutorial-move", by : (0 - 1)]] .. [class : "previous"], nothing]
    label "{current number} of {many}: {chosen steps (current number) title}" .. [class : "tutorial-name"]
    if (current number < many) [button ["Next step ›", [on : "tutorial-move", by : 1]] .. [class : "next"], button ["Tutorials", [on : "tutorials"]]]
  ] .. [class : "tutorial-head"]] .. [class : "tutorial"]]
#the-tutorial-said : "what the step adds and one thing to try (the page's own #notice and #try), under the result where it runs, and What changed on request: the lines added, marked"
tutorial-said :
  ide |
  current : ide tutorial
  reads : (current != false and (ide good != false))
  notice : (if (reads) [ide good page get "#notice" else "", ""])
  try-this : (if (reads) [ide good page get "#try" else "", ""])
  if (current = false) [nothing, column [
    label "What this step adds" .. [class : "zone-head"]
    para notice .. [class : "tutorial-notice"]
    para "Try: {try-this}" .. [class : "quiet tutorial-try"]
    button [if (current changes = false) ["What changed", "Hide what changed"], [on : "tutorial-changes"]] .. [class : "changes"]
    if (current changes = false) [nothing, column (current changes each [line | label line .. [class : "bar added"]]) .. [class : "added-lines"]]
  ] .. [class : "tips tutorial-said"]]
#the-puzzle-said : "a puzzle's goal, over its result where it is read, and its hint when asked for: out of the code's way"
puzzle-said : [ide | puzzle : ide puzzle, if (puzzle = false) [nothing, column [para (puzzle page goal) .. [class : "puzzle-goal"], if (puzzle hinted) [para (puzzle page hint) .. [class : "puzzle-hint"], nothing]] .. [class : "tips puzzle-said"]]]

#tutorials : "the tutorials (2/ide/tutorials/, in the order of their index.json; decision 122), each a series of steps, every step a whole page that builds on the one before, shipped as pages named tutorial-name-file. A step picked opens as a page not saved yet, under a free name; Next step and Previous step move through the series, and What changed shows the lines a step adds. While the page is a step its tutorial is kept in tutorial, [name, number, changes]. Example: step-page [[name : \"words\", steps : [[file : \"01-a\"], [file : \"02-b\"]]], 2] gives \"tutorial-words-02-b\""
tutorial-of : [ide name | ide tutorials find [one | one name = name] else false]
step-page : [tutorial number | "tutorial-{tutorial name}-{tutorial steps (number) file}"]
tutorial-opened :
  ide name number |
  kept : drafting [ide, "leaving"]
  chosen : tutorial-of [kept, name]
  in-range : (chosen != false and (number >= 1) and (number <= (chosen steps count)))
  here : (in-range and (step-page [chosen, number] is-in (kept pages)))
  free : free-name [kept, "{name}-{number}"]
  next : (if (here) [opened [kept, [name : free, source : (step-page [chosen, number] read source), version : 0, at : ""]], kept])
  next tutorial := (if (here) [[name : name, number : number, changes : false], kept tutorial])
  next note := (if (here) ["{chosen title}, step {number} of {chosen steps count}: not saved yet, Save keeps it as {free}", "That tutorial step is not here."])
  next sheet := false
  next zone := (if (here and (next preview = false)) ["code", next zone])
  next
tutorial-moved : [ide by | if (ide tutorial = false) [ide, tutorial-opened [ide, ide tutorial name, ide tutorial number + by]]]
#what-changed : "What changed: the lines this step has that the one before does not (the step's own two notes left out), a long one cut short; asked again, put away"
tutorial-changes :
  ide |
  current : ide tutorial
  chosen : tutorial-of [ide, current name]
  after : (step-page [chosen, current number] read source lines)
  before : (if (current number = 1) [[], step-page [chosen, current number - 1] read source lines])
  added : (after keep [line | line != "" and (line is-in before = false) and (line starts-with "#notice" = false) and (line starts-with "#try" = false)] each [line | if (line count > 90) ["{line split "" take 89 join ""}…", line]])
  ide tutorial := current .. [changes := (if (current changes = false) [added, false])]
  ide
#tutorials-found : "the steps of the tutorials for Go to anything, each found by its tutorial and its title"
tutorials-found : [ide | ide tutorials each [tutorial | tutorial steps count times [number | ["tutorial", "{tutorial title}, step {number}: {tutorial steps (number) title}", [on : "tutorial", name : tutorial name, number : number], ""]]] fold [[], [so-far steps | so-far .. steps]]]
tutorial-events :
  state event |
  event on match
    "tutorials", (state sheet := "tutorials", state)
    "tutorial-index", (state tutorials := event index, state)
    "tutorial", tutorial-opened [state, event name, event number]
    "tutorial-move", tutorial-moved [state, event by]
    "tutorial-changes", if (state tutorial = false) [state, tutorial-changes state]
    any, puzzles-and-links [state, event]

#the-sheets : "the puzzles, gentle first, a quiet mark on those done on this device; and Send this page: the tab (more.js) makes the link from the name and text carried here and says how it went"
puzzles-sheet :
  ide |
  names : puzzle-pages ide
  column ([
    label "Puzzles" .. [class : "sheet-head"]
    para "Small challenges about Sprout itself, gentle first. Nothing is counted or timed; this device remembers which are done." .. [class : "quiet"]
  ] .. (names each [page-name | name : ((page-name split "-" drop 1) join "-"), button [puzzle-words page-name, [on : "puzzle", name : page-name]] .. [class : "pick{if (name is-in (ide solved)) [" done", ""]}", active : (ide puzzle != false and (ide puzzle name = name))]]) .. [
    button ["Close", [on : "sheet"]] .. [key : "Escape", class : "close"]
  ]) .. [class : "pop sheet puzzle-sheet"]
tutorials-sheet :
  ide |
  column ([
    label "Tutorials" .. [class : "sheet-head"]
    para "Each step is a whole page that runs, and builds on the one before. It opens as a page of its own, not saved, so nothing you have is changed." .. [class : "quiet"]
  ] .. (ide tutorials each [tutorial | column ([label (tutorial title) .. [class : "tutorial-title"]] .. (tutorial steps count times [number | column [
      button [tutorial steps (number) title, [on : "tutorial", name : tutorial name, number : number]] .. [class : "pick", active : (ide tutorial != false and (ide tutorial name = (tutorial name)) and (ide tutorial number = number))]
      para (tutorial steps (number) summary) .. [class : "quiet step-summary"]
    ] .. [class : "step"]])) .. [class : "tutorial-series"]]) .. [
    button ["Close", [on : "sheet"]] .. [key : "Escape", class : "close"]
  ]) .. [class : "pop sheet tutorial-sheet"]
send-sheet :
  ide |
  sending : ide sending
  column [
    label "Send this page" .. [class : "sheet-head"]
    if (ide source includes "#taskiap-local-snapshot : true") [para "This page contains captured local project inputs. Page-link sharing is disabled; use App Creator to export code without project cells." .. [class : "quiet"], para "The link holds the whole page, its name and its text, after the # of the address, where no server sees it. Whoever opens it gets a copy of their own, running, and not saved until they save it." .. [class : "quiet"]]
    label (ide source) .. [class : "send-text", hint : ide name]
    if (sending link = "") [nothing, label (sending link) .. [class : "send-link"]]
    para (sending said) .. [class : "send-said"]
    row [
      if (sending link = "") [nothing, button ["Copy the link", [on : "sending"]] .. [class : "send-copy"]]
      if (sending share) [button ["Share", [on : "sending"]] .. [class : "send-share"], nothing]
      button ["Close", [on : "sheet"]] .. [key : "Escape", class : "close"]
    ]
  ] .. [class : "pop sheet send-sheet"]
sheet-view : [ide | ide sheet match ["puzzles", puzzles-sheet ide, "tutorials", tutorials-sheet ide, "send", send-sheet ide, any, nothing]]

update :
  before event |
  #leaving-keeps-a-draft : "opening another page keeps this one's edits not saved as its draft first"
  state : (if (event on match ["open", true, "new", true, "version", true, "example", true, any, false]) [drafting [before, "leaving"], before])
  next : (event on match
    "begin", if (event again) [state, first-open [state .. [self := event self, pages := event pages, today := event today], event get "last" else ""]]
    "open", opened [state, event name read]
    "new", new-page [state, event text words join "-"]
    "example", example [state, event name]
    "version", old-version [state, event jumps]
    "edit", (state typing := true, state undo := "", apply [state, event text])
    "rest", (was : state typing, state typing := false, if (was) [apply [state, state source], state])
    "caret", (state line := event line, state)
    "goto", (jumps : (state jump 2 + 1), state line := event line, state jump := [event line, jumps], state zone := "code", state)
    "run", run state
    "save", saved [state, [name : state name, source : state source] save]
    "remix", remixed [state, [name : state name, source : state source] save]
    "surprise", (state nudges := (state nudges + 1), state)
    "values", (state values := (state values = false), state)
    "numbers", (state numbers := (state numbers = false), state)
    "changed", (state undo := event said, state)
    "undo", (state backs := (state backs + 1), state undo := "", state note := "taken back", state)
    "preview", poke [state, event event]
    "again", if (state preview = false or (state preview failed = false)) [state, poke [state, state preview failed]]
    "travel", if (state preview = false) [state, travel [state, event is]]
    "step", if (state preview = false) [state, travel [state, moment state + (if (event is = "back") [0 - 1, 1])]]
    "now", if (state preview = false) [state, travel [state, available (state preview)]]
    "replay-events", if (state preview = false or (state result = false) or (state result loads = false) or (state result runs = false)) [(state note := "Replay needs readable start, update and draw.", state), (state preview := rebuild-preview [state preview, state good page, state source], state)]
    "zone", (state zone := event is, state)
    "library", (state library := true, state zone := "library", state finding := (state finding + 1), state)
    "map", (state map := (state map = false), state zone := (if (state map) ["live", state zone]), state)
    "fold", if (event is = "library") [(state library := (state library = false), state), (state live := (state live = false), state)]
    "palette", (state palette := event is, state query := "", state chosen := 1, state history := (if (event is = "versions") [state name versions, state history]), state)
    "query", (state chosen := (if (event text = (state query)) [state chosen, 1]), state query := event text, state)
    "move", (state chosen := (state chosen - (event back) max 1), state)
    "pick", (place : (event get "is"), pick [state, place else (state chosen)])
    "close", (state palette := false, state)
    "keep-draft", keep-draft state
    "discard-draft", discard-draft state
    "swap-failed", (state note := "the IDE kept running its last good version: {event message}", state)
    any, tutorial-events [state, event])
  settled : drafting [next, event on]
  settled noted := (if (settled note = (before note)) [settled noted, settled noted + 1])
  settled

#key-row : "the row on a phone's keyboard: Sprout's marks, the ones typed most first, then Done (the keyboard put away: the host's play does it); the words that fit what's being typed are chips beside them"
key-row : [":", ":=", "[", "]", "|", "..", "\"", "(", ")", "\{", "}", "Tab", "Done"]
#the-code : "the page's code, one surface: each line's value at its end (a cell waiting on a mistake says which), each mistake underlined at its spot with the value it was asked of. While the page doesn't read, the values of its last good check stay (dimmed) if its lines haven't moved. Completion reads the preview's state as it is now (live)"
code-of :
  ide problems |
  checked : ide result
  reads : (checked != false and (checked loads))
  kept : (ide good != false and (ide lines = (ide source split "\n" count)))
  said : [cells | cells fold [[], [so-far cell | so-far .. (if (cell status = "stale") [[[cell line, "waits for {cell why}"]], cell values])]]]
  values : (if (reads) [said (checked cells), if (kept) [said (ide good cells), []]])
  live : (if (ide preview = false) [false, [state : shape-of (shown-state ide)]])
  code-edit [text : ide source, line : 1, key : "{ide name} {ide opens}", on : [on : "edit"], rest : [on : "rest"], caret : [on : "caret"], jump : ide jump, values : (if (ide values) [values, []]), errors : problems, keys : key-row, wrap : true, stale : (reads = false), words : (if (checked = false) [[], checked words]), names : (if (reads) [checked names, none]), pure : (if (reads) [checked pure, []]), live : live]

#the-preview : "the page running, drawn from the state at the moment chosen, its events going to its own update (nothing saved); else why there's nothing to show"
preview-view :
  ide |
  running : ide preview
  true match
    ide name = (ide self), para "The IDE itself: changes take effect here as you type." .. [class : "quiet"]
    running = false, para (if (ide good != false and (ide good kind = "app")) ["The preview runs once start, update and draw read.", "{ide name} draws nothing: a page with start, update and draw runs here."]) .. [class : "quiet"]
    any, column [frame [[on : "preview"], (guard [ide good page draw, shown-state ide]) value], fault-of ide] .. [class : "preview"]

#fault-of : "a preview's mistake: what it was, the line to go to, and the event to run again once it's fixed"
fault-of : [ide | running : ide preview, if (running fault = "") [nothing, column [para "The preview's last event was not kept: {running fault}" .. [class : "fault"], row [if (running line > 0) [button ["Go to line {running line}", [on : "goto", line : running line]], nothing], button ["Run it again", [on : "again"]]]]]]

#the-events : "Fast event timeline, actual selected message and state, and the field-level delta. The preview debugger is session-only, not an instruction tracer or database time machine."
events-view :
  ide |
  running : ide preview
  if (running = false) [nothing,
    (total : available running, placed : moment ide, offset : (running get "offset" else 0),
    n-events : (running events count), first-visible : ((placed - 3) max 1), last-visible : ((first-visible + 7) min total),
    before : at-moment [ide, (placed - 1) max 0], after : shown-state ide,
    changes : (if (placed = 0) [[rows : [], more : 0], debug-diff [before, after]]),
    selected-event : (if (placed = 0) [running get "first-message" else [on : "begin"], running events placed]),
    effects : (if (running has "frames") [if (placed = 0) [running get "first-effects" else [], running frames placed effects], []]),
    effect-count : (if (running has "frames") [if (placed = 0) [running get "first-count" else 0, running frames placed effect-count], 0]),
    column [
      row [heading "Time travel", chip (if (running get "stale" else false) ["Source changed", if (placed = total) ["Latest", "Past"]]) .. [class : "trace-chip"]] .. [class : "trace-head"]
      para "Preview messages only. Effects are not executed. Large values use the bounded cell inspector." .. [class : "quiet trace-help"]
      row [button ["First", [on : "travel", is : 0]] .. [class : "trace-first", hint : "First retained state"], button ["‹", [on : "step", is : "back"]] .. [class : "step trace-back", hint : "Previous event"], [tag : "slider", min : 0, max : total, value : placed, on : [on : "travel"], hint : "Select preview event"], button ["›", [on : "step", is : "forward"]] .. [class : "step trace-next", hint : "Next event"], button ["Latest", [on : "now"]] .. [class : "trace-latest", hint : "Return to latest accepted event"]] .. [class : "trace-transport"]
      row [label "Step {offset + placed} / {offset + total}" .. [class : "trace-position"], label "{if (placed = 0) ["Initial state", debug-name selected-event]}" .. [class : "trace-name"]] .. [class : "trace-readout"]
      if (offset > 0) [para "Last {history-limit} events retained; earlier events are represented by the checkpoint at step {offset}." .. [class : "quiet"], nothing]
      if (running get "stale" else false) [para "Code is changing. The selected state is from the last successful replay. History is rebuilt when typing rests." .. [class : "trace-warning"], nothing]
      if (total < n-events) [para "Replay stopped at event {offset + total + 1}. {n-events - total} recorded events have not been replayed with this source." .. [class : "trace-warning"], nothing]
      if (placed < n-events) [para "Interacting with the preview here starts a new branch and replaces {n-events - placed} later events on success." .. [class : "trace-warning"], nothing]
      if ((running get "branch" else 0) > 0) [para "New branch: {running branch} future events discarded." .. [class : "quiet"], nothing]
      if (total = 0) [para "Interact with the preview to capture events." .. [class : "quiet"], column ((last-visible - first-visible + 1 max 0) times [i | n : (i + first-visible - 1), button ["{offset + n}  {debug-name (running events n)}", [on : "travel", is : n]] .. [class : "trace-event", active : (n = placed)]]) .. [class : "trace-list"]]
      row [label "Selected message" .. [class : "zone-head"], button ["Replay with current code", [on : "replay-events"]] .. [class : "trace-replay", hint : "Re-run retained messages against current source, without effects"]] .. [class : "trace-detail-head"]
      output (debug-value selected-event) .. [class : "open trace-payload"]
      label "State after this message" .. [class : "zone-head"]
      output (debug-value after) .. [class : "open trace-state"]
      label "Changed materialized fields" .. [class : "zone-head"]
      if (changes rows count = 0) [para "No materialized field changes shown." .. [class : "quiet"], column (changes rows each [entry | column [label (entry 1) .. [class : "trace-field"], row [column [label "Before" .. [class : "quiet"], output (entry 2)], column [label "After" .. [class : "quiet"], output (entry 3)]] .. [class : "trace-pair"]]]) .. [class : "trace-changes"]]
      if (changes more > 0) [para "Field comparison limited to the first 50 materialized fields." .. [class : "quiet"], nothing]
      if (effect-count > 0) [column ([label "{effect-count} effect requests suppressed" .. [class : "zone-head"]] .. (effects each [e | para "{e 1}{if (e 2 = "") ["", " · {e 2}"]}" .. [class : "quiet"]])) .. [class : "trace-effects"], nothing]
      if (running failed != false) [column [label "Last failed message (not applied)" .. [class : "zone-head"], output (debug-value (running failed)) .. [class : "open"], para (running fault) .. [class : "fault"]], nothing]
    ] .. [class : "events trace"])
  ]

#inspector : "the cell the caret is in: its name and line, how long it took, its value in full (a table, a tree) and what it was worked out from"
inspector :
  ide |
  cell : here ide
  if (cell = false) [para "Put the caret in a cell to see its value." .. [class : "quiet"], column [
    label "{if (cell name = "") ["a step", cell name]}, line {cell line}{if (cell ms >= 1) [", {cell ms} ms", ""]}" .. [class : "cell-name"]
    if (cell out = false) [nothing, output (cell out)]
    if (cell from count = 0) [nothing, column ([label "Worked out from"] .. (cell from each [source | para "{source 1}: {source 2}" .. [class : "quiet"]])) .. [class : "why"]]
  ]]

#the-zones : "the result: the map when it's shown (a box tapped goes to its cell), the page running, its events, the cell under the caret. And the library under Sprout's name, in the side's dark: the rings, a ring's words, a word's card, drawn by the host from Sprout's own files (a word's uses go to their line; Insert puts it at the caret, then shows the code on a phone; finding : a new number puts the keys in its search); the copyright line at its foot on a phone"
library-view : [ide | column [link ["../lab/sprout.html", [label "Sprout workspace"]] .. [class : "brand"], [tag : "library", on : [on : "goto"], done : [on : "zone", is : "code"], find : ide finding], para "Pages and their versions stay in this browser. © 2026 TaskIAP. Released under the MIT licence." .. [class : "fine"]]]
map-view : [ide | if (ide map) [[label "Map" .. [class : "zone-head"], [tag : "page-map", text : ide source, line : ide line, on : [on : "goto"]]], []]]
live-view : [ide | column (map-view ide .. [puzzle-said ide, preview-view ide, tutorial-said ide, events-view ide, label "Cell" .. [class : "zone-head"], inspector ide])]


#the-palette : "the command palette and Go to anything: a box to type a few letters into, what fits under it, the one chosen lit (arrow keys move, Enter does it, Escape closes)"
palette-view :
  ide |
  items : found ide
  lit : (ide chosen min (items count))
  hint : (ide palette match ["commands", "Type a command", "versions", "Find a version", "problems", "Find a problem", "examples", "Find an example", any, "Go to a cell, a page or a command"])
  box : text-box [text : ide query, hint : hint, kind : "name", live : true, on : [on : "query"], enter : [on : "pick"], up : [on : "move"]]
  shown : (items count times [place | item : items place, button [item 2, [on : "pick", is : place]] .. [active : (place = lit), class : "found", hint : item 1, key : item 4]])
  none : (if (items count = 0) [para (if (ide palette = "problems" and (ide query = "")) ["No problems: the page reads, and its tests pass.", "Nothing fits."]) .. [class : "quiet"], nothing])
  column ([box] .. shown .. [none, button ["Close", [on : "close"]] .. [key : "Escape", class : "close"]]) .. [class : "pop command-palette {ide palette}"]

#the-bar : "one slim bar: the page's name is Go to anything (Ctrl-P); its version; one line of what there is to say (told); how many problems it has (when it has any: the list, Ctrl-Shift-M); at a desk Random change and Run; Save (lit while changed; Copy on an example, which keeps it as the person's own); the commands (Ctrl-Shift-P); and at a desk the two zones' switches"
bar :
  ide problems |
  changed : (ide source != (ide saved))
  top-bar [
    link ["../lab/sprout.html", [label "Sprout"]] .. [class : "workspace-home", hint : "Sprout workspace"]
    button [if (ide name = "") ["Pages", ide name], [on : "palette", is : "anything"]] .. [key : "Mod-p", class : "name", hint : "{if (ide version = 0) ["not saved yet", "version {ide version}"]}{if (changed and (ide version > 0)) [", changed", ""]}: go to a cell, a page or a command"]
    told ide
    if (problems = 0) [nothing, button ["{problems} problem{if (problems = 1) ["", "s"]}", [on : "palette", is : "problems"]] .. [key : "Mod-Shift-m", class : "problems"]]
    if (ide fresh) [button ["Random change", [on : "surprise"]] .. [class : "wide surprise", hint : "Change one number at random"], nothing]
    button ["Run", [on : "run"]] .. [key : "Mod-Enter", class : "wide run"]
    if (ide fresh) [button ["Copy", [on : "remix"]] .. [key : "Mod-s", class : "remix", hint : "Keep this example as your own page"], button ["Save", [on : "save"]] .. [active : changed, key : "Mod-s", class : "save", hint : (if (changed) ["Not saved yet: {(ide saved changes-to (ide source)) take 4 join "; "}", "Saved"])]]
    button ["Commands", [on : "palette", is : "commands"]] .. [key : "Mod-Shift-p", class : "commands", hint : "Commands"]
    button ["Library", [on : "fold", is : "library"]] .. [active : ide library, class : "wide"]
    button ["Result", [on : "fold", is : "live"]] .. [active : ide live, class : "wide"]
  ]

#said-in-the-bar : "one line, only when there is something to say (the owner, 14DEC2026: show less at once, keep it a tap away), in the bar at a desk and a quiet strip over the foot of a phone's screen, so nothing is kept empty for it and nothing moves when it speaks: a draft to keep or discard; else a number just changed, with Undo; else the last thing done (said, then gone); else, on an example, Random change alone (its first number is marked Drag to change in the code). The version is the name's hint; what isn't saved yet is Save's (lit while there is any)"
told :
  ide |
  changed : (ide source != (ide saved))
  said-now : (true match
    ide draft != false, [para "Your draft from {ide draft at} isn't saved.", button ["Keep", [on : "keep-draft"]], button ["Discard", [on : "discard-draft"]]]
    ide undo != "", [para (ide undo), button ["Undo", [on : "undo"]] .. [class : "undo"], button ["Next", [on : "surprise"]] .. [class : "another"]]
    ide note != "", [para (ide note) .. [class : "quiet note flash-{ide noted mod 2}"]]
    ide fresh, [button ["Random change", [on : "surprise"]] .. [class : "another more invite"]]
    any, [])
  row said-now .. [class : "told"]

#the-foot : "on a phone, under the thumb: Code, Result and Library (a swipe goes between them too), and Run, the biggest thing on it"
foot : [ide | dock [segments [[["code", "Code"], ["live", "Result"], ["library", "Library"]], ide zone, [on : "zone"]], button ["Run", [on : "run"]] .. [key : "Mod-Enter", class : "run"]]]

#drawn : "the bar, the three zones (the code, the result, the library; side by side at a desk, a swipe apart on a phone) and the foot. The bench's class tells the host's play (2/ide/play.js) what it needs: the zone to show, clean when the page reads with no problem (its first clean run shimmers), fresh on an example not yet the person's own, kept and the page's name (the page a returning person gets), and two counts, nudge and back, that ask it to change a number at random and to take the last slide back"
draw :
  ide |
  problems : mistakes-of ide
  reads : (ide result != false and (ide result loads))
  column [
    bar [ide, problems count]
    puzzle-view ide
    row [
      column [code-of [ide, problems]] .. [class : "code"]
      column [live-view ide] .. [class : "live"]
      column [library-view ide] .. [class : "library"]
    ] .. [class : "zones"]
    tutorial-view ide
    foot ide
    if (ide palette = false) [nothing, palette-view ide]
    sheet-view ide
  ] .. [class : "bench zone-{ide zone}{if (ide library) [" with-library", ""]}{if (ide live) [" with-live", ""]}{if (reads and (problems count = 0)) [" clean", ""]}{if (ide fresh) [" fresh", ""]}{if (ide version > 0) [" kept", ""]}{if (ide numbers) [" numbers", ""]} nudge-{ide nudges} back-{ide backs} page-{ide name}", unsaved : (ide source != (ide saved))]

tests :
  look [start .. [name := "counter"], "title : 1"] result ok
  draw start tag = "column"
  (palette-view (start .. [palette := "commands"])) class = "pop command-palette commands"
  [fits ["svv", "Save a version"], fits ["vs", "Save"], fits ["", "x"]] = [true, false, true]
  (found (start .. [palette := "commands", query := "back"])) 1 2 = "Step the preview back an event"
  (found (start .. [palette := "anything", query := "zzq", pages := ["counter"]])) 1 2 = "New page zzq"
  (running : [first : [clicks : 0], state : [clicks : 2], events : ["add", "add"], replay : false], tried : start .. [preview := running, good := [page : [update : [state event | state clicks := (state clicks + 1), state]]]], [moment tried, (shown-state (travel [tried, 1])) clicks, moment (travel [tried, 9])]) = [2, 1, 2]
  (update [start, [on : "fold", is : "library"]]) library = true
  (shown : update [start, [on : "map"]], [shown map, shown zone, (update [shown, [on : "map"]]) map]) = [true, "live", false]
  (found (start .. [palette := "commands", query := "map"])) 1 2 = "Show or hide the map"
  (update [start .. [palette := "commands"], [on : "move", back : (0 - 1)]]) chosen = 2
  (found (look [start .. [name := "counter", palette := "problems"], "x : 1\ny : z"])) each [item | item 2] = ["line 2: unknown name z"]
  (found (start .. [palette := "examples", pages := ["counter", "example-03-cells-and-fields"]])) each [item | item 2] = ["Cells and fields"]
  (found (start .. [palette := "anything", query := "an exam"])) 1 2 = "Open an example"
  (found (start .. [palette := "commands"])) last 2 = "Send this page"
  (update [start, [on : "surprise"]]) nudges = 1
  (changed : update [start, [on : "changed", said : "line 3: 2 became 5"]], [changed undo, (update [changed, [on : "undo"]]) backs, (update [changed, [on : "edit", text : "title : 1"]]) undo]) = ["line 3: 2 became 5", 1, ""]
  (remixed [start .. [name := "life", fresh := true], [version : 1, at : "", pages : ["life"]]]) fresh = false
  (told (start .. [fresh := true])) 1 text = "Random change"
  (draw (start .. [zone := "code"])) class starts-with "bench zone-code with-live"
  (found (start .. [palette := "anything", query := "cookie", pages := ["counter", "puzzle-05-the-cookie-jar"]])) each [item | item 2] = ["The cookie jar", "New page cookie"]
  free-name [start .. [pages := ["jar", "jar-2", "ide"]], "jar"] = "jar-3"
  (shown : update [start, [on : "puzzles"]], [shown sheet, (sheet-view shown) class, (update [shown, [on : "sheet"]]) sheet]) = ["puzzles", "pop sheet puzzle-sheet", false]
  (sent : update [update [start, [on : "send"]], [on : "sent", link : "https://example.org/#page=p.YQ", said : "ready", share : false]], [sent sheet, sent sending link, (sheet-view sent) class]) = ["send", "https://example.org/#page=p.YQ", "pop sheet send-sheet"]
  (linked : update [start .. [pages := ["ide", "counter"]], [on : "link", name : "ide", text : "answer : (6 * 7)\n"]], [linked name, linked source, linked saved = (linked source), linked result ok]) = ["ide-2", "answer : (6 * 7)\n", true, true]
  (update [start, [on : "link", problem : "This link holds no page."]]) note = "This link holds no page."
  puzzled (look [start, "answer : 1"]) puzzle = false
  step-page [[name : "words", steps : [[file : "01-a"], [file : "02-b"]]], 2] = "tutorial-words-02-b"
  (found (start .. [palette := "anything", query := "secret", tutorials := [[name : "five-letters", title : "Five Letters", steps : [[file : "03-a-secret-word", title : "A secret word"]]]], pages := ["counter", "tutorial-five-letters-03-a-secret-word"]])) each [item | item 2] = ["Five Letters, step 1: A secret word", "New page secret"]
  (shown : update [start, [on : "tutorials"]], [shown sheet, (sheet-view shown) class]) = ["tutorials", "pop sheet tutorial-sheet"]
  (indexed : update [start, [on : "tutorial-index", index : [[name : "words", title : "Words", steps : [[file : "01-a", title : "A", summary : "x"], [file : "02-b", title : "B", summary : "y"]]]]]], [indexed tutorials 1 title, (tutorial-of [indexed, "words"]) steps count, tutorial-of [indexed, "none"]]) = ["Words", 2, false]
  tutorial-view start tag = "nothing"
  tutorial-said start tag = "nothing"
  (tutorial-view (start .. [tutorials := [[name : "words", title : "Words", steps : [[file : "01-a", title : "A", summary : "x"], [file : "02-b", title : "B", summary : "y"]]]], tutorial := [name : "words", number : 1, changes : false]])) class = "tutorial"
  puzzle-view start tag = "nothing"
  (p : [start : [count : 0], update : [s e | e match ["add", (s count := (s count + 1), s), "take", (s count := (s count - 1), s), "fault", fail "preview failure", any, s]]], r : preview-of [false, p, "", "v1", false], t : start .. [preview := r, good := [page : p]], a : poke [t, "add"], b : poke [a, "add"], c : travel [b, 1], d : poke [c, "take"], [moment b, (shown-state c) count, (shown-state d) count, d preview events, d preview branch]) = [2, 1, 0, ["add", "take"], 1]
  (p : [start : [count : 0], update : [s e | e match ["add", (s count := (s count + 1), s), "fault", fail "preview failure", any, s]]], t : start .. [preview := (preview-of [false, p, "", "v1", false]), good := [page : p]], a : poke [t, "add"], b : poke [a, "fault"], [moment b, (shown-state b) count, b preview failed, b preview events]) = [1, 1, "fault", ["add"]]
  (p : [start : [count : 0], update : [s e | if (e = "add") [(s count := (s count + 1), s), s]]], q : [start : [count : 0], update : [s e | if (e = "add") [(s count := (s count + 2), s), s]]], t : start .. [preview := (preview-of [false, p, "", "v1", false]), good := [page : p]], a : poke [poke [t, "add"], "add"], b : rebuild-preview [a preview, q, "v2"], [b frames count, b state count, b frames 1 state count, b trace-source]) = [2, 4, 2, "v2"]
  (p : [start : [count : 0], update : [s e | if (e = "add") [(s count := (s count + 1), s), s]]], q : [start : [count : 0], update : [s e | if (e = "add") [fail "replay error", s]]], t : start .. [preview := (preview-of [false, p, "", "v1", false]), good := [page : p]], a : poke [poke [t, "add"], "add"], b : rebuild-preview [a preview, q, "v2"], [b frames count, b events count, b failed-at, b state count]) = [0, 2, 1, 0]
  (p : [start : [count : 0], update : [s e | if (e = "send") [([text : "not dispatched"] notify, s count := (s count + 1), s), s]]], t : start .. [preview := (preview-of [false, p, "", "v1", false]), good := [page : p]], a : poke [t, "send"], [a preview frames 1 effect-count, a preview frames 1 effects 1 1, (shown-state a) count]) = [1, "notify", 1]
  (p : [start : [count : 0], update : [s e | if (e = "add") [(s count := (s count + 1), s), s]]], t : start .. [preview := (preview-of [false, p, "", "v1", false]), good := [page : p]], a : (((history-limit + 1) times [i | "add"]) fold [t, poke]), [a preview offset, a preview frames count, a preview first count, (shown-state a) count]) = [1, 200, 1, 201]
