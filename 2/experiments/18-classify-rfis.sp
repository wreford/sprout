#about : "Lazy inputs, match and any: 10,000 synthetic RFIs classified by status, age and priority. Each RFI has a lazy age, worked out only when a class asks for it."
today : 2500
statuses : ["open", "answered", "closed", "void"]
rfis : (10000 times [i | [id : "rfi-{i}", status : statuses (i * 7 mod 4 + 1), raised : (i * 13 mod 2400), priority : (if (i mod 9 = 0) ["urgent", "normal"]), age : (today - raised)]])
#class : "the first test that holds picks the class; each result is worked out only when picked"
class : [r | true match [
  r status = "void", "void"
  r status = "closed", "closed"
  r priority = "urgent" and (r age > 14), "urgent and late"
  r status = "open" and (r age > 60), "open, over 60 days"
  r status = "answered", "awaiting close-out"
  any, "open"
]]
#count-by : "the classes, counted: one keep per class over all 10,000 (no grouping word)"
names : ["void", "closed", "urgent and late", "open, over 60 days", "awaiting close-out", "open"]
classes : (rfis each class)
counts : (names each [n | [class : n, rfis : (classes keep [c | c = n]) count]])
#status-match : "the same on status alone, with a text's match"
short : (rfis each [r | r status match ["open", 1, "answered", 2, any, 0]] fold [0, [a b | a + b]])
[counts : counts, total : (counts fold [0, [s c | s + (c rfis)]]), short : short]
