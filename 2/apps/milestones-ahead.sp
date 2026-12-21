title : "Working days to each milestone"

kind : "app"

requires : []

about : "Every milestone ahead of today that isn't done, in date order, each with its working days from today (Monday to Friday, less Ontario's statutory holidays; today not counted) and its calendar days; the next one first as a headline. Reads the milestones (id, project, title, date, done) and the projects' titles of what's in view, and the host's today. Read-only."

#samples-are-made-up : "two made-up projects and five made-up milestones, for the tests: one done, one already past, three ahead"
samples :
  projects : [[id : "pad", title : "The pad"], [id : "yard", title : "The yard"]]
  milestones : [[id : "milestone-pad-1", project : "pad", title : "Permit", date : "2027-03-26", done : true], [id : "milestone-pad-2", project : "pad", title : "Offices open", date : "2027-05-03"], [id : "milestone-yard-1", project : "yard", title : "Trailer removed", date : "2027-05-28"], [id : "milestone-yard-2", project : "yard", title : "Fence down", date : "2027-04-16"], [id : "milestone-pad-3", project : "pad", title : "Compound removed", date : "2028-11-30"]]

view-for-tests : [project : "ALL", projects : [[id : "pad", title : "The pad", portfolio : "offices"], [id : "yard", title : "The yard", portfolio : "offices"]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], milestones : [], projects : [], page : 1

#year-of : "a date's year: the number before its first dash"
year-of : [date | date split "-" 1 number]

#the-milestones-ahead : "the milestones in view not done and after today, soonest first, each with its project's title (who), its working days from today on Ontario's calendar (working; today not counted) and its calendar days (days)"
coming-of : [s | in-view [s milestones, s view] keep [m | m get "done" != true and (m date > (s today))] sort [a b | a date < (b date)]]
dated : [s coming |
  farthest : (if (coming count = 0) [s today, coming last date])
  ontario-calendar : ontario [year-of (s today), year-of farthest]
  coming each [m | p : (s projects find [p | p id = (m project)] else [title : m project]), m .. [who : p title, working : (ontario-calendar working-days [s today, m date] - 1), days : (s today days-to (m date))]]
]
ahead : [s | dated [s, coming-of s]]

#first-open : "CORE's milestones and projects, today and the project in view"
opened : [s e | s .. [today := e today, view := (e project view-of), milestones := "milestones" records, projects := "projects" records]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is], page := 1]
    "page", state .. [page := event is]
    any, state

#one-line : "one milestone as a line: its date, its title, its project, its working days as a chip and its calendar days"
line : [m | row [label (m date ddmmmyyyy) .. [class : "quiet"], label (m title), label (m who) .. [class : "quiet"], chip "{m working} working day{if (m working = 1) ["", "s"]}", label "{m days} calendar day{if (m days = 1) ["", "s"]}" .. [class : "quiet"]]]

draw :
  s |
  coming : coming-of s
  p : page-list [coming, s page, 24]
  pager : page-nav p
  next : dated [s, coming take 1]
  column
    row [heading title, chip "{coming count} milestone{if (coming count = 1) ["", "s"]} ahead", today-label (s today)]
    project-pick (s view)
    if (coming count = 0) [para "No milestones ahead with this in view.", headline [[next 1 working, "working days to {next 1 title}, {next 1 date ddmmmyyyy}"], [next 1 days, "calendar days"]]]
    column (pager .. (dated [s, p rows] each [m | line m]) .. pager)
    para "Working days are Monday to Friday less Ontario's nine statutory holidays, counted from today to the milestone with today left out. Calendar days count every day. A milestone marked done, or one already past, isn't listed." .. [class : "quiet"]

#summary : "the milestones ahead of the project in view in two figures, for the project's home: the working days to the next one, and how many are ahead"
summary : [s | coming : coming-of s, next : dated [s, coming take 1], if (coming count = 0) [[[0, "milestones ahead"]], [[next 1 working, "working days to {next 1 title}"], [coming count, "milestones ahead"]]]]

#tests-run-the-pieces : "from the made-up records: which milestones are ahead and in what order, the next one's days (Victoria Day 24MAY2027 is left out of the yard's), a project picked, the headline drawn, the summary"
s0 : start .. [milestones := samples milestones, projects := samples projects, view := view-for-tests]
tests :
  ahead s0 each [m | m id] = ["milestone-pad-2", "milestone-yard-1", "milestone-pad-3"]
  (m : (ahead s0 1), [m who, m working, m days]) = ["The pad", 10, 14]
  ahead s0 2 working = 28
  ahead (s0 .. [view := s0 view .. [project := "yard"]]) count = 1
  (update [s0, [on : "project", is : "pad"]]) view project = "pad"
  (draw s0) 1 1 text = "Working days to each milestone"
  (draw s0) 3 1 text = "10 working days to Offices open, 03MAY2027"
  summary s0 = [[10, "working days to Offices open"], [3, "milestones ahead"]]
