#notice : "try gives [ok : value] or [error : …], and fail stops a run in your own words."
#try : "Read what each message says to do; then change the 0 servings in bad."
title : "Errors that help"
shared : try [12 / 0]
missing : try [[flour : 500] sugar]
unknown : try [flour + 1]
compared : try [3 < "4"]
rooted : try [0 - 4 sqrt]
portion : [grams servings | if (servings < 1) [fail "a recipe serves at least 1, and this one was asked to serve {servings}", grams / servings]]
good : try [portion [500, 4]]
bad : try [portion [500, 0]]
answer : (if (good has "ok") [good ok, 0])
told : bad error
