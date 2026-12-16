title : "Punch list"
kind : "app"
requires : ["save"]
start :
  today : "2026-12-04"
  items :
    [id : "door-12", what : "Door 12 closer squeaks", trade : "doors", due : "2026-12-01", done : false]
    [id : "paint-3", what : "Touch up paint, stair 3", trade : "painting", due : "2026-12-10", done : false]
    [id : "lamp-7", what : "Lamp out, corridor 7", trade : "electrical", due : "2026-11-28", done : true]
about : "The items left to finish on one site: {start items count} items, {(start items keep [i | i done = false]) count} still open. Closing one saves it, where it happens; in the editor's preview, effects aren't carried out."

#status-rule : "an item's status on a day: closed, late or open"
status :
  item day |
  true match
    item done, "closed"
    item due < day, "late"
    any, "open"

#close-saves-it : "closing an item: it's saved where it happens, and the state has it closed"
close :
  s id |
  closed : (s items keep [i | i id = id]) 1 .. [done := true]
  "punch-list" save closed
  s items := (s items each [i | if (i id = id) [closed, i]])
  s

update :
  state event |
  event on match
    "close", close [state, event id]
    any, state

draw :
  s |
  column
    heading "Punch list, {s today ddmmmyyyy}"
    column (s items each [i | row [chip (status [i, s today]), label (i what), chip (i trade), if (i done) [nothing, button ["Close", [on : "close", id : i id]]]]])

tests :
  status [start items 1, "2026-12-04"] = "late"
  status [start items 2, "2026-12-04"] = "open"
  close [start, "door-12"] items 1 done
