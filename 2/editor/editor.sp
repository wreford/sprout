title : "Sprout editor"
kind : "app"
about : "Pages written in Sprout, edited live: each line's value shows beside it as you type, and a mistake shows on its line while the last good version keeps its values.

This editor is a page too. Open it from the list, change it, and the change runs at once, without a reload. A broken edit doesn't stop it: the last good version keeps running, and the error shows. Save keeps a version in this browser's database."
requires : [check, guard, read, save, swap]

start :
  self : "editor", name : "", source : "", saved : "", version : 0, at : "", opens : 0
  pages : [], pane : "source", result : false, good : false, preview : false, note : ""

#preview-kept : "the preview's state, kept while the page's start stays the same"
preview-of :
  old page |
  if (old != false and (old start = (page start)))
    old
    [start : page start, state : page start]

#look-checks : "a new source: checked (each line's value, every error), the last good check kept, the preview carried on"
look :
  s source |
  r : check source
  runs : r loads and (r page has "kind") and (r page kind = "app") and (s name != (s self))
  s .. [source : source, result : r, good : if (r loads) [r, s good], preview : if (runs) [preview-of [s preview, r page], false]]

#edit-swaps-itself : "an edit; when the page is this editor and it runs, the editor swaps to it at once"
edit :
  s source |
  t : look [s, source]
  if (t result ok and (t name = (t self)))
    [state : t, do : [swap [name : t name, source : source]]]
    t

#poke-the-preview : "an event inside the preview goes to the page's own update; its work orders are left undone (a preview changes nothing)"
poke :
  s e |
  p : s preview
  r : guard [s result page update, [p state, e]]
  next : r value
  if (r ok)
    s .. [preview : p .. [state : if (next has "state") [next state, next]]]
    s .. [note : r errors @ 1]

update :
  state event |
  event on match
    "begin", [state : state .. [self : event self, pages : event pages], do : [read "counter"]]
    "opened", look [state .. [name : event name, saved : event source, version : event version, at : event at, opens : state opens + 1, preview : false, note : ""], event source]
    "missing", state .. [note : "there is no page called {event name}"]
    "open", [state : state, do : [read (event name)]]
    "edit", edit [state, event text]
    "save", [state : state .. [saved : state source], do : [save [name : state name, source : state source]]]
    "saved", state .. [version : event version, at : event at, pages : event pages, note : "saved {event name} as version {event version}, {event at}"]
    "pane", state .. [pane : event pane]
    "preview", poke [state, event event]
    "swap-failed", state .. [note : "the editor kept running its last good version: {event message}"]
    any, state

tab : [s n t | button [t, [on : "pane", pane : n]] .. [active : s pane = n]]

#section-by-shape : "one section of the page, shown by what it is: the title and about as prose, kind and requires as words, notes (#fields) where they are written, the rest as code"
section :
  r sec |
  page : r page
  sec shape match
    "title", heading (page title)
    "note", column [label (sec name), para (sec note) .. [class : "note"]]
    "prose", column [label (sec name), para (page (sec name))]
    "words", row ([label (sec name)] .. (sec words each [w | chip w]) .. [chip (sec runs)])
    any, column [row [label (sec name), chip "runs in the {sec runs}"], code-view [text : sec text, line : sec line, values : sec values]]

page-view :
  s |
  g : s good
  if (g = false)
    [para "This page doesn't run yet: its first mistake is marked in the source."]
    (if (s preview = false) [[], [label "Running", frame [[on : "preview"], guard [g page draw, s preview state] value]]]) .. (g sections each [sec | section [g, sec]])

draw :
  s |
  r : s result
  shown : if (r != false and (r loads)) [r values, if (s good != false) [s good values, []]]
  changed : s source != (s saved)
  column
    row [heading title, chip "{s name}, version {s version}{if (changed) [" (changed)", ""]}"]
    row ((s pages each [n | button [n, [on : "open", name : n]] .. [active : n = (s name)]]) .. [button ["Save", [on : "save"]] .. [active : changed]])
    if (s name = (s self)) [para "This is the editor itself: a change that runs takes effect here as you type.", nothing]
    if (s note = "") [nothing, para (s note)]
    row [tab [s, "source", "Source"], tab [s, "page", "Page"]] .. [class : "tabs"]
    split
      pane ["source", [code-edit [text : s source, key : "{s name} {s opens}", on : [on : "edit"], save : [on : "save"], values : shown, errors : if (r = false) [[], r errors]]]] .. [active : s pane = "source"]
      pane ["page", page-view s] .. [active : s pane = "page"]

tests :
  look [start .. [name : "counter"], "title : 1"] result ok
  (look [start, "x : ("] result loads) = false
  draw start tag = "column"
