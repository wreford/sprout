#notice : "A cell with | waits for a message and gives its last step's value."
#try : "Leave out an input that has a default, name them, or change the 2 in warmer."
title : "Messages"
double : [number | number * 2]
twice : double 21
area : [wide high : 1 | wide * high]
room : area [3, 4]
strip : area [3]
by-name : area [high : 2, wide : 5]
temperatures : [18, 21, 25, 17]
warmer : (temperatures each [degrees | degrees + 2])
warm-days : (temperatures keep [degrees | degrees > 20])
sum : (temperatures fold [0, [so-far degrees | so-far + degrees]])
fahrenheit : [celsius | celsius * 9 / 5 + 32]
abroad : (temperatures each fahrenheit)
