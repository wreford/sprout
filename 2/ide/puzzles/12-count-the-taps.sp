title : "Count the taps"
goal : "The view shows a count that nobody can change. Give it a button that says Tap, and make update add 1 to taps for each press."
hint : "button [\"Tap\", \"tap\"] draws a button that sends \"tap\" to update as its event. In update, match the event, rebind state taps and give state back."
begin : "kind : \"app\"
start : [taps : 0]
update : [state event | state]
draw : [state | column [heading \"Taps: \{state taps}\"]]"
solution : "kind : \"app\"
start : [taps : 0]
update : [state event | event match [\"tap\", (state taps := (state taps + 1), state), any, state]]
draw : [state | column [heading \"Taps: \{state taps}\", button [\"Tap\", \"tap\"]]]"
check :
  page text |
  taps : (controls (page draw (page start)) keep [control | control kind = "button" and (control text = "Tap")])
  once : (page update [page start, taps 1 on])
  twice : (page update [once, taps 1 on])
  [taps count, once taps, twice taps] = [1, 1, 2]
