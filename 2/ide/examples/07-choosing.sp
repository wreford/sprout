#notice : "if works out only the field it picks; when gives none for false; match picks by value."
#try : "Change degrees and watch each line change its mind."
title : "Choosing"
degrees : 23
coat : (if (degrees < 12) ["a coat", "no coat"])
boots : (when (degrees < 0) ["snow boots"] else "plain shoes")
outing : (true match
  degrees < 0, "skating"
  degrees < 15, "a walk"
  degrees < 28, "cycling"
  any, "swimming")
day : 6
rest : (day match [6, "weekend", 7, "weekend", any, "weekday"])
only-one : (if (degrees < 100) ["fine", 1 / 0])
pleasant : (degrees > 10 and (degrees < 28))
