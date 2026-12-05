#about : "Fifteen deliberate mistakes, one a program, split at the #---- lines; 20-error-messages.js runs each, compiled and through the referee, and prints the message"
rfi : [status : "open", due : 5]
rfi stauts
#---- a name made twice
total : 100
total : total + 5
#---- := to a name that isn't there
totl := 5
#---- a message missing an input
cost : [qty rate | qty * rate]
cost [40]
#---- a number plus a text
qty : "40"
qty + 5
#---- n-1 written without spaces
n : 3
n-1
#---- round brackets around a function with no message
double : [x | x * 2]
(double)
#---- a [ never closed
xs : [1, 2, 3
ys : 4
#---- take more than there are
[1, 2] take 5
#---- fold given its two inputs the wrong way round
[1, 2, 3] fold [[a b | a + b], 0]
#---- a function changing a name outside it
rfi : [status : "open", close : [status := "closed"]]
close-it : [note | rfi close]
close-it "done"
#---- a text sent to pick a field
rfi : [status : "open"]
rfi "status"
#---- match with a missing result
status : "void"
status match ["open", 1, "closed", 2, "void"]
#---- if false with only one branch
x : 0
if (x > 1) ["big"]
#---- adding an area to a length
2 m + (3 m * (4 m))
