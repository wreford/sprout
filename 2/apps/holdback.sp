title : "Holdback and prompt payment"

kind : "app"

requires : []

about : "The Construction Act's clocks from a proper invoice, and the 10% held back on each invoiced commitment of the project in view. Ontario's Construction Act, as a planner reads it: the owner pays a proper invoice within 28 days of getting it; a contractor pays its subcontractor within 7 days of being paid; 10% of each payment is held back until the 60-day lien period, counted from publication of substantial performance, has run. The clocks here run in calendar days from an invoice date (today unless another is typed) and the holdback is 10% of what is invoiced on each commitment: the project's own when a project is in view (its portfolio's master agreements are paid for every site, not by it), CORE's rule otherwise. It reads CORE's commitments and projects, and the host's today and project in view. Read-only; nothing is saved."

#samples-are-made-up : "four commitments for the tests, made up: three on the project the demonstration follows (two invoiced, one not) and one on another project"
samples :
  [id : "commitment-a", project : "riverside-tower-site-offices", title : "Gravel pad and site grading", vendor : "organization-08", value : 49800, invoiced : 41300, status : "Committed"]
  [id : "commitment-b", project : "riverside-tower-site-offices", title : "Call-up: two office trailers", vendor : "organization-06", value : 104900, invoiced : 12400, status : "Committed"]
  [id : "commitment-c", project : "riverside-tower-site-offices", title : "Mobile crane, two days", vendor : "organization-07", value : 7400, invoiced : 0, status : "Committed"]
  [id : "commitment-d", project : "sunfield-fourplex", title : "Deficiency carpentry", vendor : "organization-09", value : 8000, invoiced : 6000, status : "Committed"]
view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"], [id : "sunfield-fourplex", title : "Sunfield Fourplex", portfolio : "capital-projects"]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], commitments : [], projects : [], invoice : ""

#the-clocks : "the Act's three clocks from the day a proper invoice is given, in calendar days: paid by day 28, the subcontractor paid by day 35, and the 60-day lien period (in the Act it runs from publication of substantial performance; here from the same day, to see its length)"
clocks : [d | n : (d day-number), [[n + 28 date, "28 days: the owner pays the proper invoice"], [n + 35 date, "35 days: the contractor pays its subcontractor, 7 days after being paid"], [n + 60 date, "60 days: the lien period, as counted from publication of substantial performance"]]]

#whose-commitments : "the commitments the holdback is over: the project's own when a project is in view, else what CORE shows (everything, or a portfolio's)"
mine : [s | c : (s view project), if (s view projects has-any [p | p id = c]) [s commitments keep [x | x project = c], in-view [s commitments, s view]]]

#held-back : "10% of what is invoiced on each commitment with an invoice, the most held first"
held-back : [cs | cs keep [c | c invoiced > 0] each [c | c .. [held : (c invoiced / 10)]] sort-by [h | h held] reversed]

#project-title : "a project's title, or its id when the page hasn't it"
project-title : [s which | (s projects find [p | p id = which] else [title : which]) title]

#first-open : "CORE's commitments and projects, today and the project in view"
opened : [s e | s .. [today := e today, view := (e project view-of), commitments := "commitments" records, projects := "projects" records]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is]]
    "invoice", state .. [invoice := event text]
    any, state

#one-commitment : "a line for a commitment: its id, title and vendor, its project when another is in view, what is invoiced and what is held back"
line-of : [s h | row [label "{h id}: {h title} ({h vendor})", if (h project = (s view project)) [nothing, chip (project-title [s, h project]) .. [class : "quiet"]], label "{h invoiced dollars} invoiced", chip "{h held dollars} held back"]]

#summary : "the holdback of the project in view, for the project's home"
summary : [s | [[held-back (mine s) total-of [h | h held] dollars, "held back"]]]

draw :
  s |
  items : held-back (mine s)
  total : (items total-of [h | h held])
  given : (if (s invoice = "") [s today, s invoice])
  column
    row [heading title, chip "{items count} invoiced commitment{if (items count = 1) ["", "s"]}", today-label (s today)]
    project-pick (s view)
    headline [[total dollars, "held back"], [items total-of [h | h invoiced] dollars, "invoiced"]]
    box
      label "The Act's clocks from a proper invoice given {given ddmmmyyyy}"
      row [label "Invoice date", text-box [text : s invoice, on : [on : "invoice"], hint : "Invoice date", kind : "date"]]
      column (clocks given each [c | row [chip (c 1 ddmmmyyyy), label (c 2)]])
    box
      label "Held back: 10% of what is invoiced"
      if (items count = 0) [para "No invoiced commitment with this in view.", column (items each [h | line-of [s, h]])]
      row [label "Total held back", chip (total dollars)]
    para "The Act is quoted as a planner reads it, in calendar days; the edition in force and the contract rule. The holdback shown is 10% of what is invoiced, not of what has been paid, and the lien period really runs from publication of substantial performance, not from an invoice." .. [class : "quiet"]

#tests-run-the-update : "from the made-up commitments: the clocks from today, the holdback with the project in view and with everything in view, an invoice date typed, the summary, a drawn text"
s0 : start .. [commitments := samples, view := view-for-tests, projects := view-for-tests projects]
tests :
  clocks "2027-04-19" each [c | c 1] = ["2027-05-17", "2027-05-24", "2027-06-18"]
  held-back (mine s0) each [h | [h id, h held]] = [["commitment-a", 4130], ["commitment-b", 1240]]
  held-back (mine (update [s0, [on : "project", is : "ALL"]])) count = 3
  (update [s0, [on : "invoice", text : "2027-05-03"]]) invoice = "2027-05-03"
  summary s0 = [["$5,370.00", "held back"]]
  (draw s0) 1 2 text = "2 invoiced commitments"
  (draw (update [s0, [on : "invoice", text : "2027-05-03"]])) 4 1 text = "The Act's clocks from a proper invoice given 03MAY2027"
