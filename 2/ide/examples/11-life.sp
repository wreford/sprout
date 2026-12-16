#notice : "Each press of Step is one turn through update; the events slider steps back through them."
#try : "Change glider to other [row, column] places and the preview starts again."
title : "Life"
kind : "app"
size : 10
glider : [[1, 2], [2, 3], [3, 1], [3, 2], [3, 3]]
start : [turn : 0, board : (size times [row | size times [column | [row, column] is-in glider]])]

around : [-1, 0, 1]
round-the-edge : [place | place - 1 mod size + 1]
alive-near :
  board row column |
  near : (around total-of [down | around total-of [across | if (board (round-the-edge (row + down)) (round-the-edge (column + across))) [1, 0]]])
  near - (if (board (row) (column)) [1, 0])
lives : [alive near | if (alive) [near = 2 or (near = 3), near = 3]]
next-board : [board | size times [row | size times [column | lives [board (row) (column), alive-near [board, row, column]]]]]
alive-in : [board | board total-of [row | row keep [alive | alive] count]]

update :
  state event |
  event match
    "step", (state turn := (state turn + 1), state board := next-board (state board), state)
    "again", start
    any, state

draw :
  state |
  column [
    heading "Turn {state turn}: {alive-in (state board)} alive"
    column (state board each [row | label (row each [alive | if (alive) ["■ ", "· "]] join "") .. [class : "bar"]])
    row [button ["Step", "step"], button ["Start again", "again"]]
  ]

tests :
  alive-in (start board) = 5
  alive-in (update [start, "step"] board) = 5
  (later : (4 times [turn | "step"] fold [start, [state event | update [state, event]]]), [later turn, alive-in (later board), later board 2 3, later board 1 2]) = [4, 5, true, false]
