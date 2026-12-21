title : "Site"

kind : "app"

requires : ["save"]

about : "The site on a map and the model in 3D in one view (1.0's GIS and 6D model, together). One stored coordinate per site, the model's anchor (its latitude, longitude and turn, as Xtrůd writes it); everything spatial is worked out from it by the engine (engine/geo.js). The map shows the lot, the island's elements, the laydown areas and a crane's reach where the model has one; the model shows Xtrůd's published elements over the map at the same place. Tap a component to see its record: what it is (3D), when it goes in (4D, its activity), what it costs (5D) and every record linked to it (6D: RFIs, risks, actions, requirements, commitments). The date at the top shows the site as built by that day from the schedule, with the laydown on site that day. Map tiles are OpenStreetMap's (data © OpenStreetMap contributors, ODbL), fetched as a person pans, as their tile usage policy allows for light use with the attribution shown. The site, its model and its records are CORE's demonstration: made up."

#the-model-frame : "Xtrůd's published rows for a site (decision 52): each element's box in site metres from the anchor (x east, y north, z up, as [min x, max x, min y, max y, min z, max z]), and the solids it is drawn with: a box, or a beam [from, to, size] for what leans (a crane's jib, a ramp, a stair's flight). These samples are Harbour Island's own: T1 and T2 as its model draws them (a podium 25 m high, the shaft set back 8 m, a crown set back 8 m more), T2's tower crane on its core (a 55 m luffing jib at 48°), and the harbour"
published :
  [id : "hi-tower-t1", model : "harbour-island", element : "Tower T1<1>", colour : "#7ea6c8", box : [-120, -60, -40, 20, 3, 293], shapes : [[-120, -60, -40, 20, 3, 28], [-112, -68, -32, 12, 28, 281], [-104, -76, -24, 4, 281, 293]]]
  [id : "hi-tower-t2", model : "harbour-island", element : "Tower T2<1>", colour : "#8fb6d6", box : [-20, 40, -60, 0, 3, 243], shapes : [[-20, 40, -60, 0, 3, 28], [-12, 32, -52, -8, 28, 231], [-4, 24, -44, -16, 231, 243]]]
  [id : "hi-t2-crane", model : "harbour-island", element : "Tower Crane<1>", colour : "#e0a526", box : [-5, 47.4, -31, -29, 28, 303.47], shapes : [[9, 11, -31, -29, 28, 262], [from : [10, -30, 262], to : [46.8, -30, 302.87], size : 1.2], [from : [10, -30, 262], to : [-4, -30, 262], size : 2]]]
  [id : "hi-harbour", model : "harbour-island", element : "Harbour<1>", colour : "#4f86b8", box : [-1600, 1600, -700, 1700, -0.6, -0.1], shapes : [[-1600, 1600, -700, 1700, -0.6, -0.1]]]

#the-anchor : "the site's one stored coordinate, as Xtrůd writes it from the model's location (model-sites): latitude, longitude and turn (the bearing plan north points to), and the lot's corners from its site-boundary"
anchored : [[id : "harbour-island", model : "harbour-island", project : "harbour-island", title : "Harbour Island", latitude : 43.608, longitude : -79.356, turn : 0, lot : [[43.610695, -79.361583], [43.610695, -79.350417], [43.605305, -79.350417], [43.605305, -79.361583]]]]

#laydown-areas : "where material waits, and when: the towers' rebar, formwork and curtain wall units south of T2 and T3, then the portal's formwork and the gas main's pipe west of the ramp. Made up, kept as records of their own"
laid : [[id : "laydown-hi-01", project : "harbour-island", title : "Towers: rebar, formwork and curtain wall units", box : [40, 110, -130, -80], from : "2027-04-12", until : "2028-12-22"], [id : "laydown-hi-02", project : "harbour-island", title : "Tunnel portal: ramp formwork and the gas main's pipe", box : [-120, -50, 160, 220], from : "2027-06-01", until : "2027-12-17"]]

#the-crane : "a crane's reach, from its mast on T2's core: the 55 m luffing jib at 48° reaches 36.8 m; at the limiter's 20° it reaches 51.7 m"
crane-at : [x : 10, y : -30, reach : 36.8, limit : 51.7]

#examples-for-tests : "three of CORE's components, their activities, and an RFI linked to one, for the tests cell; the app reads CORE's own"
examples : [[id : "component-hi-tower-t1", project : "harbour-island", name : "Tower T1<1>", part : "Tower T1", ifc : "IfcBuilding", activity : "activity-hi-t1-structure", cost : 980000000, tag : "", until : ""], [id : "component-hi-tower-t2", project : "harbour-island", name : "Tower T2<1>", part : "Tower T2", ifc : "IfcBuilding", activity : "activity-hi-t2-structure", cost : 800000000, tag : "", until : ""], [id : "component-hi-t2-crane", project : "harbour-island", name : "Tower Crane<1>", part : "Tower crane TC-4", ifc : "IfcBuildingElementProxy", activity : "activity-hi-t2-structure", cost : 1462000, tag : "fleet-hi-02", until : "2027-11-05"]]
act-examples : [[id : "activity-hi-t1-structure", name : "T1 structure: core and floors, 72 storeys", start : "2026-03-02", finish : "2027-02-26", pct : 100], [id : "activity-hi-t2-structure", name : "T2 structure: core and floors, 60 storeys", start : "2026-06-01", finish : "2027-10-29", pct : 55]]
other-examples : [[id : "rfi-hi-02", title : "T2 outrigger wall thickness at level 40", status : "Open", links : "activity-hi-t2-structure, component-hi-tower-t2, submittal-hi-02"]]
fleet-examples : [[id : "fleet-hi-02", title : "Tower crane TC-4, luffing, 64 tonne-metres", rate : 86000, status : "On site"]]

start :
  today : "2027-04-19", day : "2027-04-19", show : "4d", chosen : "", detail : "", cwa : "", package : "", isolated : false, tools : false, view : [project : "ALL", projects : [], portfolios : []]
  sites : [], elements : [], comps : [], acts : [], fleet : [], laydown : [], detailParents : [], elementIndex : [], compIndex : [], actIndex : [], macroGroups : none, detailGroups : none, cwas : [], wbsIndex : [], areaIndex : []

#first-open : "the site (its anchor), Xtrůd's elements, the laydown, and CORE's components, activities, fleet and every record that can link to a component"
opened :
  s e |
  here : ("model-sites" records-or anchored)
  els : ("model-elements" records-or published)
  lay : ("laydown" records-or laid)
  cs : "components" records
  ac : "activities" records
  wb : "wbs" records
  wi : (wb each [w | [w id, w]] from-pairs)
  areas-of-tree : (wb each [w | [w id, wbs-area [wi, w id, 20]]] from-pairs)
  -- Immutable indexes, built once on the record snapshot in the opening event.
  macros : ((els keep [el | got [el, "detailOf"] = ""]) group [el | el model])
  details : ((els keep [el | got [el, "detailOf"] != ""]) group [el | el detailOf])
  parents : (details pairs each [k v | [k, true]] from-pairs)
  ei : (els each [el | [el id, el]] from-pairs)
  ci : (cs each [c | [c id, c]] from-pairs)
  ai : (ac each [a | [a id, a]] from-pairs)
  s .. [today := e today, day := e today, view := (e project view-of), sites := here, elements := els, laydown := lay, comps := (cs keep [c | got [c, "detailOf"] = ""]), acts := ac, fleet := "fleet" records, detailParents := parents, elementIndex := ei, compIndex := ci, actIndex := ai, macroGroups := macros, detailGroups := details, cwas := (wb keep [w | w type = "CWA"]), wbsIndex := wi, areaIndex := areas-of-tree]

#work-area : "CWA membership comes from the actual WBS ancestry of a component or its scheduled activity, never spatial proximity."
wbs-area : [wi id left |
  w : (wi get id)
  if (w = none or (left <= 0)) ["", if (got [w, "type"] = "CWA") [w id, wbs-area [wi, got [w, "parent"], left - 1]]]
]
cwa-of : [s el |
  c : comp-of [s, el]
  a : (if (c = none) [none, act-of [s, c]])
  direct : (if (c = none) [none, s areaIndex get (got [c, "wbs"])])
  from-activity : (if (a = none) [none, s areaIndex get (got [a, "wbs"])])
  if (direct != none and (direct != "")) [direct, if (from-activity = none) ["", from-activity]]
]
in-area : [s rows | if (s cwa = "") [rows, rows keep [el | cwa-of [s, el] = (s cwa)]]]
package-rows : [s site |
  pkg : (s wbsIndex get (s package))
  ids : (if (pkg = none) [[], pkg get "modelElementIds"])
  if (ids = none or (ids count = 0))
    (members : (s elements keep [el | c : comp-of [s, el], el model = (site model) and (c != none) and (got [c, "wbs"] = (s package))]), included : (members each [el | [el id, true]] from-pairs), members keep [el | (included get (got [el, "detailOf"]) != true) and (included get (got [el, "macroOf"]) != true)])
    ((ids each [id | element-of [s, id]]) keep [el | el != none and (el model = (site model))])
]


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
comp-of : [s el | direct : (s compIndex get (got [el, "component"])), if (direct != none) [direct, (c : (s comps keep [x | x name = (el element)]), if (c count = 0) [none, c 1])]]
act-of : [s c | direct : (s actIndex get (got [c, "activity"])), if (direct != none) [direct, (a : (s acts keep [x | x id = (c get "activity")]), if (a count = 0) [none, a 1])]]
trailer-of : [s c | t : (s fleet keep [x | x id = (got [c, "tag"])]), if (t count = 0) [none, t 1]]

#as-built-that-day : "where a component stands on a day (4D): gone after its until (the crane leaves), later before its activity starts, going in while it runs, built after; there for what no activity puts in (the harbour)"
state-on : [s el d |
  c : comp-of [s, el]
  a : (if (c = none) [none, act-of [s, c]])
  until : (if (c = none) ["", got [c, "until"]])
  gone : (until != "" and (d > until))
  if (gone) ["gone", if (a = none) ["there", if (d < (got [a, "start"])) ["later", if (d > (got [a, "finish"])) ["built", "going-in"]]]]
]

#what-is-drawn : "each element as the host's map and scene draw it: id, its label (the part, and the trailer's fleet id), colour, solids, where it stands that day and whether it is chosen"
element-label : [s el | c : comp-of [s, el], t : (if (c = none) [none, trailer-of [s, c]]), if (c = none) [el element, "{got [c, "part"]}{if (t = none) ["", " · " .. (t id)]}"]]
drawn : [s | s elements each [el | [id : el id, label : element-label [s, el], colour : el colour, box : el box, shapes : el shapes, state : (if (s detail = "" and (s isolated = false) and (s cwa = "") and (s package = "")) [state-on [s, el, s day], "there"]), chosen : (el id = (s chosen))]]]
areas : [s | s laydown keep [l | s day >= (l from) and (s day <= (l until))] each [l | [id : l id, label : l title, box : l box]]]
crane-on : [s | cr : (s elements keep [el | el element includes "Crane"]), cr count > 0 and (["going-in", "built", "there"] keep [x | x = (state-on [s, cr 1, s day])] count > 0)]
rings : [s | if (crane-on s) [[[x : crane-at x, y : crane-at y, r : crane-at reach, label : "crane reach at 48°"], [x : crane-at x, y : crane-at y, r : crane-at limit, label : "at the limiter, 20°"]], []]]

#the-sites-own : "the state narrowed to the site's own: the elements of its model and the laydown of its project (every site's model shares the kinds)"
#details : "Macro view is the original model. Each LOD shows one level; never display a parent envelope together with its descendants."
-- Lookups read one LOD family rather than scanning all 2,600+ elements on every turn.
detail-rows : [s root | if (root = "") [[], if (s detailGroups = none) [s elements keep [el | got [el, "detailOf"] = root], (v : (s detailGroups get root), if (v = none) [[], v])]]]
macro-rows : [s site | if (s macroGroups = none) [s elements keep [el | el get "model" = (site model) and (got [el, "detailOf"] = "")], (v : (s macroGroups get (site model)), if (v = none) [[], v])]]
detail-group : [s site | (detail-rows [s, s detail]) keep [el | el get "model" = (site model)]]
narrowed : [s site |
  all : (if (s package != "") [package-rows [s, site], in-area [s, if (s detail = "") [macro-rows [s, site], detail-group [s, site]]]])
  s .. [elements := (if (s isolated and (s chosen != "")) [all keep [el | el id = (s chosen)], all]), laydown := (s laydown keep [l | l get "project" = (site project)])]
]

#the-view-tags : "Harbour Island has a full demonstration 4D sequence. Other projects show their own published geometry, never the demo."
model-view :
  s site v |
  if (site model = "harbour-island" and (s detail = "") and (s isolated = false) and (s cwa = "") and (s package = ""))
    [tag : "four-d", day : s day, project : site project, model : site model, chosen : s chosen, compact : (s show = "both")]
    [tag : "scene", ground : false] .. v
view-of-site : [s site | view-of-here [narrowed [s, site], site]]
view-of-here :
  here site |
  s : here
  v : [anchor : [site latitude, site longitude, site turn], model : site model, project : site project, date : s day, focus : (if (s isolated) [s chosen, if (s package != "") [s package, if (s detail != "") [s detail, s cwa]]]), cwa : (if (s package != "") [s package, s cwa]), lot : (if (s detail = "" and (s isolated = false) and (s cwa = "") and (s package = "")) [site lot, []]), items : drawn here, areas : (if (s detail = "" and (s isolated = false) and (s cwa = "") and (s package = "")) [areas here, []]), rings : (if (s detail = "" and (s isolated = false) and (s cwa = "") and (s package = "")) [rings here, []]), on : [on : "pick"]]
  model : model-view [s, site, v]
  s show match ["map", [tag : "map"] .. v, "model", [tag : "scene", ground : false] .. v, "4d", model, any, column [[tag : "map"] .. v, model] .. [class : "site-both"]]

component-picker :
  s |
  items : s elements
  pick ["Find a component", [["", "Find a component"]] .. ((items keep [el | el box count >= 4]) each [el | [el id, element-label [s, el]]]), s chosen, [on : "select"]] .. [class : "site-picker site-component-picker"]

picked :
  s |
  el : (s elements keep [x | x id = (s chosen)])
  c : (if (el count = 0) [none, comp-of [s, el 1]])
  if (el count = 0)
    nothing
    if (c = none) [nothing, record-box [s, el 1, c]]
record-box :
  s el c |
  a : act-of [s, c]
  t : trailer-of [s, c]
  panel : box
    row [heading (got [c, "part"]), chip (state-on [s, el, s day] match ["built", "Built", "going-in", "In progress", "later", "Not started", "gone", "Removed", any, "On site"]), button ["Clear selection", [on : "select", is : ""]]] .. [class : "site-inspector-head"]
    column
      column [label "Component", para "{ifc-words (got [c, "ifc"])} · {c id}{if (got [c, "tag"] = "") ["", " · " .. (got [c, "tag"])]}."]
      column [label "Scheduled work", para (if (a = none) ["No scheduled activity.", "{a name} · {a start ddmmmyyyy} to {a finish ddmmmyyyy} · {got [a, "pct"]}% reported complete."])]
      column [label "Cost", para (if (got [c, "detailOf"] != "") ["Included in parent component; no separate cost allocation.", if (got [c, "cost"] = "" or (c cost = 0)) ["No cost assigned.", c cost dollars]])]
    if (got [c, "level"] = "" and (got [c, "zone"] = "")) [nothing, para "Level {got [c, "level"]} · zone {got [c, "zone"]}"]
    if (t = none) [nothing, para "Fleet: {t id}, {t title}, {t status}{if (got [t, "rate"] = "") ["", ", " .. (t rate dollars) .. " a month"]}."]
  panel .. [class := "site-inspector site-selected-facts"]

#ifc-words : "what kind of thing a component is, in words (IFC's class names are for software), as 1.0's model view says it"
ifc-words : [t | t match ["IfcSlab", "a slab", "IfcFooting", "a footing", "IfcStair", "a stair", "IfcRailing", "a railing", "IfcDoor", "a door", "IfcTank", "a tank", "IfcSanitaryTerminal", "toilet fixtures", any, "a building element"]]

show-element : [s id |
  el : element-of [s, id]
  w : (s wbsIndex get id)
  parent : (if (el = none) ["", got [el, "detailOf"]])
  if (w != none and (got [w, "type"] = "IWP"))
    [s .. [package := id, cwa := "", detail := "", chosen := "", isolated := false, show := "model"]]
    if (w != none and (got [w, "type"] = "CWA")) [s .. [cwa := id, package := "", detail := "", chosen := "", isolated := false, show := "model"], if (parent = "") [s .. [chosen := id, detail := "", cwa := "", package := "", isolated := false], s .. [chosen := id, detail := parent, cwa := "", package := "", show := "model", isolated := false]]]
]
update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", (state .. [view := (state view .. [project := event is]), chosen := "", detail := "", cwa := "", package := "", isolated := false])
    "show", if (event get "id" != none) [show-element [state, event id], if (event is = "4d") [state .. [show := event is, detail := "", cwa := "", package := "", isolated := false, chosen := (if (state detail = "" and (state cwa = "") and (state package = "")) [state chosen, ""])], (state show := event is)]]
    "detail", state .. [package := "", detail := event is, show := (if (state show = "map" or (state show = "both")) [state show, if (event is = "" and (state cwa = "")) ["4d", "model"]]), chosen := "", isolated := false]
    "cwa", state .. [package := "", cwa := event is, detail := "", chosen := "", isolated := false, show := (if (state show = "map" or (state show = "both")) [state show, if (event is = "") ["4d", "model"]])]
    "pick", state .. [chosen := (if (event is = (state chosen)) ["", event is]), isolated := false]
    "select", state .. [chosen := event is, isolated := false]
    "tools", (state tools := (state tools = false))
    "isolate", state .. [isolated := (state isolated = false), show := "model"]
    "day", (state day := event text)
    "today", (state day := state today)
    any, state

draw :
  s |
  site : site-of s
  here : (if (site = none) [s, narrowed [s, site]])
  if (site = none)
    column [heading "SITE", para "No model has been published for this project. Switch projects to view a site with published geometry."] .. [class : "site-workbench site-empty"]
    workbench [s, site, here]

selected-package : [s | els : (s elements keep [el | el id = (s chosen)]), c : (if (els count = 0) [none, comp-of [s, els 1]]), a : (if (c = none) [none, act-of [s, c]]), if (a = none) ["", got [a, "wbs"]]]

element-of : [s id | x : (s elementIndex get id), if (x != none) [x, (rows : (s elements keep [el | el id = id]), if (rows count = 0) [none, rows 1])]]
detail-root : [s |
  el : element-of [s, s detail]
  p : (if (el = none) ["", got [el, "detailOf"]])
  if (p = "") [s detail, p]
]
selected-macro : [s |
  el : element-of [s, s chosen]
  parent : (if (el = none) ["", got [el, "detailOf"]])
  macro : (if (el = none) ["", got [el, "macroOf"]])
  if (macro != "") [macro, if (parent = "") [s chosen, parent]]
]
workbench :
  s site here |
  root : detail-root s
  sub : ((in-area [s, detail-rows [s, root]]) keep [el | s detailParents get (el id) = true])
  available : ((in-area [s, macro-rows [s, site]]) keep [el | s detailParents get (el id) = true])
  site-cwas : (s cwas keep [w | w project = (site project)])
  content : column
      row
        column [heading (site title)] .. [class : "site-title"]
        row [
          pick ["SITE view", [["4d", if (site model = "harbour-island") ["4D model", "3D model"]], ["model", "3D geometry"], ["map", "Map"], ["both", "Split view"]], s show, [on : "show"]]
          [tag : "site-xr", project : site project, model : site model, title : site title, detail : s detail, chosen : s chosen, isolate : s isolated]
          button [(if (s tools) ["Hide tools", "Tools"]), [on : "tools"]]
        ] .. [class : "site-primary"]
      row [
        component-picker here
        if (s chosen = "") [nothing, [tag : "site-related", project : site project, model : site model, id : s chosen, date : s day]]
      ] .. [class : "site-find-row"]
      row [
        pick ["Construction work area", [["", "All construction areas"]] .. (site-cwas each [w | [w id, w name]]), s cwa, [on : "cwa"]] .. [class : "site-picker"]
        pick ["Model detail", [["", "LOD 0 · Overview"]] .. (available each [el | [el id, "LOD 1 · " .. (el element)]]), root, [on : "detail"]] .. [class : "site-picker"]
        if (sub count = 0) [nothing, pick ["Subassembly / floor band", [[root, "LOD 1 · Assembly"]] .. (sub each [el | [el id, "LOD 2 · " .. (el element)]]), s detail, [on : "detail"]] .. [class : "site-picker"]]
      ] .. [class : "site-area-lod"]
      if (s tools)
        column [
          row [
            if (s chosen = "") [nothing, button [(if (s isolated) ["Return to group", "Isolate"]), [on : "isolate"]]]
          ] .. [class : "site-detail-controls"]
          row [
            link ["site-inspect.html?project={site project}&model={site model}&object={s chosen}", [label "Inspect & measure"]] .. [class : "v-button"]
            link ["site-path.html?project={site project}&date={s day}&object={selected-macro s}&from=site", [label "Schedule"]] .. [class : "v-button"]
            link ["site-pulse.html?project={site project}", [label "Photos & reports"]] .. [class : "v-button"]
            link ["site-pack.html?project={site project}&model={site model}", [label "Work packages"]] .. [class : "v-button"]
          ] .. [class : "site-tool-links"]
        ] .. [class : "site-tools-drawer"]
        nothing
      if (s package = "") [nothing, row [para "Work package · {got [s wbsIndex get (s package), "name"]}", button ["Clear package", [on : "cwa", is : ""]]] .. [class : "site-cwa-caption"]]
      view-of-here [here, site]
      if (s package = "") [nothing, para "{here elements count} linked package elements." .. [class : "site-view-caption"]]
      if (s cwa = "") [nothing, row [
        para (if (here elements count = 0) ["No geometry linked to this CWA at this LOD.", "{here elements count} linked elements · model extents, not surveyed CWA boundaries."])
        link ["pack.html?project={site project}&create=1&cwa={s cwa}&element={s chosen}", [label "Create work package"]] .. [class : "v-button"]
      ] .. [class : "site-cwa-caption"]]

      if (s detail = "" and (s isolated = false)) [nothing, para "Focused illustrative geometry, not a dated 4D view. Costs remain on parent components." .. [class : "site-view-caption"]]
      if (s show = "4d" and (site model = "harbour-island") and (s cwa = ""))
        para "Harbour Island demonstration model · Drag to orbit, pinch or scroll to zoom." .. [class : "site-view-caption"]
        row
          row
            label (if (s show = "both" and (site model = "harbour-island")) ["Map follows model week · {s day ddmmmyyyy}", "Map date"])
            if (s show = "both" and (site model = "harbour-island")) [nothing, row [[tag : "text-box", kind : "date", text : s day, hint : "Map date", on : [on : "day"]], button ["Today", [on : "today"]]]]
          label "Solid: built · Amber outline: in progress · Faint: planned"
      picked here
  content .. [class : "site-workbench"]

tests :
  (wi : [["wa", [id : "wa", type : "CWA"]], ["wp", [id : "wp", type : "CWP", parent : "wa"]], ["ip", [id : "ip", type : "IWP", parent : "wp"]]] from-pairs, [wbs-area [wi, "ip", 20], wbs-area [wi, "missing", 20]]) = ["wa", ""]
  (s : start .. [elements := published, package := "wp", wbsIndex := ([["wp", [id : "wp", modelElementIds : ["hi-tower-t2"]]]] from-pairs)], package-rows [s, anchored 1] each [el | el id]) = ["hi-tower-t2"]
  (s : start .. [elements := published, comps := (examples each [c | c .. [wbs : (if (c id = "component-hi-tower-t1") ["wp", "elsewhere"])]]), package := "wp", wbsIndex := ([["wp", [id : "wp"]]] from-pairs)], package-rows [s, anchored 1] each [el | el id]) = ["hi-tower-t1"]
  published count = 4
  published 3 shapes 2 to = [46.8, -30, 302.87]
  (s : start .. [comps := examples, acts := act-examples, elements := published], [state-on [s, published 1, "2026-02-01"], state-on [s, published 1, "2026-09-01"], state-on [s, published 1, "2027-04-19"], state-on [s, published 2, "2027-04-21"], state-on [s, published 4, "2027-04-19"]]) = ["later", "going-in", "built", "going-in", "there"]
  (s : start .. [comps := examples, acts := act-examples, elements := published], [crane-on (s .. [day := "2027-04-21"]), crane-on (s .. [day := "2027-11-10"])]) = [true, false]
  (s : start .. [comps := examples, acts := act-examples, elements := published, fleet := fleet-examples], drawn s 3 label) = "Tower crane TC-4 · fleet-hi-02"
  areas (start .. [laydown := laid, day := "2027-06-15"]) each [a | a id] = ["laydown-hi-01", "laydown-hi-02"]
  (update [start, [on : "pick", is : "hi-tower-t2"]]) chosen = "hi-tower-t2"
  (update [start .. [chosen := "hi-tower-t2"], [on : "pick", is : "hi-tower-t2"]]) chosen = ""
  (s : start .. [sites := anchored, elements := published, comps := examples, acts := act-examples, fleet := fleet-examples, chosen := "hi-tower-t2"], (draw s) tag) = "column"
  (s : start .. [sites := anchored, elements := published, comps := examples, acts := act-examples, show := "map"], view-of-site [s, anchored 1] tag) = "map"
  (s : start .. [sites := anchored, elements := published, comps := examples, acts := act-examples, show := "both"], v : view-of-site [s, anchored 1], [v tag, v 1 tag, v 2 tag, view-of-site [s .. [show := "4d"], anchored 1] tag]) = ["column", "map", "four-d", "four-d"]
  (s : start .. [sites := anchored .. [[id : "yard", model : "yard", project : "a-portfolio"]]], [site-of s, site-of (s .. [view := [project : "harbour-island", projects : [[id : "harbour-island"]], portfolios : []]]), site-of (s .. [view := [project : "elsewhere", projects : [[id : "elsewhere", portfolio : "a-portfolio"]], portfolios : []]]), site-of (s .. [view := [project : "nowhere", projects : [], portfolios : []]])] each [x | if (x = none) ["none", x id]]) = ["harbour-island", "harbour-island", "yard", "none"]
  (s : start .. [elements := published .. [[id : "yard-shed", model : "yard", element : "Shed<1>", colour : "#d8c8a0", box : [0, 1, 0, 1, 0, 1], shapes : []]], laydown := laid .. [[id : "laydown-yard", project : "a-portfolio", title : "Fill", box : [0, 1, 0, 1], from : "2027-04-01", until : "2027-07-01"]], day := "2027-06-15", comps := examples, acts := act-examples, show := "model"], v : view-of-site [s, anchored 1], w : view-of-site [s, [model : "yard", project : "a-portfolio", latitude : 43.608, longitude : -79.356, turn : 0, lot : []]], [v items count, v areas count, v rings count, w items count, w areas count, w rings count]) = [4, 2, 2, 1, 1, 0]
  linked-from [other-examples, "component-hi-tower-t2"] count = 1
  ifc-words "IfcStair" = "a stair"
