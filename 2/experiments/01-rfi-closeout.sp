#about : "RFI close-out: an RFI is answered, reviewed and closed; each method's change goes back to the name it came through"
rfi :
  id : "rfi-0042"
  subject : "Slab edge at grid C4"
  status : "open"
  answer-text : ""
  log : []
  answer : [t | status := "answered", answer-text := t, log := log .. ["answered"]]
  review : [ok | status := (if ok ["reviewed", "open"]), log := log .. ["reviewed {ok}"]]
  close : [status := "closed", log := log .. ["closed"]]
  close-with-note : [n | status := "closed", log := log .. ["closed: {n}"], n]
original : rfi
rfi answer "Hold the edge 50 mm back from grid C4"
rfi review true
rfi close
#a-copy-keeps-its-own-history : "the original never changed: a copy kept by another name"
second : original
note : (second close-with-note "superseded by rfi-0043")
#a-project-holding-rfis : "closing through a path: the change goes back to project rfis 2"
project : [rfis : [original, rfi]]
project rfis 1 close
#a-procedure-that-closes-every-answered-rfi : "a step taken by a person-approved procedure, written as a cell sent the RFIs"
close-answered : [rs | rs each [r | if (r status = "answered") [(r close), r]]]
batch : [rfi .. [status := "answered", log := []], original]
closed : close-answered batch
[original status, rfi status, rfi log, second status, note, project rfis 1 status, closed each [r | r status]]
