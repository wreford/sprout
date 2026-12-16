#note : "Text: an IDE library of plain words for writing things out: padding, wrapping, title case, plurals. A page has no way yet to bring in another file's words, so the IDE's library browser copies a word into the page, with the words of this file it uses."

#repeated : "repeated [text, times-over]: the text written that many times over, one after another. Example: repeated [\"ab\", 3] gives ababab"
repeated : [text times-over | (times-over max 0) times [place | text] join ""]

#pad-left : "pad-left [value, width, filler]: the value as a text at least width long, the filler (a space unless given) written before it: numbers in a column, a clock's 07. Example: [pad-left [7, 3, \"0\"], pad-left [\"tea\", 5]] gives [\"007\", \"  tea\"]"
pad-left : [value width filler : " " | written : "{value}", "{repeated [filler, width - (written count)]}{written}"]

#pad-right : "pad-right [value, width, filler]: the value as a text at least width long, the filler (a space unless given) written after it: names in a column. Example: pad-right [\"tea\", 6, \".\"] .. \"4.50\" gives tea...4.50"
pad-right : [value width filler : " " | written : "{value}", "{written}{repeated [filler, width - (written count)]}"]

#centred : "centred [value, width, filler]: the value as a text at least width long, the filler (a space unless given) shared before and after it, the odd one after. Example: centred [\"tea\", 8, \"-\"] gives --tea---"
centred : [value width filler : " " | written : "{value}", spare : (width - (written count) max 0), ahead : (spare / 2 floor), "{repeated [filler, ahead]}{written}{repeated [filler, spare - ahead]}"]

#ends-with : "ends-with [text, ending]: true when the text ends with that ending (starts-with is the rings' own). Example: [ends-with [\"boxes\", \"es\"], ends-with [\"box\", \"es\"]] gives [true, false]"
ends-with : [text ending | size : ending count, text count >= size and ((text split "" drop (text count - size) join "") = ending)]

#shortened : "shortened [text, width]: the text cut to width, … its last letter when it was longer. Example: [shortened [\"a long story\", 7], shortened [\"short\", 7]] gives [\"a long…\", \"short\"]"
shortened : [text width | if (text count <= width) [text, "{text split "" take (width - 1) join ""}…"]]

#title-case : "title-case text: each word with a capital, the small joining words (a, an, and, at, by, for, in, of, on, or, the, to) left small unless first. Example: title-case \"the wind in the willows\" gives The Wind in the Willows"
title-case :
  text |
  joining-words : ["a", "an", "and", "at", "by", "for", "in", "of", "on", "or", "the", "to"]
  each-word : text words
  each-word count times [place | word : each-word (place), if (place > 1 and (word is-in joining-words)) [word, word capitalized]] join " "

#plural : "plural [how-many, word, many]: a count with its word, in the plural unless there is one: -es after s, x, z, ch and sh, -ies for a y after a consonant, else -s; give many for a word that keeps no rule. Example: [plural [1, \"box\"], plural [3, \"box\"], plural [2, \"berry\"], plural [0, \"cell\"], plural [2, \"goose\", \"geese\"]] gives [\"1 box\", \"3 boxes\", \"2 berries\", \"0 cells\", \"2 geese\"]"
plural :
  how-many word many : "" |
  hissing : (["s", "x", "z", "ch", "sh"] has-any [ending | ends-with [word, ending]])
  after-consonant : (ends-with [word, "y"] and (["ay", "ey", "oy", "uy"] has-any [ending | ends-with [word, ending]] = false))
  more : (true match [many != "", many, hissing, "{word}es", after-consonant, "{word split "" take (word count - 1) join ""}ies", any, "{word}s"])
  "{how-many} {if (how-many = 1) [word, more]}"

#wrapped : "wrapped [text, width]: the text as lines no longer than width, broken between words (a word longer than width keeps a line to itself). Example: wrapped [\"the quick brown fox jumps\", 10] gives [\"the quick\", \"brown fox\", \"jumps\"]"
wrapped :
  text width |
  text words fold [[], [lines-so-far word |
    latest : (if (lines-so-far count = 0) ["", lines-so-far last])
    true match [
      lines-so-far count = 0, [word]
      latest count + 1 + (word count) <= width, (lines-so-far take (lines-so-far count - 1)) .. ["{latest} {word}"]
      any, lines-so-far .. [word]
    ]
  ]]
