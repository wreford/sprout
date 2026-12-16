title : "Sprout editor"
kind : "app"
about : "A page's code on one surface, each line's value quiet at its end, the page running beside it as you type; a line with a mistake is underlined where it is, with its fix.

This editor is a page too. Open it from the page switcher and change it: the change runs at once, without a reload. A broken edit doesn't stop it: the last good version keeps running, and the mistake shows at its line. Save keeps a version in this browser's database."
requires : ["save", "swap", "draft", "apps"]

start :
  self : "editor", today : "", name : "", source : "", saved : "", version : 0, at : "", opens : 0
  pages : [], result : false, good : false, lines : 0, preview : false, note : "", history : [], draft : false, drafted : ""
  live-of : "", live : false, shared : false, console : false, peeked : [], undo : [], redo : [], typing : false
  line : 1, jump : [0, 0], menu : "", show : "code", inspect : false

#preview-kept : "an app page runs in the preview, from its start and the begin event the host gives an app (today, and its records or samples: their saves not carried out); or, opened over the app (Edit), from the app's live state; its state is kept while the page's start stays the same"
preview-of :
  old page today live |
  r : (true match
    old != false and (old start = (page start)), false
    old = false and (live != false), [ok : true, value : live]
    any, guard [page update, [page start, [on : "begin", today : today]]])
  if (r = false) [old, [start : page start, state : (if (r ok) [r value, page start]), fault : (if (r ok) ["", r errors 1]), line : 0, failed : false]]

#look-checks : "new text: the page checked (each cell's value and mistakes; while typing, the tests cell waits until typing rests); the last check that reads is kept as good, with its count of lines, and while the page doesn't read the preview stays (drawn by that check's page), so nothing jumps under the fingers"
look :
  s text |
  r : (if (s typing) [check-typed text, check text])
  runs : (r loads and (r runs) and (s name != (s self)))
  s source := text
  s result := r
  s good := (if (r loads) [r, s good])
  s lines := (if (r loads) [text split "\n" count, s lines])
  s preview := (if (runs) [preview-of [s preview, r page, s today, if (s name = (s live-of)) [s live, false]], if (r loads) [false, s preview]])
  s

#swaps-itself : "an edit; when the page is this editor and it runs, the editor swaps to it at once"
apply :
  s text |
  t : look [s, text]
  if (t result ok and (t name = (t self))) [([name : t name, source : t source] swap, t), t]

#a-whole-page : "a page opened: its text in the code box, its caret on line 1, menus closed"
opened :
  s p |
  s name := p name
  s saved := p source
  s version := p version
  s at := p at
  s opens := (s opens + 1)
  s preview := false
  s note := ""
  s menu := ""
  s history := []
  s line := 1
  s draft := (if (p has "draft") [p draft, false])
  s drafted := ""
  s shared := (if (p has "shipped") [p shipped, s shared])
  look [s, p source]

#drafts-in-sqlite : "edits not saved are kept as a draft in SQLite (iPhone Safari leaves a page without asking): when typing rests, a block edit or Run, or the page is left; one back where it was saved clears it. The next open offers it: keep or discard"
drafting :
  s on |
  due : (on match ["rest", true, "block", true, "run", true, "leaving", true, any, false])
  want : (if (s source = (s saved)) ["", s source])
  go : (due and (s name != "") and (want != (s drafted)))
  if (go) [[name : s name, base : s version, source : want] draft, false]
  s drafted := (if (go) [want, s drafted])
  s
keep-draft : [s | d : s draft, t : opened [s, [name : s name, source : d source, version : s version, at : s at]], t saved := s saved, t drafted := d source, t note := "the draft from {d at} kept: Save makes it a version", t]
discard-draft : [s | [name : s name, base : s version, source : ""] draft, s draft := false, s note := "the draft was discarded", s]

#history-from-sqlite : "the page's earlier versions (kept in SQLite, only ever added): History opens them, newest first; pressing one opens it, and the preview runs it; Save makes it the latest again"
history :
  s |
  open : (s menu != "history")
  s menu := (if (open) ["history", ""])
  s history := (if (open) [s name versions, []])
  s
old-version : [s n | v : (s history keep [x | x version = n]) 1, t : opened [s, v], t note := "version {n} of {s name}, {v at}, {v origin}: Save makes it the latest", t]
#changes-as-sentences : "said [sentences, lead]: what changed, in plain words (the host's versions gives them for each version, changes-to for an edit not saved yet): the first four, and how many more"
said : [cs lead | n : cs count, if (n = 0) [nothing, para "{lead}{(cs take 4) join "; "}{if (n > 4) ["; and {n - 4} more", ""]}" .. [class : "quiet"]]]
saved : [s v | s saved := s source, s version := v version, s at := v at, s pages := v pages, s draft := false, s drafted := "", s note := "saved {s name} as version {v version}, {v at}", s]

#new-page : "a page started from a name (spaces become hyphens): a title cell, nothing saved until Save; a name already kept opens that page"
new-page :
  s n |
  fresh : [s | t : opened [s, [name : n, source : "title : \"{n}\"\n", version : 0, at : "", shipped : false]], t note := "a new page, {n}: Save keeps it", t]
  true match
    n = "", s
    s pages keep [p | p = n] count > 0, opened [s, n read]
    any, fresh s

#run : "Run (Ctrl-Enter, ⌘-Enter): the page checked now, its tests too, and its preview started again from its start"
run : [s | s typing := false, s preview := false, apply [s, s source]]

#poke-the-preview : "an event inside the preview goes to the page's own update; its effects are not carried out; a mistake shows under the preview, where you were looking, with its line to go to and the event kept: fix the line and run it again (Smalltalk's fix and continue)"
poke :
  s e |
  p : s preview
  r : guard [s good page update, [p state, e]]
  p state := (if (r ok) [r value, p state])
  p fault := (if (r ok) ["", r errors 1])
  p line := (if (r ok) [p line, r line])
  p failed := (if (r ok) [false, e])
  s preview := p
  s

#cells-of-the-page : "the cell holding line n: the last that starts at or before it (0 above the first, or while the page doesn't read)"
cell-at : [s n | if (s result != false and (s result loads)) [(s result cells keep [c | c line <= n]) count, 0]]
here : [s | i : cell-at [s, s line], if (i = 0) [false, s result cells i]]
#a-cell-edited : "a cell's lines replaced with new text (an edit made with blocks): the rest of the page as it was, the code box given the new text"
edited :
  s c t |
  ls : (s source split "\n")
  s opens := (s opens + 1)
  apply [s, ((ls take (c line - 1)) .. (t split "\n") .. (ls drop (c line - 1 + (c text split "\n" count)))) join "\n"]

#in-place : "the editor opened over an app (its Edit button): that app's own page, its preview the app's live state (the records it shows now); else the counter"
begun :
  s page |
  s live-of := page
  s live := (if (page = "") [false, page live])
  opened [s, if (page = "") ["counter" read, page read]]

#console : "one step run against the preview's state (named state) and the page's cells, as irb's or Lua's prompt: its value shown in full (any kind's records too: \"rfis\" records is a grid); a step that would save says so, and is carried out only when Run it is pressed"
console : [s t | if (s preview = false or (t = "")) [s .. [console := false], s .. [console := (t run-step [page : (s good page), state : (s preview state), real : false]) .. [text : t, done : false]]]]
run-it : [s | c : s console, s .. [console := (c text run-step [page : (s good page), state : (s preview state), real : true]) .. [text : c text, done : true]]]
console-view :
  s |
  c : s console
  said : (if (c = false or (c ok and (c effects count > 0))) [nothing, if (c ok) [output (c out) .. [class : "open"], para (c error) .. [class : "fault"]]])
  saves : (if (c = false or (c effects count = 0)) [nothing, if (c done) [para "Carried out: {c effects join "; "}", row [para "Not carried out: {c effects join "; "}" .. [class : "fault"], button ["Run it", [on : "run-it"]]]]])
  column [text-box [text : (if (c = false) ["", c text]), hint : "a step, as state rfis count", kind : "name", on : [on : "console"]], said, saves] .. [class : "console"]

#fault-of : "a preview's mistake: what it was, the line to go to, and the event to run again once it's fixed"
fault-of : [s | p : s preview, if (p fault = "") [nothing, column [para "The preview's last event was not kept: {p fault}" .. [class : "fault"], row [if (p line > 0) [button ["Go to line {p line}", [on : "goto", line : p line]], nothing], button ["Run it again", [on : "again"]]]]]]

#blocks : "a cell as blocks (the Blocks pane, for the cell the caret is in), drawn from the reader's own tree, so blocks and text are one program: the text stays the truth, every character of it in a block or between two, so switching back gives the same text. Sprout's shape is the blocks' shape: the cell a container; each step a row; a send a chip joined to the next; a path (state rfis i status) one joined group; [ ] a held slot, a mouth; ( ) an inline reporter; match's pairs key → result rows; a bind or rebind row its target (:, :=) and its value; a # field a note flag. An edit with blocks (a slot filled from the palette, a row moved, copied or deleted) is written as text, checked by the reader and the slot rules (never a mistake of writing, never a broken program) and runs like a keystroke"
block :
  s e |
  c : here s
  ~was : c text
  ~r : (e act match ["peek", false, "undo", false, "redo", false, any, was block-edit e])
  #undo-redo : "every edit made with blocks can be taken back (undo) and made again (redo): the cell's text before it is kept"
  back : [a b | xs : (s get a), if (xs count = 0) [s, (edited [s .. [note := ""], c, xs last]) with [a, xs take (xs count - 1)] with [b, (s get b) .. [was]]]]
  #peek : "the palette asks what some steps give here (a path's steps, a row, each word in place): each run on its own against the preview's state, nothing carried out (Smalltalk's inspect)"
  true match
    c = false, s
    e act = "peek", (s peeked := (if (s preview = false) [[], e texts each [t | [t, t run-step [page : (s good page), state : (s preview state), real : false]]]]), s)
    e act = "undo", back ["undo", "redo"]
    e act = "redo", back ["redo", "undo"]
    r ok, (s note := "", s undo := s undo .. [was], s redo := [], edited [s, c, r text])
    any, (s note := r error, s)

#blocks-of : "the caret's cell as blocks: each row's value now beside it and its mistake under it (lines counted from the cell's first), Undo and Redo, the last refusal; the palette (the host draws it at once, from the words in reach) and what the steps it asked about give"
blocks-of :
  s |
  c : here s
  t : (if (c = false) [false, c text blocks])
  own : [l | l - (c line) + 1]
  true match
    c = false, para (if (s result != false and (s result loads)) ["Put the caret in a cell to see it as blocks.", "Blocks show a page that reads: mend the line marked first."]) .. [class : "quiet"]
    t ok = false, para "Blocks show a cell that reads: {t error}" .. [class : "fault"]
    any, column [
      block-view [tree : t, on : [on : "block"], values : (c values each [v | [own (v 1), v 2]]), errors : (c errors each [e | [own (e line), e message]]), words : (s result words), peeked : s peeked, note : s note]
      row [button ["Undo", [on : "block", act : "undo"]] .. [class : (if (s undo count = 0) ["quiet", ""])], button ["Redo", [on : "block", act : "redo"]] .. [class : (if (s redo count = 0) ["quiet", ""])]] .. [class : "tools"]
    ]

update :
  before event |
  #leaving-keeps-a-draft : "opening another page keeps this one's edits not saved as its draft first"
  state : (if (event on match ["open", true, "new", true, "version", true, any, false]) [drafting [before, "leaving"], before])
  next : (event on match
    "begin", if (event again) [state, begun [state .. [self := event self, pages := event pages, today := event today], event edit]]
    "open", opened [state, event name read]
    "new", new-page [state, event text words join "-"]
    "menu", (state menu := (if (state menu = (event is)) ["", event is]), state)
    "history", history state
    "version", old-version [state, event n]
    "edit", (state typing := true, apply [state, event text])
    "rest", (was : state typing, state typing := false, if (was) [apply [state, state source], state])
    "caret", (state line := event line, state)
    "goto", (n : (state jump 2 + 1), state line := event line, state jump := [event line, n], state show := "code", state)
    "run", run state
    "save", saved [state, [name : state name, source : state source] save]
    "preview", poke [state, event event]
    "again", if (state preview = false or (state preview failed = false)) [state, poke [state, state preview failed]]
    "console", console [state, event text]
    "show", (state show := event is, state peeked := [], state note := "", state)
    "inspect", (state inspect := (state inspect = false), state)
    "block", block [state, event]
    "run-it", run-it state
    "keep-draft", keep-draft state
    "discard-draft", discard-draft state
    "swap-failed", (state note := "the editor kept running its last good version: {event message}", state)
    any, state)
  drafting [next, event on]

#the-code : "the page's code, one surface: each line's value at its end (a cell waiting on a mistake says which), each mistake underlined at its line. While the page doesn't read, the values of its last good check stay (dimmed) if its lines haven't moved"
code-of :
  s |
  r : s result
  reads : (r != false and (r loads))
  kept : (s good != false and (s lines = (s source split "\n" count)))
  said : [cs | cs fold [[], [a c | a .. (if (c status = "stale") [[[c line, "waits for {c why}"]], c values])]]]
  values : (if (reads) [said (r cells), if (kept) [said (s good cells), []]])
  errors : (if (r = false) [[], if (reads) [r cells fold [[], [a c | a .. (c errors each [e | [e line, e message]])]], r errors each [e | [e line, e message]]]])
  code-edit [text : s source, line : 1, key : "{s name} {s opens}", on : [on : "edit"], rest : [on : "rest"], caret : [on : "caret"], jump : s jump, values : values, errors : errors, stale : (reads = false), words : (if (r = false) [[], r words]), names : (if (reads) [r names, none]), pure : (if (reads) [r pure, []])]

#the-preview : "the page running: its draw from its state now, its events going to its own update (nothing saved); over an app (Edit) the app as it is now; else why there's nothing to show"
preview-view :
  s |
  live : (s live-of != "" and (s name = (s live-of)))
  true match
    s name = (s self), para "This is the editor itself: a change that runs takes effect here as you type." .. [class : "quiet"]
    s preview = false, para (if (s good != false and (s good kind = "app")) ["The preview runs once start, update and draw read.", "{s name} draws nothing: a page with start, update and draw runs here."]) .. [class : "quiet"]
    any, column [if (live) [label "{s live-of} as it is now: nothing here is saved" .. [class : "quiet"], nothing], frame [[on : "preview"], (guard [s good page draw, s preview state]) value], fault-of s] .. [class : "preview"]

#inspector : "the cell the caret is in: its name and line, how long it took, its value in full (a table, a tree) and what it was worked out from; then the console"
inspector :
  s |
  c : here s
  about : (if (c = false) [para "Put the caret in a cell to see its value." .. [class : "quiet"], column [
    label "{if (c name = "") ["a step", c name]}, line {c line}{if (c ms >= 1) [", {c ms} ms", ""]}"
    if (c out = false) [nothing, output (c out)]
    if (c from count = 0) [nothing, column ([label "Worked out from"] .. (c from each [p | para "{p 1}: {p 2}" .. [class : "quiet"]])) .. [class : "why"]]
  ]])
  column [about, if (s preview = false) [nothing, console-view s]] .. [class : "inspector"]

#the-bar : "the page's name is the page switcher (New page, a name typed and Enter, then its pages; not over an app), then its version, Run, History, Save (lit while changed), Blocks and Inspect; each button's key beside it at a desk"
bar :
  s |
  changed : (s source != (s saved))
  ~pages : column ([text-box [text : "", hint : "New page", kind : "name", on : [on : "new"]]] .. (s pages each [n | button [n, [on : "open", name : n]] .. [active : (n = (s name))]]) .. [button ["Close", [on : "menu", is : ""]] .. [key : "Escape"]]) .. [class : "pages"]
  ~versions : column ((s history each [v | column [button ["version {v version}, {v at}, {v origin}", [on : "version", n : v version]] .. [active : (v version = (s version))], said [v changes, ""]]]) .. [button ["Close", [on : "menu", is : ""]] .. [key : "Escape"]]) .. [class : "history"]
  top-bar [
    if (s live-of != "") [label (s name) .. [class : "name"], menu [button [s name, [on : "menu", is : "pages"]] .. [key : "Mod-p", class : "name"], s menu = "pages", [pages]]]
    label "version {s version}{if (changed) [", changed", ""]}" .. [class : "quiet"]
    button ["Run", [on : "run"]] .. [key : "Mod-Enter", class : "wide"]
    menu [button ["History", [on : "history"]], s menu = "history", [versions]]
    button ["Save", [on : "save"]] .. [active : changed, key : "Mod-s"]
    button ["Blocks", [on : "show", is : (if (s show = "blocks") ["code", "blocks"])]] .. [active : (s show = "blocks"), class : "wide"]
    button ["Inspect", [on : "inspect"]] .. [active : s inspect, key : "Mod-i", class : "wide"]
  ]

#said-under-the-bar : "one quiet line under the bar: a page that came with the site is everyone's (said every time it's open); what isn't saved yet, in sentences; a draft to keep or discard; the last thing done"
told :
  s |
  changed : (s source != (s saved))
  column [
    if (s shared) [para "Everyone who opens {s name} gets what you save. Until you save, your changes are a draft only you see." .. [class : "quiet"], nothing]
    if (changed and (s name != "")) [said [s saved changes-to (s source), "Not saved yet: "], nothing]
    if (s draft = false) [nothing, row [para "Your draft from {s draft at} isn't saved.", button ["Keep", [on : "keep-draft"]], button ["Discard", [on : "discard-draft"]]] .. [class : "draft"]]
    if (s note = "") [nothing, para (s note) .. [class : "quiet"]]
  ] .. [class : "told"]

draw :
  s |
  column [
    bar s
    told s
    split [column [code-of s] .. [class : "code"], column [if (s show = "blocks") [blocks-of s, preview-view s]] .. [class : "side"], inspector s]
    dock [segments [[["code", "Code"], ["preview", "Preview"], ["blocks", "Blocks"], ["inspect", "Inspect"]], s show, [on : "show"]]]
  ] .. [class : "ide show-{s show}{if (s inspect) [" inspect", ""]}", unsaved : (s source != (s saved))]

tests :
  look [start .. [name := "counter"], "title : 1"] result ok
  look [start, "x : ("] result loads = false
  draw start tag = "column"
  (t : old-version [start .. [name := "counter", history := [[name : "counter", source : "title : 2", version : 1, at : "04DEC2026 09:00", origin : "shipped"]]], 1], [t version, t history, t note]) = [1, [], "version 1 of counter, 04DEC2026 09:00, shipped: Save makes it the latest"]
  (said [["start count changed from 0 to 5", "a cell close was added", "b", "c", "d"], ""]) text = "start count changed from 0 to 5; a cell close was added; b; c; and 1 more"
  (said [["a cell close was added"], "Not saved yet: "]) text = "Not saved yet: a cell close was added"
  said [[], ""] = nothing
  (drafting [start .. [name := "counter", source := "a", saved := "b"], "rest"]) drafted = "a"
  (drafting [start .. [name := "counter", source := "a", saved := "b"], "edit"]) drafted = ""
  (drafting [start .. [name := "counter", source := "b", saved := "b", drafted := "a"], "run"]) drafted = ""
  (g : look [start .. [name := "counter"], "a : 1\n\nb : a\nc : 2"], [cell-at [g, 1], cell-at [g, 2], cell-at [g, 3], (here (g .. [line := 4])) name]) = [1, 1, 2, "c"]
  cell-at [start, 3] = 0
  (g : look [start .. [name := "counter"], "a : 1\nb : [\n  1\n]\nc : 2"], e : edited [g, g result cells 2, "b : 7"], e source) = "a : 1\nb : 7\nc : 2"
  (g : look [start .. [name := "counter"], "a : 1\nb : x"], code-of g errors 1 1) = 2
  (preview-of [false, [start : [n : 0]], "", [n : 5]]) state = [n : 5]
  (block [start, [on : "block", act : "peek", texts : ["1 + 1"]]]) peeked = []
  (block [start .. [note := "x"], [on : "block", act : "undo"]]) note = "x"
  (update [start, [on : "menu", is : "pages"]]) menu = "pages"
  (update [start .. [menu := "pages"], [on : "menu", is : "pages"]]) menu = ""
  (update [start, [on : "goto", line : 7]]) jump = [7, 1]
