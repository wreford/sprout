title : "Site"

kind : "app"

requires : ["save"]

about : "The site on a map and the model in 3D in one view (1.0's GIS and 6D model, together). One stored coordinate per site, the model's anchor (its latitude, longitude and turn, as Xtrůd writes it); everything spatial is worked out from it by the engine (engine/geo.js). The map shows the lot, the compound and its trailers (CORE's fleet records), the laydown areas and the crane's reach; the model shows Xtrůd's published elements over the map at the same place. Tap a component to see its record: what it is (3D), when it goes in (4D, its activity), what it costs (5D) and every record linked to it (6D: RFIs, risks, actions, requirements, commitments). The date slider shows the compound as built by that day from the schedule, with the crane and the laydown on site that day. Map tiles are OpenStreetMap's (data © OpenStreetMap contributors, ODbL), fetched as a person pans, as their tile usage policy allows for light use with the attribution shown. The site, its model and its records are CORE's demonstration: made up."

#the-model-frame : "Xtrůd's published rows for the site offices (decision 52): each element's box in site metres from the anchor (x east, y north, z up, as [min x, max x, min y, max y, min z, max z]), and the solids it is drawn with: a box, or a beam [from, to, size] for what leans (the boom, the ramp, the stair's flight, the line). Worked out from the compound's own numbers in Xtrůd (#compound): the pad 31 × 27 m, the offices 12.2 × 3.66 m stacked on 900 mm of cribbing, the boom 24 m at 48°."
cribs : (12 times [i | k : ((i - 1) mod 6), y : (if (i <= 6) [-4.9, -7.36]), [6.3 + (k * 2.2), 6.9 + (k * 2.2), y, y + 0.6, 0, 0.9]])
toilets : (4 times [i | [15.6 + (i - 1 * 1.4), 16.75 + (i - 1 * 1.4), -14.31, -13.16, 0, 2.25]])
extinguishers : [[15.4, 15.58, -9.95, -9.77, 0, 0.56], [24.51, 24.69, -8.15, -7.97, 0, 0.56], [14.31, 14.49, -13.25, -13.07, 0, 0.56]]
published :
  [id : "compound-pad", model : "compound", element : "Gravel Pad<1>", colour : "#b9b2a4", box : [0, 31, -27, 0, -0.3, 0], shapes : [[0, 31, -27, 0, -0.3, 0]]]
  [id : "compound-cribs", model : "compound", element : "Cribbing<1>", colour : "#8a6b4a", box : [6.3, 17.9, -7.36, -4.3, 0, 0.9], shapes : cribs]
  [id : "compound-lower", model : "compound", element : "Lower Office<1>", colour : "#e9e5db", box : [6, 18.2, -7.66, -4, 0.9, 3.95], shapes : [[6, 18.2, -7.66, -4, 0.9, 3.95]]]
  [id : "compound-upper", model : "compound", element : "Upper Office<1>", colour : "#dfe6ea", box : [6, 18.2, -7.66, -4, 3.95, 7], shapes : [[6, 18.2, -7.66, -4, 3.95, 7]]]
  [id : "compound-wash", model : "compound", element : "Washroom Trailer<1>", colour : "#cfe3e8", box : [8, 14.1, -15.6, -13.16, 0, 2.9], shapes : [[8, 14.1, -15.6, -13.16, 0, 2.9]]]
  [id : "compound-toilets", model : "compound", element : "Portable Toilet<1>", colour : "#3d8b5a", box : [15.6, 20.95, -14.31, -13.16, 0, 2.25], shapes : toilets]
  [id : "compound-stair", model : "compound", element : "Stair and Landing<1>", colour : "#8d97a1", box : [15.89, 24, -9.16, -7.66, 0, 5.15], shapes : [[15.89, 18.4, -9.16, -7.66, 4, 4.15], [from : [18.4, -8.41, 4], to : [24, -8.41, 0.1], size : 1.3], [15.89, 16.01, -9.16, -9.04, 0, 4], [18.28, 18.4, -9.16, -9.04, 0, 4], [15.89, 18.4, -9.16, -9.1, 5.1, 5.15]]]
  [id : "compound-ramp", model : "compound", element : "Ramp<1>", colour : "#a9a397", box : [3.89, 17.8, -9.36, -7.66, 0, 1.1], shapes : [[15.89, 17.8, -9.36, -7.66, 0, 1.1], [from : [3.89, -8.51, 0.05], to : [15.89, -8.51, 1.05], size : 1.5]]]
  [id : "compound-fence", model : "compound", element : "Hoarding<1>", colour : "#d7c9a3", box : [0.5, 30.5, -26.5, -1.5, 0, 1.83], shapes : [[0.5, 30.5, -1.54, -1.5, 0, 1.83], [0.5, 0.54, -26.5, -1.5, 0, 1.83], [30.46, 30.5, -26.5, -1.5, 0, 1.83], [0.5, 20, -26.5, -26.46, 0, 1.83], [26, 30.5, -26.5, -26.46, 0, 1.83]]]
  [id : "compound-gate", model : "compound", element : "Gate<1>", colour : "#c0ad7e", box : [20, 26, -26.52, -26.44, 0, 1.83], shapes : [[20, 26, -26.52, -26.44, 0, 1.83]]]
  [id : "compound-tank", model : "compound", element : "Propane Tank<1>", colour : "#e4e6e8", box : [0.62, 1.38, -5.58, -4.82, 0, 1.31], shapes : [[0.62, 1.38, -5.58, -4.82, 0, 1.31]]]
  [id : "compound-ext", model : "compound", element : "Fire Extinguisher<1>", colour : "#d0302c", box : [14.31, 24.69, -13.25, -7.97, 0, 0.56], shapes : extinguishers]
  [id : "compound-crane", model : "compound", element : "Mobile Crane<1>", colour : "#e0a526", box : [6.1, 18.1, -23.4, -5.94, 0, 20.5], shapes : [[6.1, 18.1, -22.7, -21.3, 0.6, 2.1], [16.3, 18.1, -22.7, -21.8, 2.1, 3.4], [6.7, 7.1, -24.1, -19.9, 0, 0.9], [16.7, 17.1, -24.1, -19.9, 0, 0.9], [10.7, 13.5, -23.4, -20.6, 2.1, 2.7], [from : [12.1, -22, 2.7], to : [12.1, -5.94, 20.5], size : 0.9]]]
  [id : "compound-line", model : "compound", element : "Overhead Power Line<1>", colour : "#4a4f55", box : [-2.18, 32.18, 2.3, 3.7, 0, 10.5], shapes : [[-2.18, -1.82, 2.82, 3.18, 0, 10.5], [31.82, 32.18, 2.82, 3.18, 0, 10.5], [-2.6, -1.4, 2, 4, 10, 10.15], [31.4, 32.6, 2, 4, 10, 10.15], [from : [-2, 2.3, 10.15], to : [32, 2.3, 10.15], size : 0.09], [from : [-2, 3, 10.15], to : [32, 3, 10.15], size : 0.09], [from : [-2, 3.7, 10.15], to : [32, 3.7, 10.15], size : 0.09]]]

#the-anchor : "the site's one stored coordinate, as Xtrůd writes it from the model's location (model-sites): latitude, longitude and turn (the bearing plan north points to), and the lot's corners from its site-boundary"
anchored : [[id : "compound", model : "compound", project : "riverside-tower-site-offices", title : "Riverside Tower site offices", latitude : 43.6455, longitude : -79.395, turn : 0, lot : [[43.645572, -79.395075], [43.645572, -79.394552], [43.645212, -79.394552], [43.645212, -79.395075]]]]

#laydown-areas : "where material waits on the pad, and when: the stair steel and cribs before they go in, then the tower's shoring and rebar once the offices are set (the pad is reused as the laydown base). Made up, kept as records of their own"
laid : [[id : "laydown-01", project : "riverside-tower-site-offices", title : "Cribs and stair steel", box : [20.5, 29.5, -12, -3], from : "2027-04-12", until : "2027-04-29"], [id : "laydown-02", project : "riverside-tower-site-offices", title : "Tower shoring and rebar", box : [20.5, 29.5, -25.5, -17], from : "2027-04-26", until : "2028-10-31"]]

#the-crane : "the crane's reach on the pad, worked out in Xtrůd from the boom: 24 m at 48° reaches 16.1 m from the turntable; at the limiter's 32° it reaches 20.4 m (requirement-105 keeps it 3 m clear of the line)"
crane-at : [x : 12.1, y : -22, reach : 16.1, limit : 20.4]

#examples-for-tests : "three of CORE's components, their activities, and an RFI linked to one, for the tests cell; the app reads CORE's own"
examples : [[id : "component-pad", project : "riverside-tower-site-offices", name : "Gravel Pad<1>", part : "Gravel Pad", ifc : "IfcSlab", activity : "activity-pad", cost : 23744, tag : "", until : "2028-10-31"], [id : "component-lower", project : "riverside-tower-site-offices", name : "Lower Office<1>", part : "Lower Office", ifc : "IfcBuildingElementProxy", activity : "activity-lower", cost : 20700, tag : "trailer-101", until : "2028-10-31"], [id : "component-crane", project : "riverside-tower-site-offices", name : "Mobile Crane<1>", part : "Mobile Crane and Boom", ifc : "IfcBuildingElementProxy", activity : "activity-lower", cost : 7400, tag : "", until : "2027-04-22"]]
act-examples : [[id : "activity-pad", name : "Gravel pad", start : "2027-04-06", finish : "2027-04-13", pct : 100], [id : "activity-lower", name : "Set the lower office", start : "2027-04-21", finish : "2027-04-21", pct : 0]]
other-examples : [[id : "rfi-006", title : "Tie-downs for the stacked offices", status : "Open", links : "requirement-205, component-upper, component-lower, risk-02"]]
fleet-examples : [[id : "trailer-101", title : "Office trailer, three offices (lower)", rate : 1150, status : "On site"]]

start :
  today : "2027-04-19", day : "2027-04-19", show : "both", chosen : "", view : [project : "ALL", projects : [], portfolios : []]
  sites : [], elements : [], comps : [], acts : [], fleet : [], laydown : [], others : []

#the-slider : "the dates the slider runs over: from the first of the month the compound is set up to a fortnight after it opens, a day a step"
first-day : "2027-04-01"
last-day : "2027-05-14"
span : (first-day days-to last-day)
day-at : [n | first-day day-number + n date]

#first-open : "the site (its anchor), Xtrůd's elements, the laydown, and CORE's components, activities, fleet and every record that can link to a component"
opened :
  s e |
  kin : (record-kinds keep [k | k != "components"] each [k | k records] fold [[], [a x | a .. x]])
  here : ("model-sites" records-or anchored)
  els : ("model-elements" records-or published)
  lay : ("laydown" records-or laid)
  s .. [today := e today, day := e today, view := (e project view-of), sites := here, elements := els, laydown := lay, comps := "components" records, acts := "activities" records, fleet := "fleet" records, others := kin]

#the-site-in-view : "the site of the project in view: its own (Harbour Island shows the island), else its portfolio's; with everything in view, the first one"
site-of :
  s |
  wanted : (s view project)
  mine : (s view projects keep [p | p id = wanted])
  portfolio : (if (mine count = 0) ["", mine 1 get "portfolio"])
  own : (s sites keep [x | wanted = "ALL" or (x project = wanted)])
  here : own .. (s sites keep [x | x project = portfolio])
  if (here count = 0) [none, here 1]

#got : "got [record, field]: the field as CORE keeps it, \"\" when the record has none (the store keeps no empty fields)"
got : [r f | v : (r get f), if (v = none) ["", v]]

#a-component-of : "the component an element is (CORE's component names the element, as Xtrůd's Gravel Pad<1>), its activity, and its fleet record (a trailer's tag)"
comp-of : [s el | c : (s comps keep [x | x name = (el element)]), if (c count = 0) [none, c 1]]
act-of : [s c | a : (s acts keep [x | x id = (c get "activity")]), if (a count = 0) [none, a 1]]
trailer-of : [s c | t : (s fleet keep [x | x id = (got [c, "tag"])]), if (t count = 0) [none, t 1]]

#as-built-that-day : "where a component stands on a day (4D): gone after its until (the crane leaves), later before its activity starts, going in while it runs, built after; there for what no activity puts in (the utility's line)"
state-on : [s el d |
  c : comp-of [s, el]
  a : (if (c = none) [none, act-of [s, c]])
  until : (if (c = none) ["", got [c, "until"]])
  gone : (until != "" and (d > until))
  if (gone) ["gone", if (a = none) ["there", if (d < (got [a, "start"])) ["later", if (d > (got [a, "finish"])) ["built", "going-in"]]]]
]

#what-is-drawn : "each element as the host's map and scene draw it: id, its label (the part, and the trailer's fleet id), colour, solids, where it stands that day and whether it is chosen"
drawn : [s | s elements each [el | c : comp-of [s, el], t : (if (c = none) [none, trailer-of [s, c]]), [id : el id, label : (if (c = none) [el element, "{got [c, "part"]}{if (t = none) ["", " · " .. (t id)]}"]), colour : el colour, box : el box, shapes : el shapes, state : state-on [s, el, s day], chosen : (el id = (s chosen))]]]
areas : [s | s laydown keep [l | s day >= (l from) and (s day <= (l until))] each [l | [id : l id, label : l title, box : l box]]]
crane-on : [s | cr : (s elements keep [el | el id = "compound-crane"]), cr count > 0 and (["going-in", "built", "there"] keep [x | x = (state-on [s, cr 1, s day])] count > 0)]
rings : [s | if (crane-on s) [[[x : crane-at x, y : crane-at y, r : crane-at reach, label : "crane reach at 48°"], [x : crane-at x, y : crane-at y, r : crane-at limit, label : "at the limiter, 32°"]], []]]

#the-sites-own : "the state narrowed to the site's own: the elements of its model and the laydown of its project (Riverside's compound and Harbour Island share the kinds)"
narrowed : [s site | s .. [elements := (s elements keep [el | el get "model" = (site model)]), laydown := (s laydown keep [l | l get "project" = (site project)])]]

#the-view-tags : "the map (OpenStreetMap under the lot, the ground's contours from the model's surfaces, the compound's footprints and labels, north arrow and scale) and the scene (the model in 3D, over the map in both): what is shown, from the anchor"
view-of-site :
  s site |
  here : narrowed [s, site]
  v : [anchor : [site latitude, site longitude, site turn], model : site model, lot : site lot, items : drawn here, areas : areas here, rings : rings here, on : [on : "pick"]]
  s show match ["map", [tag : "map"] .. v, "model", [tag : "scene", ground : false] .. v, any, [tag : "scene", ground : true] .. v]

#a-components-record : "a component's record (CORE's 6D model, one at a time): what it is (3D), when it goes in (4D), what it costs (5D) and everything linked to it (6D); its trailer's fleet record when it is one"
picked :
  s |
  el : (s elements keep [x | x id = (s chosen)])
  c : (if (el count = 0) [none, comp-of [s, el 1]])
  if (c = none) [nothing, record-box [s, el 1, c]]
record-box :
  s el c |
  a : act-of [s, c]
  t : trailer-of [s, c]
  links : linked-from [s others, c id]
  box
    row [heading (got [c, "part"]), chip (state-on [s, el, s day] match ["built", "built", "going-in", "going in", "later", "not yet", "gone", "gone", any, "there"]), button ["Close", [on : "pick", is : ""]]]
    para "3D: {ifc-words (got [c, "ifc"])}, {c id}{if (got [c, "tag"] = "") ["", ", tag " .. (got [c, "tag"])]}."
    para (if (a = none) ["4D: no activity puts it in.", "4D: {a name} ({a id}), {a start ddmmmyyyy} to {a finish ddmmmyyyy}, {got [a, "pct"]}% done."])
    para "5D: {if (got [c, "cost"] = "" or (c cost = 0)) ["not bought", c cost dollars]}."
    if (t = none) [nothing, para "Fleet: {t id}, {t title}, {t status}{if (got [t, "rate"] = "") ["", ", " .. (t rate dollars) .. " a month"]}."]
    label "6D: linked to it"
    column (if (links count = 0) [[para "Nothing links here yet." .. [class : "quiet"]], links each [x | record-line [x, nothing]]])

#ifc-words : "what kind of thing a component is, in words (IFC's class names are for software), as 1.0's model view says it"
ifc-words : [t | t match ["IfcSlab", "a slab", "IfcFooting", "a footing", "IfcStair", "a stair", "IfcRailing", "a railing", "IfcDoor", "a door", "IfcTank", "a tank", "IfcSanitaryTerminal", "toilet fixtures", any, "a building element"]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", (state view project := event is)
    "show", (state show := event is)
    "day", (state day := day-at (event is))
    "today", (state day := state today)
    "pick", (state chosen := (if (event is = (state chosen)) ["", event is]))
    any, state

draw :
  s |
  site : site-of s
  here : (if (site = none) [s, narrowed [s, site]])
  if (site = none)
    column [heading "Site", project-pick (s view), para "No site is modelled for the project in view. Riverside Tower's site offices are: pick them above."]
    column
      row [heading "Site", today-label (s today)]
      project-pick (s view)
      para "{site title}: {site latitude}° N, {0 - (site longitude)}° W. The anchor is the one stored coordinate; the rest is worked out from it." .. [class : "quiet"]
      segments [[["map", "Map"], ["model", "Model"], ["both", "Both"]], s show, [on : "show"]]
      row [label "As built by", [tag : "slider", min : 0, max : span, value : (first-day days-to (s day)), on : [on : "day"], hint : "The day"], label (s day ddmmmyyyy), button ["Today", [on : "today"]]]
      view-of-site [s, site]
      row [chip "built", chip "going in" .. [class : "late"], chip "not yet: faint", if (crane-on here) [chip "crane on site", nothing], chip "{areas here count} laydown"]
      picked s

tests :
  cribs count = 12
  cribs 7 = [6.3, 6.9, -7.36, -6.76, 0, 0.9]
  day-at 18 = "2027-04-19"
  (s : start .. [comps := examples, acts := act-examples, elements := published], [state-on [s, published 1, "2027-04-05"], state-on [s, published 1, "2027-04-10"], state-on [s, published 1, "2027-04-19"], state-on [s, published 3, "2027-04-21"], state-on [s, published 14, "2027-04-19"]]) = ["later", "going-in", "built", "going-in", "there"]
  (s : start .. [comps := examples, acts := act-examples, elements := published], [crane-on (s .. [day := "2027-04-21"]), crane-on (s .. [day := "2027-04-25"])]) = [true, false]
  (s : start .. [comps := examples, acts := act-examples, elements := published, fleet := fleet-examples], drawn s 3 label) = "Lower Office · trailer-101"
  areas (start .. [laydown := laid, day := "2027-04-27"]) each [a | a id] = ["laydown-01", "laydown-02"]
  (update [start, [on : "pick", is : "compound-lower"]]) chosen = "compound-lower"
  (update [start .. [chosen := "compound-lower"], [on : "pick", is : "compound-lower"]]) chosen = ""
  (update [start, [on : "day", is : 3]]) day = "2027-04-04"
  (s : start .. [sites := anchored, elements := published, comps := examples, acts := act-examples, fleet := fleet-examples, others := other-examples, chosen := "compound-lower"], (draw s) tag) = "column"
  (s : start .. [sites := anchored, elements := published, comps := examples, acts := act-examples, show := "map"], view-of-site [s, anchored 1] tag) = "map"
  (s : start .. [sites := anchored .. [[id : "island", model : "harbour-island", project : "harbour-island"], [id : "yard", model : "yard", project : "project-office-construction"]]], [site-of s, site-of (s .. [view := [project : "harbour-island", projects : [[id : "harbour-island"]], portfolios : []]]), site-of (s .. [view := [project : "lakeview-site-office", projects : [[id : "lakeview-site-office", portfolio : "project-office-construction"]], portfolios : []]]), site-of (s .. [view := [project : "riverside-tower-site-offices", projects : [], portfolios : []]]), site-of (s .. [view := [project : "lakeview-warehouse", projects : [], portfolios : []]])] each [x | if (x = none) ["none", x id]]) = ["compound", "island", "yard", "compound", "none"]
  (s : start .. [elements := published .. [[id : "hi-pad", model : "harbour-island", element : "Pad<1>", colour : "#d8c8a0", box : [0, 1, 0, 1, 0, 1], shapes : []]], laydown := laid .. [[id : "laydown-hi", project : "harbour-island", title : "Fill", box : [0, 1, 0, 1], from : "2027-04-01", until : "2027-05-01"]], day := "2027-04-21", comps := examples, acts := act-examples], v : view-of-site [s, anchored 1], w : view-of-site [s, [model : "harbour-island", project : "harbour-island", latitude : 43.608, longitude : -79.356, turn : 0, lot : []]], [v items count, v areas count, v rings count, w items count, w areas count, w rings count]) = [14, 1, 2, 1, 1, 0]
  linked-from [other-examples, "component-lower"] count = 1
  ifc-words "IfcStair" = "a stair"
