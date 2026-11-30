// BIM: every component as a building element. Its class (IFC) and its classification (UniFormat II) are read from
// what the part says it is (its kind), or failing that from its name; its storey from where its bottom sits; its level
// of development from what the model says about it. Out of it come the BIM screen, the model's BIM checks, an IFC4
// file with the real triangles and a site on the Earth, and a COBie-style component sheet.
import { gridOf } from "./gis.js";

// words a kind or name may hold, in order of precedence: the IFC4 class, the UniFormat II code and its title. The
// order matters: a heat pump is not a pump, a solar panel is not a wall panel, a gate valve is not a gate and a
// trailer's door is a door, so those come first; short words are held to word boundaries, so a footbridge isn't a
// footing, a product isn't a duct, a skylight isn't a light and PVC isn't a solar module.
const CLASSES = [
  [/\bdoors?\b|\bhatch/, "IfcDoor", "B2030", "Exterior doors"],
  [/site office|trailer|modular office/, "IfcBuildingElementProxy", "F1010", "Special structures"],
  [/\btoilet|urinal|wash basin/, "IfcSanitaryTerminal", "D2010", "Plumbing fixtures"],
  [/\bvalve/, "IfcValve", "D2020", "Domestic water distribution"],
  [/fence|hoarding/, "IfcRailing", "G2040", "Site development"],
  [/\bgate\b/, "IfcDoor", "G2040", "Site development"],
  [/crane|hoist/, "IfcBuildingElementProxy", "Z1020", "Temporary facilities"],
  [/power line|overhead line/, "IfcBuildingElementProxy", "G4010", "Electrical distribution"],
  [/sprinkler/, "IfcFireSuppressionTerminal", "D4010", "Sprinklers"],
  [/extinguisher/, "IfcBuildingElementProxy", "D4030", "Fire protection specialties"],
  [/propane|fuel|\blpg\b|\bgas tank|diesel tank/, "IfcTank", "D3010", "Energy supply"],
  [/heat pump|chiller|boiler|\bahu\b|air handl|\bfan\b|hvac|furnace/, "IfcUnitaryEquipment", "D3050", "Terminal and package units"],
  [/solar|panel array|\bpv\b|photovoltaic/, "IfcSolarDevice", "D5090", "Other electrical systems"],
  [/\bramp\b/, "IfcRamp", "B1010", "Floor construction"],
  [/skylight/, "IfcWindow", "B3020", "Roof openings"],
  [/\bfoot(ing)?s?\b|\bpiles?\b|foundation|\bpad\b/, "IfcFooting", "A1010", "Standard foundations"],
  [/abutment|pier\b/, "IfcFooting", "A1010", "Standard foundations"],
  [/inverter|switchgear|panelboard|transformer|combiner/, "IfcElectricDistributionBoard", "D5010", "Electrical service and distribution"],
  [/slab|floor|deck/, "IfcSlab", "B1010", "Floor construction"],
  [/column|\bposts?\b|pillar|stanchion/, "IfcColumn", "B1010", "Floor construction"],
  [/beam|girder|joist|rafter|purlin|lintel|truss/, "IfcBeam", "B1020", "Roof construction"],
  [/brace|strut|member|frame/, "IfcMember", "B1010", "Floor construction"],
  [/roof/, "IfcRoof", "B3010", "Roof coverings"],
  [/window|glazing/, "IfcWindow", "B2020", "Exterior windows"],
  [/wall|panel|cladding|partition|parapet/, "IfcWall", "B2010", "Exterior walls"],
  [/stair|ladder/, "IfcStair", "C2010", "Stair construction"],
  [/\brail|guard|handrail/, "IfcRailing", "C2020", "Stair finishes"],
  [/plate|shim|gusset/, "IfcPlate", "B1010", "Floor construction"],
  [/pump/, "IfcPump", "D2020", "Domestic water distribution"],
  [/tank|vessel|drum/, "IfcTank", "D2020", "Domestic water distribution"],
  [/pipe|nozzle|elbow|tee\b|flange/, "IfcPipeSegment", "D2020", "Domestic water distribution"],
  [/\bduct/, "IfcDuctSegment", "D3040", "Distribution systems"],
  [/cable|\btray|conduit/, "IfcCableCarrierSegment", "D5010", "Electrical service and distribution"],
  [/\blight|lamp|luminaire/, "IfcLightFixture", "D5020", "Lighting and branch wiring"],
  [/turbine|rotor|generator|motor|reactor|gear|housing/, "IfcBuildingElementProxy", "E1090", "Other equipment"],
  [/tread|finish|covering|insulation/, "IfcCovering", "C3010", "Wall finishes"],
];
export const IFC_CLASSES = [...new Set(CLASSES.map(c => c[1]))];
// a part's class: from its kind if that says, else from its name; else a proxy (honestly: nothing said what it is)
// The kind says what it is; the name can say more about what it is for: a part of kind "tank" named Propane Tank is a
// tank (IfcTank) for fuel (D3010), not for water, so where the name gives the same class more closely, its code is used.
export function classify(part) {
  const at = text => { const t = String(text || "").toLowerCase(); return t ? CLASSES.findIndex(c => c[0].test(t)) : -1; };
  const k = at(part.kind), n = at(part.name);
  if (k >= 0) { const hit = CLASSES[k], closer = n >= 0 && n < k && CLASSES[n][1] === hit[1] ? CLASSES[n] : hit; return { ifc: hit[1], uniformat: closer[2], title: closer[3], from: "kind" }; }
  if (n >= 0) { const hit = CLASSES[n]; return { ifc: hit[1], uniformat: hit[2], title: hit[3], from: "name" }; }
  return { ifc: "IfcBuildingElementProxy", uniformat: "", title: "not classified", from: "nothing" };
}
// a component's storey: the highest one at or below its bottom (with 50 mm to spare), or the lowest when below them all
export function storeyOf(storeys, bottom) {
  if (!storeys || !storeys.length) return null;
  let s = storeys[0]; for (const t of storeys) if (t.elevation <= bottom + 50) s = t; return s;
}
// the level of development the model reaches for a part (an honest reading, not a claim): 100 a shape only; 200 it
// says what it is (a kind, or a name that classifies it); 300 and it is priced or has a spec, so its size and type are
// committed; 350 and it is installed by a package or has connectors, so how it fits with the rest is drawn; 400 it is
// a library product with a revision
export function lodOf(part, scheduled, classified) {
  if (part.source && /^library:/.test(part.source)) return 400;
  const says = !!part.kind || classified, committed = !!part.price || !!part.spec, fits = scheduled || (part.connectors && part.connectors.length) || !!part.tag;
  if (says && committed && fits) return 350;
  if (says && committed) return 300;
  if (says) return 200;
  return 100;
}

// every placed component as an element: { name, part, ifc, uniformat, storey, lod, tag, kind, package, box, ... }
export function elementsOf(model, boxOf, packages = []) {
  if (!model || !model.assembly) return [];
  const byComp = new Map(); for (const p of packages) for (const c of p.installs || []) if (!byComp.has(c)) byComp.set(c, p);
  const out = [];
  for (const c of model.assembly.comps) {
    const part = model.parts[model.partOf.get(c.part)] || {}, b = boxOf(c.name); if (!b) continue;
    const k = classify(part), pk = byComp.get(c.name), st = storeyOf(model.storeys, b.min[1]);
    out.push({ name: c.code || c.name, comp: c.name, part: part.name || "", partLine: part.line, kind: part.kind || "", tag: part.tag || "", ...k, storey: st ? st.title : "", lod: lodOf(part, !!pk, k.from !== "nothing"), package: pk ? pk.name : "", area: pk ? pk.area || "" : "", priced: !!part.price, source: part.source || "", box: b, part_: part });
  }
  return out;
}
// what counts as equipment: found on site by its tag, so it should have one (the BIM checks and the Closeout gate)
export const EQUIPMENT = /IfcValve|IfcPump|IfcTank|IfcUnitaryEquipment|IfcSolarDevice|IfcElectricDistributionBoard/;
// what a BIM coordinator would ask of the model before handing it over
export function bimChecks(els, model) {
  const out = [], push = (level, text, names) => names.length && out.push({ level, text, names });
  push("warn", "not classified: nothing in the kind or the name says what they are, so they go out as proxies", els.filter(e => e.from === "nothing").map(e => e.name));
  push("note", "classified by their name only: a kind would make it certain", [...new Set(els.filter(e => e.from === "name").map(e => e.part))]);
  push("warn", "equipment with no tag: a valve, pump or tank is found on site by its tag", [...new Set(els.filter(e => EQUIPMENT.test(e.ifc) && !e.tag).map(e => e.part))]);
  // a COBie component and an IFC element are found by name: two of one name can't be told apart in either
  const seen = new Map(); for (const e of els) seen.set(e.name, (seen.get(e.name) || 0) + 1);
  push("warn", "two elements of one name: the COBie sheet numbers them, but name them apart in the model", [...seen].filter(([, k]) => k > 1).map(([n, k]) => `${n} (${k})`));
  const titles = new Map(); for (const st of model.storeys || []) titles.set(st.title, (titles.get(st.title) || 0) + 1);
  push("warn", "two storeys of one name: their elements would go out on one of them", [...titles].filter(([, k]) => k > 1).map(([t]) => t));
  const tags = new Map(); for (const e of els) if (e.tag) tags.set(e.tag, (tags.get(e.tag) || new Set()).add(e.part));
  push("warn", "one tag on two different parts", [...tags].filter(([, s]) => s.size > 1).map(([t, s]) => `${t} (${[...s].join(", ")})`));
  if (model.storeys && model.storeys.length) push("note", "below the lowest storey", els.filter(e => e.box.min[1] < model.storeys[0].elevation - 50).map(e => e.name));
  else out.push({ level: "note", text: "no storeys: everything goes out on one storey. Add one with storey [\"Ground\", 0]", names: [] });
  push("note", "not installed by any package, so not in the schedule", els.filter(e => !e.package).map(e => e.name));
  push("note", "not priced", [...new Set(els.filter(e => !e.priced).map(e => e.part))]);
  return out;
}

// ---- IFC4 (ISO 16739), as STEP text. Each element is placed where the model puts it and carries its own triangles
// (IfcTriangulatedFaceSet), its class, its storey, its tag, its UniFormat classification and a property set of what
// Xtrůd knows (named Xtrud_Element: the Pset_ prefix is buildingSMART's own, for its standard sets). With an anchor, the site gets its latitude and longitude, and a map conversion to UTM places the model
// on the survey grid. Model Y up becomes IFC Z up; model -Z (plan north) becomes IFC +Y.
const ALPHA = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$";
export function guid(seed) {   // 22 characters, from a 128-bit hash of the seed: the same element keeps its GlobalId
  let h = [0x811c9dc5, 0x01000193, 0x9e3779b9, 0x85ebca6b];
  for (let i = 0; i < seed.length; i++) { const c = seed.charCodeAt(i); h = h.map((x, k) => Math.imul(x ^ (c + k * 31), 16777619 + k * 2) >>> 0); }
  for (let r = 0; r < 4; r++) h = h.map((x, k) => Math.imul(x ^ (h[(k + 1) % 4] >>> 13), 0x5bd1e995) >>> 0);
  let bits = h.map(x => x.toString(2).padStart(32, "0")).join("");
  bits = "00" + bits.slice(2);   // 128 bits as 2 + 21 × 6: the first character is 0 to 3
  let out = ALPHA[parseInt(bits.slice(0, 2), 2)];
  for (let i = 2; i < 128; i += 6) out += ALPHA[parseInt(bits.slice(i, i + 6), 2)];
  return out;
}
// a STEP string: quotes doubled, backslashes doubled, anything not plain ASCII as \X2\ (or \X4\ beyond the basic
// plane: an emoji in a name is one character, not two halves of one)
const S = s => "'" + String(s).replace(/\\/g, "\\\\").replace(/'/g, "''").replace(/[^\x20-\x7e]/gu, c => { const cp = c.codePointAt(0); return cp > 0xffff ? `\\X4\\${cp.toString(16).toUpperCase().padStart(8, "0")}\\X0\\` : `\\X2\\${cp.toString(16).toUpperCase().padStart(4, "0")}\\X0\\`; }) + "'";
const R = v => { if (!isFinite(v)) return "0."; const s = (Math.round(v * 1e4) / 1e4).toString(); return /[.eE]/.test(s) ? s.replace(/e/, "E") : s + "."; };
// an angle as IFC's degrees, minutes, seconds and millionths, all of one sign; counted in millionths of a second first,
// so the rounding carries (never 1,000,000 millionths or 60 seconds)
const compound = deg => { const t = Math.round(Math.abs(deg) * 3600e6), d = Math.floor(t / 3600e6), m = Math.floor(t % 3600e6 / 60e6), s = Math.floor(t % 60e6 / 1e6), u = t % 1e6, k = deg < 0 ? -1 : 1; return `(${k * d},${k * m},${k * s},${k * u})`.replace(/-0\b/g, "0"); };
const DOOR_LIKE = new Set(["IfcDoor", "IfcWindow"]);
// items: [{ el (from elementsOf), mesh: {pos, tri} in model millimetres, already placed }]
export function toIFC(items, { project = "Xtrůd model", site = "Site", building = "Building", storeys = [], anchor = null, author = "Xtrůd", time = new Date() } = {}) {
  const L = []; let n = 0; const e = s => (L.push(`#${++n}=${s};`), `#${n}`);
  const origin = e("IFCCARTESIANPOINT((0.,0.,0.))"), z = e("IFCDIRECTION((0.,0.,1.))"), x = e("IFCDIRECTION((1.,0.,0.))"), world = e(`IFCAXIS2PLACEMENT3D(${origin},${z},${x})`);
  const ctx = e(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-05,${world},${anchor ? e(`IFCDIRECTION((${R(-Math.sin((anchor.turn || 0) * Math.PI / 180))},${R(Math.cos((anchor.turn || 0) * Math.PI / 180))}))`) : "$"})`);
  const body = e(`IFCGEOMETRICREPRESENTATIONSUBCONTEXT('Body','Model',*,*,*,*,${ctx},$,.MODEL_VIEW.,$)`);
  const units = e(`IFCUNITASSIGNMENT((${[e("IFCSIUNIT(*,.LENGTHUNIT.,.MILLI.,.METRE.)"), e("IFCSIUNIT(*,.AREAUNIT.,$,.SQUARE_METRE.)"), e("IFCSIUNIT(*,.VOLUMEUNIT.,$,.CUBIC_METRE.)"), e("IFCSIUNIT(*,.PLANEANGLEUNIT.,$,.RADIAN.)")].join(",")}))`);
  const proj = e(`IFCPROJECT(${S(guid("project:" + project))},$,${S(project)},$,$,$,$,(${ctx}),${units})`);
  if (anchor) {   // the model on the survey grid: UTM easting and northing of its origin, and which way its +X runs on
    // the grid (the turn, and the grid's convergence from true north there). Eastings and northings are in the project's
    // millimetres, as the CRS gives no unit of its own.
    const u = gridOf(anchor);
    const crs = e(`IFCPROJECTEDCRS(${S("EPSG:" + u.epsg)},${S(`WGS 84 / UTM zone ${u.zone}${u.north ? "N" : "S"}`)},'WGS84',$,'UTM',${S(String(u.zone) + (u.north ? "N" : "S"))},$)`);
    e(`IFCMAPCONVERSION(${ctx},${crs},${R(u.easting * 1000)},${R(u.northing * 1000)},0.,${R(u.xAxis[0])},${R(u.xAxis[1])},1.)`);
  }
  const place = (rel, at = [0, 0, 0]) => e(`IFCLOCALPLACEMENT(${rel || "$"},${e(`IFCAXIS2PLACEMENT3D(${e(`IFCCARTESIANPOINT((${at.map(R).join(",")}))`)},${z},${x})`)})`);
  const sitePl = place(null), bldPl = place(sitePl);
  const siteE = e(`IFCSITE(${S(guid("site:" + project))},$,${S(site)},$,$,${sitePl},$,$,.ELEMENT.,${anchor ? compound(anchor.latitude) : "$"},${anchor ? compound(anchor.longitude) : "$"},${anchor ? "0." : "$"},$,$)`);
  const bld = e(`IFCBUILDING(${S(guid("building:" + project))},$,${S(building)},$,$,${bldPl},$,$,.ELEMENT.,$,$,$)`);
  e(`IFCRELAGGREGATES(${S(guid("agg1:" + project))},$,$,$,${proj},(${siteE}))`); e(`IFCRELAGGREGATES(${S(guid("agg2:" + project))},$,$,$,${siteE},(${bld}))`);
  const levels = storeys.length ? storeys : [{ title: "Ground", elevation: 0 }], st = new Map();
  for (const s of levels) { const pl = place(bldPl, [0, 0, s.elevation]); st.set(s.title, { ref: e(`IFCBUILDINGSTOREY(${S(guid("storey:" + project + s.title))},$,${S(s.title)},$,$,${pl},$,$,.ELEMENT.,${R(s.elevation)})`), pl, elevation: s.elevation, items: [] }); }
  e(`IFCRELAGGREGATES(${S(guid("agg3:" + project))},$,$,$,${bld},(${[...st.values()].map(s => s.ref).join(",")}))`);
  // UniFormat II is ASTM E1557; IFC4's EditionDate is a date (YYYY-MM-DD) or nothing, so nothing rather than a year
  const classSys = e(`IFCCLASSIFICATION('ASTM','E1557',$,${S("UniFormat II")},$,$,$)`), byCode = new Map(), psets = [];
  for (const { el, mesh } of items) {
    const s = st.get(el.storey) || st.values().next().value, pts = [];
    for (let i = 0; i < mesh.pos.length; i += 3) pts.push(`(${R(mesh.pos[i])},${R(-mesh.pos[i + 2])},${R(mesh.pos[i + 1] - s.elevation)})`);
    const idx = []; for (let t = 0; t < mesh.tri.length; t += 3) idx.push(`(${mesh.tri[t] + 1},${mesh.tri[t + 1] + 1},${mesh.tri[t + 2] + 1})`);
    if (!idx.length) continue;
    // IFC4's point list has its coordinates only: a second attribute, a list of tags, came with IFC4.3
    const faces = e(`IFCTRIANGULATEDFACESET(${e(`IFCCARTESIANPOINTLIST3D((${pts.join(",")}))`)},$,.T.,(${idx.join(",")}),$)`);
    const shape = e(`IFCPRODUCTDEFINITIONSHAPE($,$,(${e(`IFCSHAPEREPRESENTATION(${body},'Body','Tessellation',(${faces}))`)}))`);
    const common = `${S(guid("el:" + el.comp))},$,${S(el.name)},${S(el.part)},${S(el.kind || el.part)},${place(s.pl)},${shape},${el.tag ? S(el.tag) : "$"}`;
    const ref = e(DOOR_LIKE.has(el.ifc) ? `${el.ifc.toUpperCase()}(${common},$,$,$,$,$)` : `${el.ifc.toUpperCase()}(${common},$)`);
    s.items.push(ref);
    if (el.uniformat) { if (!byCode.has(el.uniformat)) byCode.set(el.uniformat, { title: el.title, refs: [] }); byCode.get(el.uniformat).refs.push(ref); }
    psets.push([ref, el]);
  }
  for (const [title, s] of st) if (s.items.length) e(`IFCRELCONTAINEDINSPATIALSTRUCTURE(${S(guid("contains:" + project + title))},$,$,$,(${s.items.join(",")}),${s.ref})`);
  for (const [code, c] of byCode) e(`IFCRELASSOCIATESCLASSIFICATION(${S(guid("cls:" + project + code))},$,$,$,(${c.refs.join(",")}),${e(`IFCCLASSIFICATIONREFERENCE($,${S(code)},${S(c.title)},${classSys},$,$)`)})`);
  for (const [ref, el] of psets) {
    const props = [["Kind", el.kind], ["Part", el.part], ["Package", el.package], ["Area", el.area], ["LevelOfDevelopment", el.lod], ["Source", el.source], ["ClassifiedFrom", el.from]].filter(([, v]) => v)
      .map(([k, v]) => e(`IFCPROPERTYSINGLEVALUE(${S(k)},$,${typeof v === "number" ? `IFCINTEGER(${Math.round(v)})` : `IFCLABEL(${S(v)})`},$)`));
    e(`IFCRELDEFINESBYPROPERTIES(${S(guid("pr:" + el.comp))},$,$,$,(${ref}),${e(`IFCPROPERTYSET(${S(guid("ps:" + el.comp))},$,'Xtrud_Element',$,(${props.join(",")}))`)})`);
  }
  const stamp = time.toISOString().slice(0, 19);
  return `ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('ViewDefinition [ReferenceView_V1.2]'),'2;1');\nFILE_NAME(${S(project + ".ifc")},${S(stamp)},(${S(author)}),(''),'Xtrud','Xtrud','');\nFILE_SCHEMA(('IFC4'));\nENDSEC;\nDATA;\n${L.join("\n")}\nENDSEC;\nEND-ISO-10303-21;\n`;
}
// ---- COBie, light: the Component sheet (one row per element), the Type sheet (one per part) and the Floor sheet (one
// per storey), as CSV with COBie 2.4's columns in its order, so a reader that goes by position finds each where it
// looks. What Xtrůd doesn't know (a serial number, a warranty) is n/a, as COBie asks, never left blank.
const COMPONENT = ["Name", "CreatedBy", "CreatedOn", "TypeName", "Space", "Description", "ExtSystem", "ExtObject", "ExtIdentifier", "SerialNumber", "InstallationDate", "WarrantyStartDate", "TagNumber", "BarCode", "AssetIdentifier"];
const TYPE = ["Name", "CreatedBy", "CreatedOn", "Category", "Description", "AssetType", "Manufacturer", "ModelNumber", "WarrantyGuarantorParts", "WarrantyDurationParts", "WarrantyGuarantorLabor", "WarrantyDurationLabor", "WarrantyDurationUnit", "ExtSystem", "ExtObject", "ExtIdentifier", "ReplacementCost", "ExpectedLife", "DurationUnit", "WarrantyDescription", "NominalLength", "NominalWidth", "NominalHeight", "ModelReference", "Shape", "Size", "Color", "Finish", "Grade", "Material", "Constituents", "Features", "AccessibilityPerformance", "CodePerformance", "SustainabilityPerformance"];
const FLOOR = ["Name", "CreatedBy", "CreatedOn", "Category", "ExtSystem", "ExtObject", "ExtIdentifier", "Description", "Elevation", "Height"];
export const COBIE_COLUMNS = { component: COMPONENT, type: TYPE, floor: FLOOR };
export function cobieCSV(els, created = new Date().toISOString().slice(0, 19), storeys = []) {
  const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? "");
  const sheet = (head, rows) => [head, ...rows.map(r => head.map(h => r[h] ?? "n/a"))].map(r => r.map(q).join(",")).join("\n") + "\n";
  // names are keys in COBie: a second element of one name is numbered rather than lost
  const used = new Map(), unique = n => { const k = (used.get(n) || 0) + 1; used.set(n, k); return k > 1 ? `${n} (${k})` : n; };
  const comp = els.map(e => ({ Name: unique(e.name), CreatedBy: "Xtrud", CreatedOn: created, TypeName: e.part, Space: e.storey || "n/a", Description: `${e.part}${e.kind ? " (" + e.kind + ")" : ""}`, ExtSystem: "Xtrud", ExtObject: e.ifc, ExtIdentifier: e.comp, TagNumber: e.tag || "n/a", AssetIdentifier: e.tag || e.name }));
  const types = new Map(); for (const e of els) if (!types.has(e.part)) types.set(e.part, e);
  const type = [...types.values()].map(e => ({ Name: e.part, CreatedBy: "Xtrud", CreatedOn: created, Category: e.uniformat ? `${e.uniformat}: ${e.title}` : "n/a", Description: e.kind || e.part, AssetType: /Ifc(Valve|Pump|Tank|UnitaryEquipment|SolarDevice|LightFixture)/.test(e.ifc) ? "Moveable" : "Fixed",
    ExtSystem: "Xtrud", ExtObject: e.ifc.replace(/$/, "Type"), ExtIdentifier: e.part, NominalLength: Math.round(e.box.max[0] - e.box.min[0]), NominalWidth: Math.round(e.box.max[2] - e.box.min[2]), NominalHeight: Math.round(e.box.max[1] - e.box.min[1]) }));
  const floors = (storeys.length ? storeys : [{ title: "Ground", elevation: 0 }]).map((st, i, all) => ({ Name: st.title, CreatedBy: "Xtrud", CreatedOn: created, Category: "Floor", ExtSystem: "Xtrud", ExtObject: "IfcBuildingStorey", ExtIdentifier: st.name || st.title, Description: st.title, Elevation: Math.round(st.elevation), Height: all[i + 1] ? Math.round(all[i + 1].elevation - st.elevation) : "n/a" }));
  return { component: sheet(COMPONENT, comp), type: sheet(TYPE, type), floor: sheet(FLOOR, floors) };
}
// BCF-style issues (a light JSON reading of BIM Collaboration Format): each clash and each failing check as a topic
// with where it is, so a coordinator's tool can list them
export function issuesJSON(clashes, checks, project) {
  const topics = [];
  for (const c of clashes) topics.push({ guid: guid("clash:" + c.a + c.b), type: "Clash", status: c.status || "Active", title: `${c.a} clashes with ${c.b}`, description: c.depth ? `${Math.round(c.depth)} mm deep` : "", components: [c.a, c.b], at: c.at || null });
  for (const k of checks) if (k.level === "warn") topics.push({ guid: guid("check:" + k.text), type: "Issue", status: "Open", title: k.text, components: k.names });
  return JSON.stringify({ project, format: "BCF-like topics, Xtrůd", topics }, null, 1);
}
