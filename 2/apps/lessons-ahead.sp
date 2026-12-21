title : "Lessons for what's next"

kind : "app"

requires : []

about : "The next ten pieces of work in view that aren't done (under 100% done), soonest start first, each searched against every lesson learned: a lesson matches when its title, what happened or what was learned shares a word with the work's name, or with the weather that stops it (the forecast's tag on the activity), a word of four letters or more that isn't a common one. The shared words are shown with each match, and a headline says how many of the ten have one. Reads the activities (id, project, name, start, pct, weather) in view, every lesson (id, title, happened, learned), the host's today and the project in view. Read-only."

#samples-are-made-up : "two made-up projects' activities (one done, one of another project) and three made-up lessons, for the tests"
samples :
  activities : [[id : "activity-pad", project : "pad", name : "Gravel pad", start : "2027-04-06", pct : 100], [id : "activity-stair", project : "pad", name : "Stair, landing and ramp", start : "2027-04-23", pct : 0], [id : "activity-lift", project : "pad", name : "Set the upper office", start : "2027-04-22", pct : 0, weather : "wind"], [id : "activity-gate", project : "pad", name : "Hoarding and gate", start : "2027-04-14", pct : 80], [id : "activity-kits", project : "yard", name : "Stair kits delivered", start : "2027-04-20", pct : 0]]
  lessons : [[id : "lesson-a", project : "yard", title : "Check the stair riser in the model", happened : "A riser over the code was caught in the model.", learned : "Write the requirements into the model.", category : "Design"], [id : "lesson-b", project : "", title : "Wind holds on roof sheets", happened : "Four days lost to wind.", learned : "Plan roofing with a weather float.", category : "Planning"], [id : "lesson-c", project : "pad", title : "Chain every cylinder", happened : "A cylinder tipped in the wind by the trailer.", learned : "Chains go out with every cylinder.", category : "Safety"]]

view-for-tests : [project : "pad", projects : [[id : "pad", title : "The pad", portfolio : "offices"], [id : "yard", title : "The yard", portfolio : "offices"]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], activities : [], lessons : [], expanded : "", ahead-cache : none

#common-words : "words of four letters or more that say nothing about the work, left out of a search"
common : ["with", "from", "that", "this", "into", "over", "each", "than", "then", "them", "they", "were", "when", "what", "will", "have", "been", "before", "after", "their", "there", "about", "which", "while", "would", "could", "every", "under", "more", "most", "some", "such", "only", "also", "back", "once", "came", "goes"]

#words-of : "the words a text is searched by: small, its punctuation dropped (as-id), each of four letters or more and not a common one; none for an empty text"
#punctuation : "same punctuation as as-id; split and join whole strings instead of screening each character with a cell call"
punctuation : ("!\"#$%&'()*+,./:;<=>?@[\\]^_`\{|\}~" split "")
words-of : [text | if (text = "") [[], (clean : (punctuation fold [text small, [t c | t split c join " "]] words), id : (if (clean count = 0) ["someone", clean join "-"]), id split "-" keep [word | word count > 3 and (word is-in common = false)])]]

#terms-of : "the words of a piece of work: its name's, and the weather that stops it when the forecast tags it"
terms-of : [activity | words-of (activity name) .. (words-of (activity get "weather" else "")) unique]

#searchable : "every lesson with its words: those of its title, what happened and what was learned, found once"
searchable : [lessons | lessons each [lesson | terms : (words-of "{lesson title} {lesson happened} {lesson learned}"), lesson .. [word-list : "|{terms join "|"}|"]]]

#matches-of : "the lessons sharing a word with these terms, each as its id, title and the shared words"
matches-of : [terms lessons | lessons each [lesson | same : (terms keep [word | lesson word-list includes "|{word}|"]), [id : lesson id, title : lesson title, shared : same]] keep [found | found shared count > 0]]

#the-work-ahead : "the next ten pieces of work in view not yet done, soonest start first, each with its matches and its share done"
ahead :
  s |
  lessons : searchable (s lessons)
  next : (in-view [s activities, s view] keep [a | a get "pct" else 0 < 100] sort-by [a | a start] take 10)
  next each [a | found : matches-of [terms-of a, lessons], done : (a get "pct" else 0), a .. [matches : found, done : done]]

#first-open : "CORE's activities and lessons, today and the project in view"
opened : [s e | t : s .. [today := e today, view := (e project view-of), activities := "activities" records, lessons := "lessons" records], t .. [ahead-cache := ahead t]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", (t : state .. [view := state view .. [project := event is], expanded := ""], t .. [ahead-cache := ahead t])
    "expand", state .. [expanded := (if (state expanded = (event id)) ["", event id])]
    any, state

#one-piece-of-work : "a piece of work as a box: its start, name, share done and the weather that stops it; under it each lesson that reads like it with the words they share, or a quiet line saying none does"
line :
  s a |
  weather : (a get "weather" else "")
  top : row [label (a start ddmmmyyyy) .. [class : "quiet"], label (a name), chip "{a done}% done", if (weather = "") [nothing, label "stopped by {weather}" .. [class : "quiet"]]]
  shown : (if (s expanded = (a id)) [a matches, a matches take 4])
  found : (if (a matches count = 0) [[para "No lesson shares a word with it." .. [class : "quiet"]], shown each [m | row [link ["lessons.html?show={m id}", [label (m title)]], chip (m shared join ", ")]]])
  more : (if (a matches count > 4) [[button [(if (s expanded = (a id)) ["Show fewer", "Show all {a matches count} matching lessons"]), [on : "expand", id : a id]]], []])
  box ([top] .. found .. more)

draw :
  s |
  next : (s ahead-cache else (ahead s))
  hits : (next keep [a | a matches count > 0] count)
  column
    row [heading title, chip "{hits} of {next count} have a lesson", today-label (s today)]
    project-pick (s view)
    if (next count = 0) [para "No work ahead with this in view.", headline [[hits, "of the next {next count} pieces of work have a lesson that reads like them"], [s lessons count, "lessons searched"]]]
    column (next each [a | line [s, a]])
    para "The next ten pieces of work in view not yet done, by start, each searched against every lesson learned: a lesson matches when its title, what happened or what was learned shares a word with the work's name or the weather that stops it, a word of four letters or more that isn't a common one. The chip on a match is the words they share." .. [class : "quiet"]

#summary : "for the project's home: how many of the next pieces of work have a lesson that reads like them"
summary : [s | next : ahead s, [[next keep [a | a matches count > 0] count, "of the next {next count} have a lesson"]]]

#tests-run-the-pieces : "from the made-up records: the work ahead in order (the done one and the other project's left out), the stair's and the lift's matches, the words of a name, everything in view, a project picked, the headline drawn, the summary"
s0 : start .. [activities := samples activities, lessons := samples lessons, view := view-for-tests]
tests :
  ahead s0 each [a | a id] = ["activity-gate", "activity-lift", "activity-stair"]
  ahead s0 3 matches each [m | m id] = ["lesson-a"]
  ahead s0 2 matches each [m | [m id, m shared]] = [["lesson-b", ["wind"]], ["lesson-c", ["wind"]]]
  words-of "Stair, landing and ramp" = ["stair", "landing", "ramp"]
  ahead (s0 .. [view := s0 view .. [project := "ALL"]]) count = 4
  (update [s0, [on : "project", is : "yard"]]) view project = "yard"
  (draw s0) 3 1 text = "2 of the next 3 pieces of work have a lesson that reads like them"
  summary s0 = [[2, "of the next 3 have a lesson"]]
