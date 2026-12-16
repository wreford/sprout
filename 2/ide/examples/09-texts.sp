#notice : "A text works out each \{step} written inside it; words, split and join take it apart."
#try : "Change the sentence: its count, its longest word and its initials follow."
title : "Texts"
sentence : "the quick brown fox jumps over the lazy dog"
each-word : sentence words
counted : "{each-word count} words, {sentence count} letters and spaces"
longest : (each-word sort-by [word | 0 - (word count)] 1)
headline : (each-word each [word | word capitalized] join " ")
initials : (each-word each [word | word split "" 1] join "")
backwards : (sentence split "" reversed join "")
ruler : (each-word each [word | "{word} {word count times [place | "·"] join ""}"])
price : "A dozen eggs at {4.2 dollars} is {4.2 / 12 * 100 floor} cents an egg, and \{this} stays as written."
