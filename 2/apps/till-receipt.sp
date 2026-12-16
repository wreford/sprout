title : "The job as a till receipt"

kind : "app"

requires : []

about : "The project in view rung up as a till receipt: every commitment as a line (its status beside it when it isn't committed), a subtotal, the approved change orders as lines, HST at 13% on top, the total, then the budget and what is left of it before tax (a construction budget is set before HST). Changes not yet approved are listed under the line as not rung up. Reads the commitments, changes and projects, and the host's today and project in view. Read-only."

#samples-are-made-up : "made up for the tests: one project with a budget, two of its commitments (one on hold) and another project's, an approved change order, a pending change"
samples :
  projects : [[id : "pad", title : "The pad", budget : 100000], [id : "lot", title : "The lot", budget : 20000]]
  commitments : [[id : "commitment-a", project : "pad", title : "Gravel pad", value : 40000, status : "Committed"], [id : "commitment-b", project : "pad", title : "Hoarding", value : 12000, status : "On hold"], [id : "commitment-c", project : "lot", title : "Fence", value : 5000, status : "Committed"]]
  changes : [[id : "change-order-a", project : "pad", title : "Wider gate", value : 2000, status : "Approved"], [id : "potential-change-a", project : "pad", title : "Second gate", value : 3500, status : "Pending"], [id : "change-order-b", project : "lot", title : "Taller fence", value : 900, status : "Approved"]]

view-for-tests : [project : "pad", projects : [[id : "pad", title : "The pad", portfolio : "offices"], [id : "lot", title : "The lot", portfolio : "offices"]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], projects : [], commitments : [], changes : []

hst : 0.13

#the-job : "the project in view (one is picked when the view's projects have it), its own records, and a record's title with its status when it isn't committed"
picked : [s | s view projects has-any [p | p id = (s view project)]]
project-of : [s | found : (s projects keep [p | p id = (s view project)]), if (found count = 0) [[title : "No project in view", budget : 0], found 1]]
own : [s records | records keep [r | r project = (s view project)]]
said : [c | if (c status = "Committed") [c title, "{c title}, {c status}"]]

#the-sums : "the commitments rung up, the approved changes, the changes not rung up, and the receipt's figures: subtotal, before tax, HST to the cent, total, the budget and what is left of it before tax"
rung : [s | own [s, s commitments]]
approved : [s | own [s, s changes] keep [c | c status = "Approved"]]
not-rung : [s | own [s, s changes] keep [c | c status != "Approved"]]
subtotal : [s | rung s total-of [c | c value]]
before-tax : [s | subtotal s + (approved s total-of [c | c value])]
tax : [s | before-tax s * hst * 100 + 0.5 floor / 100]
total : [s | before-tax s + (tax s)]
budget-of : [s | project-of s get "budget" else 0]
left : [s | budget-of s - (before-tax s)]

#first-open : "the commitments, changes and projects, today and the project in view"
opened : [s e | s .. [today := e today, view := (e project view-of), projects := "projects" records, commitments := "commitments" records, changes := "changes" records]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is]]
    any, state

#the-receipt : "one line of the receipt: its words left, the dollars right; the receipt: the job and the day, the lines, subtotal, change orders (then the sum before tax), HST, total, budget and what is left, and under the line what isn't rung up"
line : [words amount | row [label words, label (amount dollars)]]
receipt :
  s |
  lines : (rung s each [c | line [said c, c value]])
  orders : (approved s each [c | line ["{c title}, change order", c value]]) .. (if (approved s count = 0) [[], [line ["Before tax", before-tax s]]])
  waiting : (not-rung s)
  under : (if (waiting count = 0) [[], [label "Not rung up" .. [class : "quiet"]] .. (waiting each [c | line ["{c title}, {c status}", c value]])])
  box ([label "{project-of s title}, {s today ddmmmyyyy}" .. [class : "quiet"]] .. lines .. [line ["Subtotal", subtotal s]] .. orders .. [line ["HST 13%", tax s], line ["Total", total s], line ["Budget, before tax", budget-of s], line ["Left of the budget, before tax", left s]] .. under)

draw :
  s |
  waiting : (not-rung s)
  column
    row [heading title, chip "{rung s count} commitment{if (rung s count = 1) ["", "s"]}", if (waiting count = 0) [nothing, chip "{waiting count} not rung up"], today-label (s today)]
    project-pick (s view)
    if (picked s) [receipt s, para "A receipt is one job's: pick a project to ring it up." .. [class : "quiet"]]
    para "Each commitment of the project in view is a line at its value, whatever its status (an on-hold one says so). Approved change orders ring up after the subtotal; HST is 13% of everything before it. The budget is compared before tax, as a construction budget is set before HST. Changes still pending or in draft wait under the line, not rung up." .. [class : "quiet"]

summary : [s | [[total s dollars, "rung up with HST"], [left s dollars, "of the budget left before tax"]]]

#tests-run-the-sums : "from the made-up records above: the project's own commitments, the sums to the cent, what waits under the line, the project picked out of view, a drawn text"
s0 : start .. [view := view-for-tests, projects := samples projects, commitments := samples commitments, changes := samples changes]
tests :
  rung s0 each [c | said c] = ["Gravel pad", "Hoarding, On hold"]
  [subtotal s0, before-tax s0] = [52000, 54000]
  [tax s0, total s0] = [7020, 61020]
  [budget-of s0, left s0] = [100000, 46000]
  not-rung s0 each [c | c id] = ["potential-change-a"]
  (s1 : (update [s0, [on : "project", is : "ALL"]]), [picked s1, rung s1 count, left s1]) = [false, 0, 0]
  (draw s0) 1 1 text = "The job as a till receipt"
  (receipt s0) 2 2 text = "$40,000.00"
