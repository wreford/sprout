title : "Sprout editor"
kind : "app"
about : "A page is a notebook: each of its fields is a cell, with its value shown under it. Tap a cell to edit it; the cells that use it run again as you type, and a cell waiting on a mistake says so.

This editor is a page too. Open it from the list and change it: the change runs at once, without a reload. A broken edit doesn't stop it: the last good version keeps running, and the mistake shows in its cell. Save keeps a version in this browser's database."
requires : [check, guard, read, save, swap]

start :
  self : "editor", name : "", source : "", saved : "", version : 0, at : "", opens : 0
  pages : [], cells : [], focus : 0, result : false, good : false, preview : false, note : ""

#cells-are-the-truth : "the cells (each with its text, and the blank lines after it) make the source; an edit changes one cell"
join-cells : [cs | (cs each [c | c text .. (c gap)]) join ""]

#preview-kept : "an app page runs in its draw cell; its state is kept while the page's start stays the same"
preview-of :
  old page |
  if (old != false and (old start = (page start)))
    old
    [start : page start, state : page start]

#look-checks : "new cells: the source checked (each cell's value and mistakes); the last check that loads is kept"
look :
  s cs |
  source : join-cells cs
  r : check source
  runs : r loads and (r page has "kind") and (r page kind = "app") and (s name != (s self))
  split : r loads and (r cells count != (cs count))
  s .. [
    source : source, result : r, cells : if (r loads) [r cells, cs], good : if (r loads) [r, s good]
    opens : if (split) [s opens + 1, s opens], preview : if (runs) [preview-of [s preview, r page], false]
  ]

#swaps-itself : "an edit; when the page is this editor and it runs, the editor swaps to it at once"
apply :
  s cs |
  t : look [s, cs]
  if (t result ok and (t name = (t self)))
    [state : t, do : [swap [name : t name, source : t source]]]
    t

#a-whole-page : "a page opened: its cells, or one cell holding it all when it doesn't load"
opened :
  s source |
  r : check source
  one : [name : "", text : source, gap : "\n", line : 1, uses : [], note : false, gist : "", ran : false, errors : r errors, values : [], out : false, status : "error", why : ""]
  look [s, if (r loads) [r cells, [one]]]

edit-cell : [cs i t | (cs count) times [k | if (k = i) [(cs @ k) .. [text : t], cs @ k]]]
swap-cells : [cs i j | (cs count) times [k | if (k = i) [cs @ j, if (k = j) [cs @ i, cs @ k]]]]
new-cell : [cs | [name : "", text : "cell-{cs count + 1} : 0", gap : "\n\n"]]

#poke-the-preview : "an event inside the preview goes to the page's own update; its work orders are left undone"
poke :
  s e |
  p : s preview
  r : guard [s result page update, [p state, e]]
  next : r value
  if (r ok)
    s .. [preview : p .. [state : if (next has "state") [next state, next]]]
    s .. [note : r errors @ 1]

move :
  s i by |
  j : i + by
  if (j < 1 or (j > (s cells count))) [s, apply [s .. [focus : j, opens : s opens + 1], swap-cells [s cells, i, j]]]

update :
  state event |
  event on match
    "begin", [state : state .. [self : event self, pages : event pages], do : [read "counter"]]
    "opened", opened [state .. [name : event name, saved : event source, version : event version, at : event at, opens : state opens + 1, focus : 0, preview : false, note : ""], event source]
    "missing", state .. [note : "there is no page called {event name}"]
    "open", [state : state, do : [read (event name)]]
    "focus", state .. [focus : event at, opens : state opens + 1]
    "edit", apply [state, edit-cell [state cells, event at, event text]]
    "move", move [state, event at, event by]
    "delete", apply [state .. [focus : 0, opens : state opens + 1], (state cells take (event at - 1)) .. (state cells drop (event at))]
    "add", apply [state .. [focus : event at + 1, opens : state opens + 1], (state cells take (event at)) .. [new-cell (state cells)] .. (state cells drop (event at))]
    "save", [state : state .. [saved : state source], do : [save [name : state name, source : state source]]]
    "saved", state .. [version : event version, at : event at, pages : event pages, note : "saved {event name} as version {event version}, {event at}"]
    "preview", poke [state, event event]
    "swap-failed", state .. [note : "the editor kept running its last good version: {event message}"]
    any, state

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

#one-cell : "a cell as a card: its name and state, its code (a text box when it's the one being edited), its value under it"
card-of :
  s i c broken |
  focused : s focus = i
  status : if (broken) ["stale", c status]
  head : if (says [c, broken] = "") [nothing, row [chip (says [c, broken])]]
  code : if (focused)
    code-edit [text : c text, line : c line, key : "{s name} {s opens}", on : [on : "edit", at : i], save : [on : "save"], values : c values, errors : c errors, words : if (s result = false) [[], s result words]]
    if (c note) [nothing, code-view [text : c text, line : c line, values : if (s focus = 0) [c values, []]]]
  shown : true match
    c note, para (c gist) .. [class : "note"]
    status = "error", column (c errors each [e | para "Line {e line}: {e message}" .. [class : "fault"]])
    c name = "draw" and (s preview != false), frame [[on : "preview"], guard [s result page draw, s preview state] value]
    c out = false, nothing
    any, output (c out)
  tools : row [button ["Up", [on : "move", at : i, by : -1]], button ["Down", [on : "move", at : i, by : 1]], button ["Delete", [on : "delete", at : i]], button ["Add below", [on : "add", at : i]], button ["Done", [on : "focus", at : 0]]] .. [class : "tools"]
  card [name : c name, uses : c uses, status : status, pulse : if (c ran and (not broken)) [s result seq, 0], focus : focused, on : [on : "focus", at : i]] .. [
    head, if (focused or (not (c note))) [code, nothing], shown, if (focused) [tools, nothing]
  ]

draw :
  s |
  changed : s source != (s saved)
  broken : s result != false and (not (s result loads))
  column
    row [heading title, chip "{s name}, version {s version}{if (changed) [" (changed)", ""]}"]
    row ((s pages each [n | button [n, [on : "open", name : n]] .. [active : n = (s name)]]) .. [button ["Save", [on : "save"]] .. [active : changed]])
    if (s name = (s self)) [para "This is the editor itself: a change that runs takes effect here as you type.", nothing]
    if (s note = "") [nothing, para (s note)]
    column ((s cells count) times [i | card-of [s, i, s cells @ i, broken]]) .. [class : "cells"]
    row [button ["Add a cell", [on : "add", at : s cells count]]]

tests :
  look [start .. [name : "counter"], [[text : "title : 1", gap : "\n"]]] result ok
  (look [start, [[text : "x : (", gap : "\n"]]] result loads) = false
  edit-cell [[[text : "a"], [text : "b"]], 2, "c"] @ 2 text = "c"
  swap-cells [[1, 2, 3], 1, 2] = [2, 1, 3]
  draw start tag = "column"
