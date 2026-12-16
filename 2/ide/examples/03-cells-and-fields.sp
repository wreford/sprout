#notice : "A cell holds fields, and each field is worked out in the cell asked."
#try : "Change quantity in bigger: its cost follows, and order stays as it was."
title : "Cells and fields"
order : [item : "tea", quantity : 2, price : 4.5, cost : (quantity * price)]
order-cost : order cost
bigger : order .. [quantity := 50]
bigger-cost : bigger cost
shelf : ["tea", "coffee", "cocoa"]
second : shelf 2
longer : shelf .. ["mint"]
how-many : longer count
gift : order .. [wrapped : true]
names-there : gift fields
