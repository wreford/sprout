#notice : "A number can carry its doubt: tri [least, likely, most] holds 500 samples."
#try : "Change the bus's worst case, 40, and watch the odds of catching the train."
title : "An uncertain commute"
walk : tri [6, 8, 12]
bus : tri [14, 18, 40]
coffee : (3 ± 1)
door-to-platform : (walk + bus + coffee)
range : door-to-platform shown
typical : door-to-platform p50
safe : door-to-platform p80
minutes-to-spare : 35
odds-of-making-it : (door-to-platform odds-under minutes-to-spare)
said : "The trip takes {door-to-platform} minutes. With {minutes-to-spare} to spare the train is caught {odds-of-making-it * 100 floor} mornings in 100; leave {safe + 0.5 floor} for 80."
yes-or-no : try [door-to-platform < 35]
