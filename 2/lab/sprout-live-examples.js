// Everything below is real Sprout 2.0 source. Parameters are ordinary fields,
// not hidden JavaScript state; moving sliders edits the same source as typing.
export const EXAMPLES = [
 {id:'derive',title:'Derive a footing',tag:'Parametric geometry',detail:'Change a dimension. Geometry, net area, concrete volume and cost update together.',hints:'Try width = 5000 or change the void. All dimensions are millimetres.',knobs:[['width','Width (mm)',1000,10000,100],['length','Length (mm)',1500,12000,100],['depth','Depth (mm)',150,1500,50],['opening','Opening (mm)',0,900,50]],source:`#derive : "a concrete footing with a square opening"
width : 4200
length : 8000
depth : 600
opening : 900
rate : 310

gross : (width * length)
net : (gross - (opening * opening))
volume : (net * depth / 1000000000)
cost : (volume * rate)
result : [
  kind : "section"
  title : "Footing plan"
  width : width, length : length, opening : opening
  metrics : [
    ["Concrete m³", volume]
    ["Net area m²", net / 1000000]
    ["CAD estimate", cost]
  ]
]`},
 {id:'network',title:'Find the critical path',tag:'Planning logic',detail:'A tiny real network using the same Sprout scheduling library as PATH.',hints:'Make excavation longer, or reduce the cure time. Follow the critical activities.',knobs:[['excavate','Excavate (days)',1,14,1],['form','Form & steel (days)',1,16,1],['cure','Cure (days)',1,14,1]],source:`#plan : "the critical path is calculated, not drawn"
excavate : 4
form : 6
cure : 3
today : "2027-04-19"
activities : [
  [id : "excavate", start : today, days : excavate]
  [id : "access", start : today, days : 3]
  [id : "form-steel", start : today, days : form, after : ["excavate"]]
  [id : "pour", start : today, days : 1, after : ["form-steel", "access"]]
  [id : "cure", start : today, days : cure, after : ["pour"]]
  [id : "release", start : today, days : 0, after : ["cure"]]
]
plan : schedule (network [activities, weekdays, today])
result : [
  kind : "schedule", title : "Concrete release"
  finish : plan finish, rows : plan activities
  metrics : [
    ["Finish", plan finish]
    ["Critical activities", plan activities keep [a | a critical] count]
  ]
]`},
 {id:'doubt',title:'A number with doubt',tag:'Uncertainty',detail:'Sprout uncertain numbers carry their samples through ordinary arithmetic.',hints:'Increase the worst case or change the target. The distribution and probability recompute from Sprout.',knobs:[['worst','Worst delivery (min)',25,100,1],['target','Time available (min)',25,100,1]],source:`#risk : "tri [minimum, likely, maximum]"
worst : 42
target : 45
travel : (tri [12, 20, worst] named "delivery" seeded 7)
gate : (tri [4, 8, 20] named "gate" seeded 7)
unload : (tri [5, 8, 14] named "unload" seeded 7)
total : (travel + gate + unload)
result : [
  kind : "histogram", title : "Minutes from dispatch to placement"
  samples : total samples, target : target
  metrics : [
    ["P50 minutes", total p50]
    ["P80 minutes", total p80]
    ["Chance within target (%)", total odds-under target * 100]
  ]
]`},
 {id:'records',title:'A project in five cells',tag:'Data wrangling',detail:'Filter, sort and aggregate records without a second data model.',hints:'Change an RFI status or the due-days threshold. The same records drive the table and summary.',knobs:[['window','Due within (days)',0,14,1]],source:`#core : "a tiny synthetic set of project actions"
window : 5
records : [
  [id : "A01", owner : "Civil", status : "Open", due : 2]
  [id : "A02", owner : "MEP", status : "Done", due : 1]
  [id : "A03", owner : "Civil", status : "Open", due : 7]
  [id : "A04", owner : "QA", status : "Open", due : 3]
  [id : "A05", owner : "MEP", status : "Open", due : 5]
]
open : (records keep [r | r status = "Open"])
due : (open keep [r | r due <= window] sort-by [r | r due])
result : [
  kind : "table", title : "Actions requiring attention"
  columns : ["ID", "Owner", "Status", "Due in days"]
  rows : (due each [r | [r id, r owner, r status, r due]])
  metrics : [
    ["All records", records count]
    ["Open", open count]
    ["Due soon", due count]
  ]
]`},
 {id:'curve',title:'Draw with mathematics',tag:'Creative coding',detail:'A few lines of Sprout produce a changing vector drawing.',hints:'Try 5 across and 7 down, or increase the sample count. Squint at the screen and drag!',knobs:[['across','Across loops',1,12,1],['down','Down loops',1,12,1],['point-count','Points',12,300,12],['phase','Phase (°)',0,360,5]],source:`#play : "one curve, no static image"
across : 3
down : 2
point-count : 144
phase : 25
curve : (point-count + 1 times [
  k |
  turn : (k - 1 / point-count * 360 radians)
  [
    turn * across + (phase radians) sin
    turn * down cos
  ]
])
result : [
  kind : "curve", title : "Lissajous"
  points : curve
  metrics : [
    ["Across loops", across]
    ["Down loops", down]
    ["Sample points", point-count + 1]
  ]
]`}
];
