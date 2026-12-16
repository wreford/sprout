title : "Animal sounds"
goal : "Every animal here says meow. Teach sound that a dog says woof and a cow says moo, and let any other animal keep quiet: an empty text."
hint : "match reads in pairs: a value, then what to give for it. any goes last and catches whatever is left."
begin : "sound : [animal | animal match [\"cat\", \"meow\", any, \"meow\"]]
heard : ([\"cat\", \"dog\", \"cow\", \"newt\"] each sound)"
solution : "sound : [animal | animal match [\"cat\", \"meow\", \"dog\", \"woof\", \"cow\", \"moo\", any, \"\"]]
heard : ([\"cat\", \"dog\", \"cow\", \"newt\"] each sound)"
check : [page text | sound : page sound, ["cat", "dog", "cow", "newt", "owl"] each sound = ["meow", "woof", "moo", "", ""]]
