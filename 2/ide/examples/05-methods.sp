#notice : "A method runs inside the cell that got it, and the changed cell goes back to its name."
#try : "Add another kettle pour line and watch cups-left drop."
title : "Methods"
kettle : [litres : 0.5, hot : false, fill : [litres := 1.5], boil : [hot := true], pour : [cup | litres := (litres - cup)]]
at-first : kettle
kettle fill
kettle boil
kettle pour 0.25
kettle pour 0.25
cups-left : (kettle litres / 0.25)
kettle hot := false
story : "from {at-first litres} litres to {kettle litres}, and hot is {kettle hot}"
