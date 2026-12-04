title : "Counter"
kind : "app"
requires : []
start : [count : 0]
about : "A number you add to and take from. It starts at {start count}: change start and the preview starts again from there."

update :
  state event |
  event match
    "add", (state count := state count + 1, state)
    "take", (state count := state count - 1, state)
    any, state

draw :
  state |
  column
    heading "Count: {state count}"
    row [button ["Add one", "add"], button ["Take one", "take"]]

tests :
  update [start, "add"] count = 1
  update [update [start, "add"], "take"] count = 0
