title : "Sprout editor"
kind : "app"
about : "A page is a notebook: each of its fields is a cell, with its value shown under it. Tap a cell to edit it; the cells that use it run again as you type, and a cell waiting on a mistake says so.

This editor is a page too. Open it from the list and change it: the change runs at once, without a reload. A broken edit doesn't stop it: the last good version keeps running, and the mistake shows in its cell. Save keeps a version in this browser's database."
requires : ["save", "swap", "draft", "apps"]

start :
  self : "editor", today : "", name : "", source : "", saved : "", version : 0, at : "", opens : 0
  pages : [], cells : [], drawn : [], focus : 0, result : false, good : false, preview : false, note : "", history : [], draft : false, drafted : ""
  live-of : "", live : false, shared : false, console : false, blocks : 0, pick : false, find : "", undo : [], redo : [], typing : false

#cells-are-the-truth : "the cells (each with its text, and the blank lines after it) make the source; an edit changes one cell"
join-cells : [cs | (cs each [c | c text .. (c gap)]) join ""]

#preview-kept : "an app page runs in its draw cell, from its start and the begin event the host gives an app (today, and its records or samples: their saves not carried out); or, opened over the app (Edit), from the app's live state; its state is kept while the page's start stays the same"
preview-of :
  old page today live |
  r : true match
    old != false and (old start = (page start)), false
    old = false and (live != false), [ok : true, value : live]
    any, guard [page update, [page start, [on : "begin", today : today]]]
  if (r = false) [old, [start : page start, state : if (r ok) [r value, page start], fault : if (r ok) ["", r errors 1], line : 0, failed : false]]

#look-checks : "new cells: the source checked (each cell's value and mistakes; while typing, the tests cell waits until typing rests); the last check that reads is kept, and while the page doesn't read the preview stays (drawn by that check's page), so nothing jumps under the fingers"
look :
  s cs |
  whole : join-cells cs
  r : if (s typing) [check-typed whole, check whole]
  runs : r loads and (r runs) and (s name != (s self))
  split : r loads and (r cells count != (cs count))
  s .. [
    source := whole, result := r, cells := if (r loads) [r cells, cs], good := if (r loads) [r, s good]
    opens := if (split) [s opens + 1, s opens], preview := if (runs) [preview-of [s preview, r page, s today, if (s name = (s live-of)) [s live, false]], if (r loads) [false, s preview]]
  ]

#swaps-itself : "an edit; when the page is this editor and it runs, the editor swaps to it at once"
apply :
  s cs |
  t : look [s, cs]
  if (t result ok and (t name = (t self))) [([name : t name, source : t source] swap, t), t]

#a-whole-page : "a page opened: its cells, or one cell holding it all when it doesn't read"
opened :
  s p |
  r : check (p source)
  one : (bare [p source, "\n"]) .. [errors := r errors, status := "error"]
  look [s .. [name := p name, saved := p source, version := p version, at := p at, opens := s opens + 1, focus := 0, preview := false, note := "", draft := if (p has "draft") [p draft, false], drafted := "", shared := if (p has "shipped") [p shipped, s shared]], if (r loads) [r cells, [one]]]

#drafts-in-sqlite : "edits not saved are kept as a draft in SQLite (iPhone Safari leaves a page without asking): when typing rests, a card closes, cells move, or the page is left; one back where it was saved clears it. The next open offers it: keep or discard"
drafting :
  s on |
  due : on match ["rest", true, "focus", true, "add", true, "delete", true, "move", true, "leaving", true, any, false]
  want : if (s source = (s saved)) ["", s source]
  if (due and (s name != "") and (want != (s drafted))) [([name : s name, base : s version, source : want] draft, s .. [drafted := want]), s]
keep-draft : [s | d : s draft, (opened [s, [name : s name, source : d source, version : s version, at : s at]]) .. [saved := s saved, drafted := d source, note := "the draft from {d at} kept: Save makes it a version"]]
discard-draft : [s | ([name : s name, base : s version, source : ""] draft, s .. [draft := false, note := "the draft was discarded"])]

#history-from-sqlite : "the page's earlier versions (kept in SQLite, only ever added): History lists them, newest first; pressing one opens it, and its draw cell runs it; Save makes it the latest again"
history : [s | if (s history count > 0) [s .. [history := []], s .. [history := s name versions]]]
old-version : [s n | (v : (s history keep [x | x version = n]) 1, (opened [s .. [history := []], v]) .. [note := "version {n} of {s name}, {v at}, {v origin}: Save makes it the latest"])]
#changes-as-sentences : "said [sentences, lead]: what changed, in plain words (the host's versions gives them for each version, changes-to for an edit not saved yet): the first four, and how many more"
said : [cs lead | n : cs count, if (n = 0) [nothing, para "{lead}{(cs take 4) join "; "}{if (n > 4) ["; and {n - 4} more", ""]}" .. [class : "quiet"]]]
saved : [s v | s .. [saved := s source, version := v version, at := v at, pages := v pages, draft := false, drafted := "", note := "saved {s name} as version {v version}, {v at}"]]
edit-cell : [cs i t | (cs count) times [k | if (k = i) [(cs k) .. [text := t], cs k]]]
swap-cells : [cs i j | (cs count) times [k | if (k = i) [cs j, if (k = j) [cs i, cs k]]]]
#a-bare-card : "a card before its page is checked: its text and the blank lines after it, nothing worked out yet"
bare : [t gap | [name : "", text : t, gap : gap, line : 1, uses : [], note : false, gist : "", ran : false, ms : 0, errors : [], values : [], out : false, status : "fresh", why : "", from : []]]
new-cell : [cs | bare ["cell-{cs count + 1} : 0", "\n\n"]]
#typing-keeps-the-card : "while a card is typed in it stays one card, even when its text has become two cells (a note and its cell) or none; it is split into its cells when it's closed or another is opened, so no keystroke is lost to a card redrawn under the fingers"
typed : [s cs | t : apply [s, cs], if (t result loads and (t result cells count != (cs count))) [t .. [cells := cs, opens := s opens], t]]
#cards-move-down : "the place, after a card typed into was split into its cells, of the card that was at place at: the cards after the split one move down by its extra cells"
moved : [s cs t at | if (s focus > 0 and (s focus < at) and (t result loads)) [at + (t cells count) - (cs count), at]]
#new-page : "a page started from a name (spaces become hyphens): a title cell, nothing saved until Save; a name already kept opens that page"
new-page : [s n | if (n = "") [s, if (s pages keep [p | p = n] count > 0) [opened [s .. [history := []], n read], (opened [s .. [history := []], [name : n, source : "title : \"{n}\"\n", version : 0, at : "", shipped : false]]) .. [note := "a new page, {n}: Save keeps it"]]]]

#poke-the-preview : "an event inside the preview goes to the page's own update; its effects are not carried out; a mistake shows under the preview, where you were looking, with its line to open and the event kept: fix the cell and Run it again (Smalltalk's fix and continue)"
poke :
  s e |
  p : s preview
  r : guard [s result page update, [p state, e]]
  if (r ok) [s .. [preview := p .. [state : r value, fault : "", failed : false]], s .. [preview := p .. [fault : r errors 1, line : r line, failed : e]]]
#cell-at : "the place of the cell that holds line n"
cell-at : [s n | (s cells keep [c | c line <= n]) count]

#in-place : "the editor opened over an app (its Edit button): that app's own page, its preview the app's live state (the records it shows now); else the counter"
begun : [s page | if (page = "") [opened [s, "counter" read], opened [s .. [live-of := page, live := page live], page read]]]

#console : "one step run against the preview's state (named state) and the page's cells, as irb's or Lua's prompt: its value shown as a cell's is (any kind's records too: \"rfis\" records is a grid); a step that would save says so, and is carried out only when Run it is pressed"
console : [s t | if (s preview = false or (t = "")) [s .. [console := false], s .. [console := (t run-step [page : s result page, state : s preview state, real : false]) .. [text : t, done : false]]]]
run-it : [s | c : s console, s .. [console := (c text run-step [page : s result page, state : s preview state, real : true]) .. [text : c text, done : true]]]
console-view :
  s |
  c : s console
  said : if (c = false or (c ok and (c effects count > 0))) [nothing, if (c ok) [output (c out) .. [class : "open"], para (c error) .. [class : "fault"]]]
  saves : if (c = false or (c effects count = 0)) [nothing, if (c done) [para "Carried out: {c effects join "; "}", row [para "Not carried out: {c effects join "; "}" .. [class : "fault"], button ["Run it", [on : "run-it"]]]]]
  column [text-box [text : if (c = false) ["", c text], hint : "a step, as state rfis count", kind : "name", on : [on : "console"]], said, saves] .. [class : "console"]

#fault-of : "a preview's mistake: what it was, the line to open, and the event to run again once it's fixed"
fault-of : [s | p : s preview, if (p fault = "") [nothing, column [para "The preview's last event was not kept: {p fault}" .. [class : "fault"], row [if (p line > 0) [button ["Open line {p line}", [on : "focus", at : cell-at [s, p line]]], nothing], button ["Run it again", [on : "again"]]]]]]

#the-app-live : "over an app: the console on top (always in reach), then the app as its page draws it now, from its live state, its events going to the page's update (nothing saved)"
app-pane : [s | column [label "{s live-of}, live: a preview, nothing here is saved", console-view s, frame [[on : "preview"], (guard [s good page draw, s preview state]) value], fault-of s]]

#blocks : "a cell as blocks (Text ⇄ Blocks on its card), drawn from the reader's own tree, so blocks and text are one program: the text stays the truth, every character of it in a block or between two, so switching back gives the same text. Sprout's shape is the blocks' shape: the cell a container; each step a row; a send a chip joined to the next; a path (state rfis i status) one joined group; [ ] a held slot, a mouth; ( ) an inline reporter; match's pairs key → result rows; a bind or rebind row its target (:, :=) and its value; a # field a note flag. An edit with blocks (a slot filled from the palette, a row moved, copied or deleted) is written as text, checked by the reader (never a mistake of writing) and runs like a keystroke"
block :
  s e |
  f : if (e act = "typed") [s pick .. [act := "fill", put : s find], e]
  ~was : s cells (s focus) text
  #undo-redo : "every edit made with blocks can be taken back (undo) and made again (redo): the cell's text before it is kept"
  r : f act match ["pick", false, "row", false, "close", false, "undo", false, "redo", false, any, was block-edit f]
  back : [a b | xs : s get a, if (xs count = 0) [s, (typed [s .. [pick := false, note := ""], edit-cell [s cells, s focus, xs last]]) with [a, xs take (xs count - 1)] with [b, (s get b) .. [was]]]]
  true match
    f act = "undo", back ["undo", "redo"]
    f act = "redo", back ["redo", "undo"]
    r = false, s .. [pick := if (f act = "close") [false, f], find := "", note := ""]
    r ok, typed [s .. [pick := false, find := "", note := "", undo := s undo .. [was], redo := []], edit-cell [s cells, s focus, r text]]
    any, s .. [note := r error]

#palette : "what can fill the tapped slot, in thumb reach, grouped by the thing in hand: after a name whose value is known, its fields and its kind's words first (after state rfis: keep, sort, count…); then the names made in this cell, what's in reach (the page's cells with their values, the rings' words with their note's example) and the other kinds' words; the box finds one as you type a few letters, or puts what's typed (a number, a text in quotes) on Enter. A row's grip, tapped: what the row gives now, run on its own, and delete, copy or close"
palette :
  s t c |
  p : s pick
  shown : [xs | (xs take 30 each [x | word [x 1, x 2]]) .. (if (xs count > 30) [[para "and {xs count - 30} more: type a few letters to find them" .. [class : "quiet"]], []])]
  word : [w hint | row [button [w, [on : "block", act : "fill", from : p from, to : p to, put : w]], para hint .. [class : "quiet"]] .. [class : "word"]]
  fits : [w | s find = "" or (w starts-with (s find))]
  close : button ["Close", [on : "block", act : "close"]]
  words : s result words
  held : if (p has "before" and (p before != "")) [words keep [x | x w = (p before) and (x kind != "")], []]
  kind : if (held count = 0) ["", held 1 kind]
  ~first : if (held count = 0) [[], (held 1 fields keep fits each [w | [w, "a field of {p before}"]]) .. (words keep [x | x of = kind and (fits (x w))] each [x | [x w, "{kind}: {x hint}"]])]
  ~mine : t names keep [w | w != (c name) and (fits w)] each [w | [w, "a name in this cell"]]
  ~reach : words keep [x | x of = "" and (fits (x w))] each [x | [x w, x hint]]
  ~kinds : if (s find = "") [[], words keep [x | x of != "" and (x of != kind) and (fits (x w))] each [x | [x w, "{x of}: {x hint}"]]]
  ran : if (p act != "row" or (s preview = false)) [false, (p text) run-step [page : s result page, state : s preview state, real : false]]
  gives : if (ran = false) [nothing, if (ran ok) [column [label "Gives now", output (ran out)], para "Run on its own: {ran error}" .. [class : "quiet"]]]
  if (p act = "row")
    column [row [label "Row {p row + 1}", button ["Delete row", p .. [act := "delete"]], button ["Copy row", p .. [act := "copy"]], close], gives] .. [class : "palette"]
    column ([
      row [label "In place of {p word}", if (p has "whole") [button ["the whole path", [on : "block", act : "pick", from : p whole 1, to : p whole 2, word : p whole 3]], nothing], close]
      text-box [text : s find, hint : "find a word, or type a value and press Enter", kind : "name", live : true, on : [on : "find"], enter : [on : "block", act : "typed"]]
      if (s note = "") [nothing, para (s note) .. [class : "fault"]]
    ] .. (shown (first .. mine .. reach .. kinds))) .. [class : "palette"]

#blocks-of : "the open card's cell as blocks: each row's value now beside it and its mistake under it (lines counted from the cell's first), the chosen slot or row lit, Undo and Redo; the palette under them while something is picked"
blocks-of :
  s c |
  t : c text blocks
  p : s pick
  own : [l | l - (c line) + 1]
  column [
    if (t ok) [block-view [tree : t, on : [on : "block"], chosen : if (p = false) [[], if (p act = "row") [p rows (p row + 1), [p from, p to]]], values : c values each [v | [own (v 1), v 2]], errors : c errors each [e | [own (e line), e message]]], para "Blocks show a cell that reads: {t error}" .. [class : "fault"]]
    row [button ["Undo", [on : "block", act : "undo"]] .. [class : if (s undo count = 0) ["quiet", ""]], button ["Redo", [on : "block", act : "redo"]] .. [class : if (s redo count = 0) ["quiet", ""]]] .. [class : "tools"]
    if (p = false) [if (s note = "") [nothing, para (s note) .. [class : "fault"]], palette [s, t, c]]
  ]

move :
  s i by |
  j : i + by
  if (j < 1 or (j > (s cells count))) [s, apply [s .. [focus := j, opens := s opens + 1], swap-cells [s cells, i, j]]]

update :
  before event |
  #leaving-keeps-a-draft : "opening another page keeps this one's edits not saved as its draft first"
  state : if (event on match ["open", true, "new", true, "version", true, any, false]) [drafting [before, "leaving"], before]
  next : event on match
    "begin", if (event again) [state, begun [state .. [self := event self, pages := event pages, today := event today], event edit]]
    "open", opened [state .. [history := []], event name read]
    "new", new-page [state, event text words join "-"]
    "history", history state
    "version", old-version [state, event n]
    "focus", (t : apply [state .. [focus := 0, opens := state opens + 1, blocks := 0, pick := false, undo := [], redo := []], state cells], t .. [focus := if (event at = 0) [0, moved [state, state cells, t, event at]]])
    "edit", typed [state .. [typing := true], edit-cell [state cells, event at, event text]]
    "rest", if (state typing) [typed [state .. [typing := false], state cells], state]
    "move", move [state, event at, event by]
    "delete", apply [state .. [focus := 0, opens := state opens + 1], (state cells take (event at - 1)) .. (state cells drop (event at))]
    "add", (cs : (state cells take (event at)) .. [new-cell (state cells)] .. (state cells drop (event at)), t : apply [state .. [opens := state opens + 1], cs], t .. [focus := moved [state, cs, t, event at + 1]])
    "save", saved [state, [name : state name, source : state source] save]
    "preview", poke [state, event event]
    "again", if (state preview = false or (state preview failed = false)) [state, poke [state, state preview failed]]
    "console", console [state, event text]
    "blocks", state .. [blocks := if (state blocks = (event at)) [0, event at], pick := false, find := "", note := ""]
    "block", block [state, event]
    "find", state .. [find := event text]
    "run-it", run-it state
    "keep-draft", keep-draft state
    "discard-draft", discard-draft state
    "swap-failed", state .. [note := "the editor kept running its last good version: {event message}"]
    any, state
  kept-cards (drafting [next, event on])

#a-cell-says : "what a cell's chip says: nothing when it's fresh"
says :
  c broken |
  if (broken)
    "stale: the page doesn't read yet"
    c status match
      "stale", "stale: waits for {c why}"
      "error", "mistake"
      "note", "note"
      any, ""

#one-cell : "a cell as a card: its state, its code (a text box when it's the one being edited), its value under it"
card-of :
  s i c broken |
  focused : s focus = i
  status : if (broken) ["stale", c status]
  #time-taken : "the profiler: how long the cell's own code took when it last ran, when that's 1 ms or more"
  took : if (broken or (c ms < 1)) [nothing, chip "{c ms} ms" .. [class : "quiet"]]
  head : if (says [c, broken] = "" and (took = nothing)) [nothing, row [if (says [c, broken] = "") [nothing, chip (says [c, broken])], took]]
  code : if (focused and (s blocks = i))
    blocks-of [s, c]
    if (focused) [code-edit [text : c text, line : c line, key : "{s name} {s opens}", on : [on : "edit", at : i], save : [on : "save"], rest : [on : "rest"], values : c values, errors : c errors, words : if (s result = false) [[], s result words]], if (c note) [nothing, code-view [text : c text, line : c line, values : if (s focus = 0) [c values, []]]]]
  shown : true match
    c note, para (c gist) .. [class : "note"]
    status = "error" and (focused = false), column (c errors each [e | para "Line {e line}: {e message}" .. [class : "fault"]])
    c name = "draw" and (s preview != false) and (s live-of != (s name)), column [frame [[on : "preview"], (guard [s good page draw, s preview state]) value], fault-of s]
    c out = false, nothing
    any, output (c out)
  #why-this-value : "the open card says what its value was worked out from: each cell it reads, with that cell's value now"
  why : if (focused and (c from count > 0)) [column ([label "Worked out from"] .. (c from each [p | para "{p 1}: {p 2}" .. [class : "quiet"]])) .. [class : "why"], nothing]
  tools : row [button ["Up", [on : "move", at : i, by : -1]], button ["Down", [on : "move", at : i, by : 1]], button ["Delete", [on : "delete", at : i]], button ["Add below", [on : "add", at : i]], button [if (s blocks = i) ["Text", "Blocks"], [on : "blocks", at : i]], button ["Close", [on : "focus", at : 0]]] .. [class : "tools"]
  card [name : c name, uses : c uses, status : status, pulse : if (c ran and (broken = false)) [s result seq, 0], focus : focused, on : [on : "focus", at : i]] .. [
    head, if (focused or (c note = false)) [code, nothing], shown, why, if (focused) [tools, nothing]
  ]

#cards-drawn-once : "each card's view is kept in the state with what it was drawn from (its place, its cell, whether the page reads, whether a card is open and whether it is this one); after an event only the cards whose cell or place changed, or that ran, are drawn again, and the open card and the draw cell's preview always"
kept-cards :
  s |
  broken : s result != false and (s result loads = false)
  old : s drawn
  s .. [drawn := (s cells count) times [i |
    c : s cells i
    k : [i, c, broken, s focus = 0, s focus = i]
    fixed : s focus != i and (c name != "draw") and (c ran = false) and (i <= (old count)) and (old i key = k)
    if (fixed) [old i, [key : k, view : card-of [s, i, c, broken]]]
  ]]

draw :
  s |
  changed : s source != (s saved)
  broken : s result != false and (s result loads = false)
  live : s live-of != "" and (s name = (s live-of)) and (s preview != false)
  notebook : column
    row [heading title, chip "{s name}, version {s version}{if (changed) [" (changed)", ""]}", button ["History", [on : "history"]] .. [active : s history count > 0], button ["Save", [on : "save"]] .. [active : changed]] .. [unsaved : changed]
    #here-be-dragons : "a page that came with the site is everyone's: said plainly, every time it's open"
    if (s shared) [para "Here be dragons: {s name} is shared. Everyone who opens it gets what you Save; until then your changes are a draft, seen only here." .. [class : "dragons"], nothing]
    if (s draft = false) [nothing, row [para "Draft from {s draft at}: keep or discard", button ["Keep", [on : "keep-draft"]], button ["Discard", [on : "discard-draft"]]] .. [class : "draft"]]
    if (changed and (s name != "")) [said [s saved changes-to (s source), "Not saved yet: "], nothing]
    if (s history count = 0) [nothing, column (s history each [v | column [button ["version {v version}, {v at}, {v origin}", [on : "version", n : v version]] .. [active : v version = (s version)], said [v changes, ""]]]) .. [class : "history"]]
    if (s live-of != "") [nothing, row ((s pages each [n | button [n, [on : "open", name : n]] .. [active : n = (s name)]]) .. [text-box [text : "", hint : "a new page's name", kind : "name", on : [on : "new"]]])]
    if (s name = (s self)) [para "This is the editor itself: a change that runs takes effect here as you type.", nothing]
    if (s note = "") [nothing, para (s note)]
    column (s drawn each [d | d view]) .. [class : "cells"]
    row [button ["Add a cell", [on : "add", at : s cells count]]]
    if (live or (s preview = false)) [nothing, console-view s]
  if (live) [split [pane ["cells", [notebook]] .. [active : true], pane ["app", [app-pane s]] .. [active : true]] .. [class : "live"], notebook]

tests :
  look [start .. [name := "counter"], [[text : "title : 1", gap : "\n"]]] result ok
  look [start, [[text : "x : (", gap : "\n"]]] result loads = false
  edit-cell [[[text : "a"], [text : "b"]], 2, "c"] 2 text = "c"
  swap-cells [[1, 2, 3], 1, 2] = [2, 1, 3]
  draw start tag = "column"
  (t : old-version [start .. [name := "counter", history := [[name : "counter", source : "title : 2", version : 1, at : "04DEC2026 09:00", origin : "shipped"]]], 1], [t version, t history, t note]) = [1, [], "version 1 of counter, 04DEC2026 09:00, shipped: Save makes it the latest"]
  (said [["start count changed from 0 to 5", "a cell close was added", "b", "c", "d"], ""]) text = "start count changed from 0 to 5; a cell close was added; b; c; and 1 more"
  (said [["a cell close was added"], "Not saved yet: "]) text = "Not saved yet: a cell close was added"
  said [[], ""] = nothing
  (kept-cards (look [start .. [name := "counter"], [[text : "a : 1", gap : "\n"], [text : "b : a", gap : "\n"]]])) drawn count = 2
  (drafting [start .. [name := "counter", source := "a", saved := "b"], "rest"]) drafted = "a"
  (drafting [start .. [name := "counter", source := "a", saved := "b"], "edit"]) drafted = ""
  (drafting [start .. [name := "counter", source := "b", saved := "b", drafted := "a"], "focus"]) drafted = ""
  cell-at [[cells : [[line : 1], [line : 4], [line : 9]]], 5] = 2
  (preview-of [false, [start : [n : 0]], "", [n : 5]]) state = [n : 5]
  (block [start, [on : "block", act : "pick", from : 4, to : 9, word : "count"]]) pick to = 9
  (block [start .. [pick := [act : "pick"], find := "co"], [on : "block", act : "close"]]) pick = false
  (block [start .. [note := "x"], [on : "block", act : "undo"]]) note = "x"
