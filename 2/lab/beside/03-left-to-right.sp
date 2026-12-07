rfis : [
  [id : "rfi-016", status : "Open", due : "2027-04-21"]
  [id : "rfi-017", status : "Closed", due : "2027-04-09"]
  [id : "rfi-018", status : "Open", due : "2027-04-12"]
  [id : "rfi-019", status : "Open", due : "2027-04-30"]
]
rfis keep [r | r status = "Open"] sort [a b | a due < (b due)] take 2 each [r | r id]
