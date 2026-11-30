// QuickStart: a new project from a few answers. What it is, how big, where, when it starts and what to include become
// one Sprout file, written the way a person would write it (numbers named at the top, the parts, the assembly, the
// work, the money), so everything after is ordinary editing. Nothing here is hidden state: rerunning the wizard
// writes a new file; changing a number in the file changes the model.

export const TEMPLATES = [
  { id: "shed", title: "Steel-frame building", note: "A warehouse, workshop or barn: columns, rafters, walls and roof on a slab", icon: "building" },
  { id: "frame", title: "Multi-storey frame", note: "A concrete frame of floors on a column grid, one storey after another", icon: "layers" },
  { id: "plant", title: "Process area", note: "A pipe rack, tanks and pumps, each tagged, with the pipes on the rack", icon: "pipe" },
  { id: "solar", title: "Solar farm", note: "Rows of panel tables on driven piles, tagged inverters, a lot and the sun: a GIS project", icon: "sun" },
  { id: "bridge", title: "Bridge", note: "Two abutments, steel girders, a deck and barriers: a short-span highway bridge", icon: "bridge" },
  { id: "part", title: "Machined part", note: "A plate with a pocket, holes and rounded edges: a part, not a project", icon: "part" },
  { id: "blank", title: "Blank", note: "Just the settings: where, when and the currency, and nothing drawn", icon: "file" },
];
// places to start from (the user can type their own latitude and longitude)
export const PLACES = [
  ["Toronto, ON", 43.6532, -79.3832], ["Ottawa, ON", 45.4215, -75.6972], ["Waterloo, ON", 43.4643, -80.5204], ["Montréal, QC", 45.5019, -73.5674],
  ["Québec City, QC", 46.8139, -71.208], ["Halifax, NS", 44.6488, -63.5752], ["Winnipeg, MB", 49.8951, -97.1384], ["Regina, SK", 50.4452, -104.6189],
  ["Calgary, AB", 51.0447, -114.0719], ["Edmonton, AB", 53.5461, -113.4938], ["Vancouver, BC", 49.2827, -123.1207], ["Whitehorse, YT", 60.7212, -135.0568],
  ["Yellowknife, NT", 62.454, -114.3718], ["Iqaluit, NU", 63.7467, -68.517], ["St. John's, NL", 47.5615, -52.7126],
];
export const DEFAULTS = {
  template: "shed", name: "", place: "Toronto, ON", latitude: 43.6532, longitude: -79.3832, turn: 0, anchor: true,
  start: null, currency: "$", holidays: true, schedule: true, estimate: true, risks: true, lot: true, storeys: true, owners: true,
  shed: { bays: 5, bay: 8000, span: 24000, eave: 8000 },
  frame: { floors: 4, storey: 3600, nx: 4, ny: 3, bayX: 8000, bayY: 7000 },
  plant: { bays: 6, bay: 6000, tanks: 3, pumps: 3, diameter: 4000, height: 6000 },
  part: { length: 120, width: 80, thick: 12, hole: 8.5 },
  solar: { rows: 4, tables: 6, length: 20000, pitch: 9000, inverters: 2 },
  bridge: { span: 30000, width: 12000, girders: 5, depth: 1600 },
};

// ---- the days a Canadian site does not work: the statutory holidays most provinces keep, for a year
function easter(y) {   // the Gregorian computus (Anonymous algorithm)
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(y, mo - 1, da));
}
const iso = d => d.toISOString().slice(0, 10), addDays = (d, n) => new Date(d.getTime() + n * 864e5);
const nth = (y, m, wd, n) => { const d = new Date(Date.UTC(y, m, 1)); return addDays(d, ((wd - d.getUTCDay() + 7) % 7) + 7 * (n - 1)); };
// a weekend holiday is kept on the Monday after (Boxing Day on the Tuesday when Christmas took the Monday)
const observed = (d, taken = new Set()) => { let o = d; const w = d.getUTCDay(); if (w === 6) o = addDays(d, 2); else if (w === 0) o = addDays(d, 1); while (taken.has(iso(o))) o = addDays(o, 1); taken.add(iso(o)); return o; };
export function canadianHolidays(y) {
  const taken = new Set(), victoria = (() => { const d = new Date(Date.UTC(y, 4, 24)); return addDays(d, -((d.getUTCDay() + 6) % 7)); })();
  return [["New Year's Day", observed(new Date(Date.UTC(y, 0, 1)), taken)], ["Good Friday", addDays(easter(y), -2)], ["Victoria Day", victoria],
    ["Canada Day", observed(new Date(Date.UTC(y, 6, 1)), taken)], ["Civic Holiday", nth(y, 7, 1, 1)], ["Labour Day", nth(y, 8, 1, 1)],
    ["Thanksgiving", nth(y, 9, 1, 2)], ["Christmas Day", observed(new Date(Date.UTC(y, 11, 25)), taken)], ["Boxing Day", observed(new Date(Date.UTC(y, 11, 26)), taken)]]
    .map(([n, d]) => [n, iso(d)]);
}
// the next Monday on or after a date: a sensible first day of work
export function nextMonday(from = new Date()) { const d = new Date(Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())); return iso(addDays(d, (8 - d.getUTCDay()) % 7)); }
const slug = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/^(\d)/, "p-$1") || "project";
const q = s => JSON.stringify(String(s));
const plusDays = (isoDay, n) => iso(addDays(new Date(isoDay + "T00:00Z"), n));

// the answers made buildable: counts are whole and at least one (a bridge has two girders or more), sizes are more than
// nothing, and a part's bolt holes fit in it. A form left at 0, or typed 2.6, still writes a file that builds and
// schedules (a shed of 0 bays wrote an activity of 0 days, which stopped the model)
const COUNTS = { shed: ["bays"], frame: ["floors", "nx", "ny"], plant: ["bays", "tanks", "pumps"], solar: ["rows", "tables", "inverters"], bridge: ["girders"] };
function sane(o) {
  for (const t of ["shed", "frame", "plant", "part", "solar", "bridge"]) {
    const v = o[t] = { ...DEFAULTS[t], ...(o[t] || {}) };
    for (const k of Object.keys(v)) { const n = +v[k]; v[k] = (COUNTS[t] || []).includes(k) ? Math.max(t === "bridge" ? 2 : 1, Math.round(n) || 1) : n > 0 ? n : DEFAULTS[t][k]; }
  }
  const p = o.part; p.length = Math.max(p.length, 30); p.width = Math.max(p.width, 30); p.hole = Math.min(p.hole, Math.min(p.length, p.width) / 5);
  return o;
}
// the whole file, from the answers
export function projectSprout(o) {
  o = sane({ ...DEFAULTS, ...o }); const t = o.template, name = (o.name || "").trim() || (TEMPLATES.find(x => x.id === t) || TEMPLATES[0]).title, start = o.start || nextMonday();
  const L = [], add = (...xs) => L.push(...xs), y0 = +start.slice(0, 4), part = t === "part";
  add(`-- ${name}: started with QuickStart. Every number below is yours to change: drag it, type over it, or name a`,
    `-- new one. The sections: the settings, ${part ? "the part" : "the parts, the assembly, the work and the money"}.`);
  if (!part && o.estimate) add(`money : currency ${q(o.currency || "$")}`);
  if (!part && o.anchor) add(`-- where it is on Earth: latitude, longitude, and the bearing its plan's north points to`, `location : anchor [${(+o.latitude).toFixed(4)}, ${(+o.longitude).toFixed(4)}, turn : ${+o.turn || 0}]`);
  if (!part && o.schedule && o.holidays) { const days = [...canadianHolidays(y0), ...canadianHolidays(y0 + 1)].filter(([, d]) => d >= start).slice(0, 12);
    add(`-- the days the site does not work besides weekends: statutory holidays from ${start}`, `site-calendar : calendar [[${days.map(d => d[1]).join(", ")}]]`); }
  add("");
  if (t === "shed") shed(o, add, start);
  else if (t === "frame") frame(o, add, start);
  else if (t === "plant") plant(o, add, start);
  else if (t === "part") machined(o, add);
  else if (t === "solar") solar(o, add, start);
  else if (t === "bridge") bridge(o, add, start);
  else add(`-- nothing drawn yet: start with a part, for example`, `-- slab : part "Slab"`, `--   body : extrude [rect [10000, 8000], 200]`);
  if (o.owners && !part && t !== "blank") accountable(o, L, start);
  return L.join("\n").replace(/\n{3,}/g, "\n\n") + "\n";
}
// an owner for each piece of work (its trade's foreman, or the site lead; the project manager for milestones),
// approval limits from the foremen up to the sponsor, and a first action
function accountable(o, L, start) {
  const roles = new Set();
  for (let i = 0; i < L.length; i++) { const m = /^(\s+)([\w-]+) : (activity|milestone) \[(.*)\]$/.exec(L[i]); if (!m) continue;
    const crew = (/crew : "([^"]+)"/.exec(m[4]) || [])[1], who = m[3] === "milestone" ? "project manager" : crew ? crew.replace(/s$/, "").replace(/ crew$/, "") + " foreman" : "site lead"; roles.add(who);
    L[i] = `${m[1]}${m[2]} : ${m[3]} [${m[4]}, owner : ${JSON.stringify(who)}]`; }
  if (!roles.size) return;
  const foremen = [...roles].filter(r => / foreman$/.test(r)), slug = r => r.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  L.push("", `-- ---- approval limits and a first action`);
  for (const f of foremen) L.push(`${slug(f)}-authority : authority [${JSON.stringify(f)}, 25000, above : "site lead"]`);
  L.push(`site-lead-authority : authority ["site lead", 150000, above : "project manager"]`, `pm-authority : authority ["project manager", 1000000, above : "sponsor"]`, `sponsor-authority : authority ["sponsor", 10000000]`,
    `first-action : action-item ["confirm the crews for the first month", owner : "site lead", due : ${plusDays(start, 4)}]`);
}
// a lot round the model with room to spare, and the setback, from the model's size in metres (east and north of the
// anchor); written in latitude and longitude, as a survey would give it
function lot(o, add, east0, east1, north0, north1, setback = 6000) {
  const R = 6378137, d = 180 / Math.PI, m = 10 + setback / 1000, lat = +o.latitude, lon = +o.longitude, c = Math.cos(lat / d);
  const la = n => (lat + n / R * d).toFixed(6), lo = e => (lon + e / (R * c) * d).toFixed(6);
  add(`-- the lot, corner by corner, and how far in from its edges the building must keep (the Site screen checks it)`,
    `lot : site-boundary [[[${la(north1 + m)}, ${lo(east0 - m)}], [${la(north1 + m)}, ${lo(east1 + m)}], [${la(north0 - m)}, ${lo(east1 + m)}], [${la(north0 - m)}, ${lo(east0 - m)}]], setback : ${setback}]`);
}

function shed(o, add, start) {
  const s = { ...DEFAULTS.shed, ...o.shed }, est = o.estimate;
  add(`-- ---- the settings: how many bays, how far apart, the span and the height to the eaves (millimetres)`, `bays : ${s.bays}`, `bay : ${s.bay}`, `span : ${s.span}`, `eave : ${s.eave}`, `length : bay * bays`);
  if (o.storeys) add(`ground : storey ["Ground floor", 0]`, `roof-level : storey ["Roof", eave]`);
  if (o.anchor && o.lot && !o.turn) lot(o, add, 0, s.bay * s.bays / 1000, -s.span / 2000, s.span / 2000);
  if (o.schedule && est) add(`concrete-crew : crew-rate ["concrete crew", 92, low : 85, high : 105, limit : 8]`, `ironworkers : crew-rate ["ironworkers", 110, low : 100, high : 125, limit : 6]`, `cladders : crew-rate ["cladders", 88, low : 80, high : 98, limit : 6]`);
  const pr = (x) => est ? [`  price : ${x}`] : [];
  add("", `-- ---- the parts`,
    `slab : part "Floor Slab"`, `  colour : #c9c3b6`, `  kind : "slab"`, `  body : extrude [rect [length + 1000, span + 1000, at : [length / 2, 0]], 200]`, ...pr(`per-square-metre [185, low : 150, high : 240]`),
    `column : part "Column"`, `  colour : #6f7f8f`, `  kind : "column"`, `  body : extrude [rect [400, 400], eave, on : top + 200]`, ...pr(`per-kilogram [6, density : 1400, low : 4.8, high : 8]`),
    `rafter : part "Rafter"`, `  colour : #6f7f8f`, `  kind : "beam"`, `  body : extrude [rect [400, span], 600, on : top + (eave + 200)]`, ...pr(`per-kilogram [6, density : 1200, low : 4.8, high : 8]`),
    `wall : part "Wall Panel"`, `  colour : #e7e2d8`, `  kind : "wall"`, `  body : extrude [rect [bay, 200, at : [bay / 2, 0]], eave, on : top + 200]`, ...pr(`per-square-metre [320, thickness : 200, low : 260, high : 420]`),
    `roof : part "Roof Panel"`, `  colour : #7d8a96`, `  kind : "roof"`, `  body : extrude [rect [bay, span, at : [bay / 2, 0]], 150, on : top + (eave + 800)]`, ...pr(`per-square-metre [210, thickness : 150, low : 170, high : 280]`),
    "", `-- ---- the assembly: every piece set out on the grid`, `building : assembly ${q(o.name || "Building")}`,
    `  floor : add slab`, `  grounded : fixed floor`,
    `  cols : range ((bays + 1) * 2) collect [i | add column]`,
    `  cols-placed : range ((bays + 1) * 2) collect [i | set-out [cols @ i, [((i - 1) % (bays + 1)) * bay, 0, ((((i - 1) / (bays + 1)) floor) * 2 - 1) * (span / 2)]]]`,
    `  rafters : range (bays + 1) collect [i | add rafter]`, `  rafters-placed : range (bays + 1) collect [i | set-out [rafters @ i, [(i - 1) * bay, 0, 0]]]`,
    `  walls : range (bays * 2) collect [i | add wall]`, `  walls-placed : range (bays * 2) collect [i | set-out [walls @ i, [((i - 1) % bays) * bay, 0, ((((i - 1) / bays) floor) * 2 - 1) * (span / 2 + 300)]]]`,
    `  roofs : range bays collect [i | add roof]`, `  roofs-placed : range bays collect [i | set-out [roofs @ i, [(i - 1) * bay, 0, 0]]]`);
  if (o.schedule) {
    const c = (crew, n) => o.estimate ? `, crew : "${crew}", crew-size : ${n}` : "", n = s.bays;
    add(`  -- ---- the work: the dates come from the links (the critical path), each with its fastest and slowest`,
      `  mobilise : activity ["site", 5, not-before : ${start}, fastest : 4, slowest : 8]`,
      `  slab-pour : activity ["site", ${4 + 2 * n}, after : [mobilise], installs : [floor]${c("concrete crew", 8)}, fastest : ${3 + 2 * n}, slowest : ${8 + 3 * n}]`,
      `  cure : activity ["site", 7, after : [slab-pour]]`,
      `  erect-steel : activity ["frame", ${3 * n}, after : [cure], installs : cols${c("ironworkers", 6)}, fastest : ${2 * n + 2}, slowest : ${4 * n + 2}]`,
      `  rafters-up : activity ["frame", ${2 * n}, after : [starts-with [erect-steel, 5]], installs : rafters${c("ironworkers", 4)}, fastest : ${n + 2}, slowest : ${3 * n}]`,
      `  walls-on : activity ["envelope", ${2 * n + 2}, after : [rafters-up], installs : walls${c("cladders", 6)}, fastest : ${2 * n}, slowest : ${3 * n + 2}]`,
      `  roof-on : activity ["envelope", ${2 * n}, after : [rafters-up], installs : roofs${c("cladders", 4)}, fastest : ${2 * n - 2}, slowest : ${3 * n}]`,
      `  dried-in : milestone ["envelope", after : [roof-on, walls-on]]`,
      `  handover : milestone ["envelope", after : [dried-in], due : ${plusDays(start, 7 * (10 + 2 * n))}]`);
    if (o.risks) add(`  steel-late : risk ["steel delivered late", chance : 0.3, cost : [20000, 80000], days : [5, 20], on : erect-steel, owner : "procurement lead", mitigation : mitigate ["a second fabricator on standby", 0.1, spend : 15000]]`,
      `  wind : risk ["high wind stops the roof", chance : 0.4, cost : [5000, 15000], days : [2, 6], on : roof-on, owner : "site lead", status : "watch"]`);
  }
  money(o, add, 0.08);
}

function frame(o, add, start) {
  const f = { ...DEFAULTS.frame, ...o.frame }, est = o.estimate, n = Math.max(1, Math.min(12, Math.round(f.floors)));
  add(`-- ---- the settings: the column grid (bays each way and their size) and the storeys (millimetres)`, `floors : ${n}`, `storey-height : ${f.storey}`, `bays-x : ${f.nx}`, `bays-y : ${f.ny}`, `bay-x : ${f.bayX}`, `bay-y : ${f.bayY}`,
    `width-x : bay-x * bays-x`, `width-y : bay-y * bays-y`, `per-floor : (bays-x + 1) * (bays-y + 1)`, `slab-depth : 250`);
  if (o.storeys) for (let k = 0; k <= n; k++) add(`level-${k} : storey [${q(k === 0 ? "Ground floor" : k === n ? "Roof" : "Level " + k)}, ${k} * storey-height]`);
  if (o.anchor && o.lot && !o.turn) lot(o, add, -1, f.bayX * f.nx / 1000 + 1, -f.bayY * f.ny / 2000 - 1, f.bayY * f.ny / 2000 + 1);
  if (o.schedule && est) add(`formworkers : crew-rate ["formwork crew", 95, low : 88, high : 110, limit : 12]`);
  const pr = x => est ? [`  price : ${x}`] : [];
  add("", `-- ---- the parts`,
    `slab : part "Floor Slab"`, `  colour : #c9c3b6`, `  kind : "slab"`, `  body : extrude [rect [width-x + 1000, width-y + 1000, at : [width-x / 2, 0]], slab-depth]`, ...pr(`per-cubic-metre [650, low : 560, high : 780]`),
    `column : part "Column"`, `  colour : #a7a196`, `  kind : "column"`, `  body : extrude [rect [500, 500], storey-height - slab-depth, on : top + slab-depth]`, ...pr(`per-cubic-metre [900, low : 780, high : 1100]`),
    "", `-- ---- the assembly: a slab, then a floor of columns and the slab on them, storey by storey`, `frame : assembly ${q(o.name || "Frame")}`,
    `  ground-slab : add slab`, `  grounded : fixed ground-slab`);
  for (let k = 1; k <= n; k++) add(
    `  cols-${k} : range per-floor collect [i | add column]`,
    `  cols-${k}-placed : range per-floor collect [i | set-out [cols-${k} @ i, [((i - 1) % (bays-x + 1)) * bay-x, ${k - 1} * storey-height, (((i - 1) / (bays-x + 1)) floor) * bay-y - (width-y / 2)]]]`,
    `  slab-${k} : add slab`, `  slab-${k}-placed : set-out [slab-${k}, [0, ${k} * storey-height, 0]]`);
  if (o.schedule) {
    const c = n2 => est ? `, crew : "formwork crew", crew-size : ${n2}` : "";
    add(`  -- ---- the work: each storey's columns, then its slab; the next storey starts on the slab below`,
      `  excavate : activity ["below grade", 15, not-before : ${start}, fastest : 10, slowest : 25]`,
      `  ground : activity ["below grade", 12, after : [excavate], installs : [ground-slab]${c(10)}, fastest : 9, slowest : 18]`);
    for (let k = 1; k <= n; k++) add(
      `  columns-${k} : activity ["level ${k}", 6, after : [${k === 1 ? "ground" : "deck-" + (k - 1)}], installs : cols-${k}${c(8)}, fastest : 5, slowest : 9]`,
      `  deck-${k} : activity ["level ${k}", 10, after : [columns-${k}], installs : [slab-${k}]${c(12)}, fastest : 8, slowest : 15]`);
    add(`  topped-out : milestone ["level ${n}", after : [deck-${n}], due : ${plusDays(start, 7 * (6 + 3 * n))}]`);
    if (o.risks) add(`  winter : risk ["cold weather slows the pours", chance : 0.5, cost : [10000, 40000], days : [3, 10], on : deck-1, owner : "site lead", mitigation : mitigate ["heated enclosures and blankets", 0.2, spend : 18000]]`,
      `  rebar-late : risk ["rebar delivered late", chance : 0.2, cost : [5000, 20000], days : [2, 8], on : columns-1, owner : "procurement lead"]`);
  }
  money(o, add, 0.1);
}

function plant(o, add, start) {
  const p = { ...DEFAULTS.plant, ...o.plant }, est = o.estimate, tanks = Math.max(1, Math.min(8, Math.round(p.tanks))), pumps = Math.max(1, Math.min(8, Math.round(p.pumps)));
  add(`-- ---- the settings: the rack (bays and spacing), the tanks and the pumps (millimetres)`, `rack-bays : ${p.bays}`, `rack-bay : ${p.bay}`, `rack-length : rack-bay * rack-bays`, `rack-width : 6000`, `rack-height : 5000`,
    `tank-diameter : ${p.diameter}`, `tank-height : ${p.height}`, `tank-gap : tank-diameter + 3000`, `pump-gap : 4000`);
  if (o.storeys) add(`grade : storey ["Grade", 0]`, `rack-level : storey ["Rack", rack-height]`);
  if (o.anchor && o.lot && !o.turn) lot(o, add, -3, Math.max(p.bay * p.bays, tanks * (p.diameter + 3000)) / 1000 + 3, -(p.diameter + 3000 + 12000) / 1000 - 3, 6);
  if (o.schedule && est) add(`ironworkers : crew-rate ["ironworkers", 110, low : 100, high : 125, limit : 6]`, `pipefitters : crew-rate ["pipefitters", 118, low : 105, high : 135, limit : 8]`, `millwrights : crew-rate ["millwrights", 112, low : 100, high : 128, limit : 4]`);
  const pr = x => est ? [`  price : ${x}`] : [];
  add("", `-- ---- the parts`,
    `rack-post : part "Rack Column"`, `  colour : #6f7f8f`, `  kind : "column"`, `  body : extrude [rect [300, 300], rack-height]`, ...pr(`per-kilogram [6.5, density : 1300, low : 5.2, high : 8]`),
    `rack-beam : part "Rack Beam"`, `  colour : #6f7f8f`, `  kind : "beam"`, `  body : extrude [rect [300, rack-width + 300], 400, on : top + rack-height]`, ...pr(`per-kilogram [6.5, density : 1200, low : 5.2, high : 8]`),
    `header : part "Process Header, DN300"`, `  colour : #b8432f`, `  kind : "pipe"`, `  body : extrude [circle 160 - (circle 150), rack-length, on : side]`, ...pr(`per-metre [420, low : 340, high : 560]`));
  for (let k = 1; k <= tanks; k++) add(`tank-${k} : part "Storage Tank ${k}"`, `  colour : #d9d4c7`, `  kind : "tank"`, `  tag : "TK-${100 + k}"`, `  body : extrude [circle (tank-diameter / 2), tank-height]`, ...pr(`per-piece [180000, low : 150000, high : 240000]`));
  for (let k = 1; k <= pumps; k++) add(`pump-${k} : part "Transfer Pump ${k}"`, `  colour : #3f6fa8`, `  kind : "pump"`, `  tag : "P-${100 + k}"`, `  spec : [flow : 120, head : 40]`, `  skid : extrude [rect [1800, 900], 200]`, `  casing : extrude [circle 300, 700, on : top + 200]`, ...pr(`per-piece [42000, low : 34000, high : 56000]`));
  add("", `-- ---- the assembly: the rack along X, the tanks in a row on one side of it, the pumps on the other`, `area : assembly ${q(o.name || "Process area")}`,
    `  posts : range ((rack-bays + 1) * 2) collect [i | add rack-post]`,
    `  posts-placed : range ((rack-bays + 1) * 2) collect [i | set-out [posts @ i, [((i - 1) % (rack-bays + 1)) * rack-bay, 0, ((((i - 1) / (rack-bays + 1)) floor) * 2 - 1) * (rack-width / 2)]]]`,
    `  grounded : fixed (posts @ 1)`,
    `  beams : range (rack-bays + 1) collect [i | add rack-beam]`, `  beams-placed : range (rack-bays + 1) collect [i | set-out [beams @ i, [(i - 1) * rack-bay, 0, 0]]]`,
    `  main : add header`, `  main-placed : set-out [main, [0, rack-height + 560, 0]]`);
  for (let k = 1; k <= tanks; k++) add(`  t${k} : add tank-${k}`, `  t${k}-placed : set-out [t${k}, [${k - 1} * tank-gap + (tank-diameter / 2), 0, (rack-width / 2) + 6000 + (tank-diameter / 2)]]`);
  for (let k = 1; k <= pumps; k++) add(`  p${k} : add pump-${k}`, `  p${k}-placed : set-out [p${k}, [${k - 1} * pump-gap + 1000, 0, 0 - (rack-width / 2) - 3000]]`);
  if (o.schedule) {
    const c = (crew, m) => est ? `, crew : "${crew}", crew-size : ${m}` : "";
    add(`  -- ---- the work`,
      `  foundations : activity ["civil", 15, not-before : ${start}, fastest : 12, slowest : 22]`,
      `  rack-steel : activity ["rack", ${2 * p.bays + 4}, after : [foundations], installs : posts${c("ironworkers", 6)}, fastest : ${2 * p.bays}, slowest : ${3 * p.bays + 6}]`,
      `  rack-beams : activity ["rack", ${p.bays + 3}, after : [starts-with [rack-steel, 4]], installs : beams${c("ironworkers", 4)}, fastest : ${p.bays + 1}, slowest : ${2 * p.bays + 4}]`,
      `  tanks-set : activity ["tank farm", ${4 * tanks}, after : [foundations], installs : [${Array.from({ length: tanks }, (_, k) => "t" + (k + 1)).join(", ")}]${c("millwrights", 4)}, fastest : ${3 * tanks}, slowest : ${6 * tanks}]`,
      `  pumps-set : activity ["tank farm", ${2 * pumps}, after : [foundations], installs : [${Array.from({ length: pumps }, (_, k) => "p" + (k + 1)).join(", ")}]${c("millwrights", 3)}, fastest : ${pumps + 1}, slowest : ${3 * pumps}]`,
      `  piping : activity ["piping", 20, after : [rack-beams, tanks-set, pumps-set], installs : [main]${c("pipefitters", 8)}, fastest : 15, slowest : 32]`,
      `  hydrotest : milestone ["piping", after : [piping], due : ${plusDays(start, 7 * 18)}]`);
    if (o.risks) add(`  long-lead : risk ["pumps arrive late", chance : 0.35, cost : [15000, 60000], days : [10, 30], on : pumps-set, owner : "procurement lead", mitigation : mitigate ["order the pumps at award", 0.1, spend : 5000]]`,
      `  weld-repairs : risk ["weld repairs after radiography", chance : 0.3, cost : [8000, 30000], days : [3, 10], on : piping, owner : "QC lead"]`);
  }
  money(o, add, 0.12);
}

function solar(o, add, start) {
  const v = { ...DEFAULTS.solar, ...o.solar }, est = o.estimate, inv = Math.max(1, Math.min(8, Math.round(v.inverters))), rows = Math.max(1, Math.round(v.rows)), tabs = Math.max(1, Math.round(v.tables));
  add(`-- ---- the settings: rows of panel tables, how many in a row, their length and the spacing between rows (millimetres)`, `rows : ${rows}`, `tables-per-row : ${tabs}`, `table-length : ${v.length}`, `table-width : 4000`, `table-gap : 1000`, `row-pitch : ${v.pitch}`, `table-height : 1500`,
    `tables : rows * tables-per-row`, `field-length : tables-per-row * (table-length + table-gap)`);
  if (o.storeys) add(`grade : storey ["Grade", 0]`);
  if (o.anchor && o.lot && !o.turn) lot(o, add, -2, tabs * (v.length + 1000) / 1000 + 2, -(rows - 1) * v.pitch / 1000 - 8, 6, 10000);
  if (o.schedule && est) add(`pile-crew : crew-rate ["pile crew", 98, low : 90, high : 112, limit : 6]`, `racking-crew : crew-rate ["racking crew", 84, low : 76, high : 96, limit : 10]`, `electricians : crew-rate ["electricians", 112, low : 102, high : 128, limit : 8]`);
  const pr = x => est ? [`  price : ${x}`] : [];
  add("", `-- ---- the parts`,
    `pile : part "Driven Pile, W150"`, `  colour : #6f7f8f`, `  kind : "pile"`, `  body : extrude [circle 90, table-height + 2000, on : top + (0 - 2000)]`, ...pr(`per-piece [420, low : 360, high : 520]`),
    `pv-table : part "PV Table, 2 × 26 modules"`, `  colour : #2f4a78`, `  kind : "solar panel array"`, `  body : extrude [rect [table-length, table-width, at : [table-length / 2, 0]], 120, on : top + table-height]`, ...pr(`per-square-metre [260, low : 220, high : 320]`));
  for (let k = 1; k <= inv; k++) add(`inverter-${k} : part "String Inverter ${k}, 250 kW"`, `  colour : #b8432f`, `  kind : "inverter"`, `  tag : "INV-${String(k).padStart(2, "0")}"`, `  spec : [power : 250, voltage : 800]`, `  body : extrude [rect [2400, 1200], 2200]`, ...pr(`per-piece [38000, low : 32000, high : 46000]`));
  add("", `-- ---- the assembly: tables in rows, two piles under each, the inverters at the south edge`, `field : assembly ${q(o.name || "Solar farm")}`,
    `  table-set : range tables collect [i | add pv-table]`,
    `  tables-placed : range tables collect [i | set-out [table-set @ i, [((i - 1) % tables-per-row) * (table-length + table-gap), 0, 0 - ((((i - 1) / tables-per-row) floor) * row-pitch)]]]`,
    `  piles : range (tables * 2) collect [i | add pile]`,
    `  piles-placed : range (tables * 2) collect [i | set-out [piles @ i, [((((i - 1) / 2) floor) % tables-per-row) * (table-length + table-gap) + 1500 + (((i - 1) % 2) * (table-length - 3000)), 0, 0 - ((((((i - 1) / 2) floor) / tables-per-row) floor) * row-pitch)]]]`,
    `  grounded : fixed (piles @ 1)`);
  for (let k = 1; k <= inv; k++) add(`  inv${k} : add inverter-${k}`, `  inv${k}-placed : set-out [inv${k}, [${k - 1} * 6000 + 3000, 0, table-width + 4000]]`);
  if (o.schedule) {
    const c = (crew, n) => est ? `, crew : "${crew}", crew-size : ${n}` : "", n = rows * tabs;
    add(`  -- ---- the work: piles, then racking and modules row by row, the inverters, the cable, and energize`,
      `  survey : activity ["field", 4, not-before : ${start}, fastest : 3, slowest : 6]`,
      `  drive-piles : activity ["field", ${Math.ceil(n / 3) + 3}, after : [survey], installs : piles${c("pile crew", 4)}, fastest : ${Math.ceil(n / 4) + 2}, slowest : ${Math.ceil(n / 2) + 5}]`,
      `  racking : activity ["field", ${Math.ceil(n / 2) + 4}, after : [starts-with [drive-piles, 3]], installs : table-set${c("racking crew", 8)}, fastest : ${Math.ceil(n / 3) + 3}, slowest : ${n + 4}]`,
      `  inverters-set : activity ["electrical", ${2 * inv + 2}, after : [survey], installs : [${Array.from({ length: inv }, (_, k) => "inv" + (k + 1)).join(", ")}]${c("electricians", 4)}, fastest : ${2 * inv}, slowest : ${3 * inv + 4}]`,
      `  dc-cabling : activity ["electrical", ${Math.ceil(n / 2) + 3}, after : [racking]${c("electricians", 6)}, fastest : ${Math.ceil(n / 3) + 2}, slowest : ${n + 6}]`,
      `  energize : milestone ["electrical", after : [dc-cabling, inverters-set], due : ${plusDays(start, 7 * (6 + Math.ceil(n / 4)))}]`);
    if (o.risks) add(`  frost : risk ["frost in the ground stops the pile driving", chance : 0.3, cost : [8000, 30000], days : [3, 10], on : drive-piles, owner : "site lead", mitigation : mitigate ["pre-drill the frozen holes", 0.1, spend : 9000]]`,
      `  modules-late : risk ["modules held at the border", chance : 0.25, cost : [10000, 50000], days : [5, 15], on : racking, owner : "procurement lead"]`);
  }
  money(o, add, 0.08);
}

function bridge(o, add, start) {
  const v = { ...DEFAULTS.bridge, ...o.bridge }, est = o.estimate, g = Math.max(2, Math.min(10, Math.round(v.girders)));
  add(`-- ---- the settings: the span between the abutments, the deck's width, the girders (millimetres)`, `span : ${v.span}`, `deck-width : ${v.width}`, `girders : ${g}`, `girder-depth : ${v.depth}`, `girder-spacing : (deck-width - 1500) / (girders - 1)`, `seat : 6000`, `deck-depth : 225`);
  if (o.storeys) add(`footings : storey ["Footings", 0]`, `deck-level : storey ["Deck", seat]`);
  if (o.anchor && o.lot && !o.turn) lot(o, add, -4, v.span / 1000 + 4, -v.width / 2000 - 3, v.width / 2000 + 3, 3000);
  if (o.schedule && est) add(`concrete-crew : crew-rate ["concrete crew", 94, low : 86, high : 108, limit : 10]`, `ironworkers : crew-rate ["ironworkers", 112, low : 102, high : 128, limit : 8]`);
  const pr = x => est ? [`  price : ${x}`] : [];
  add("", `-- ---- the parts`,
    `abutment : part "Abutment"`, `  colour : #b5ae9f`, `  kind : "abutment"`, `  body : extrude [rect [3000, deck-width + 2000], seat]`, ...pr(`per-cubic-metre [1100, low : 950, high : 1350]`),
    `girder : part "Steel Girder, WWF"`, `  colour : #6f7f8f`, `  kind : "beam"`, `  body : extrude [rect [span + 2400, 500, at : [span / 2, 0]], girder-depth, on : top + seat]`, ...pr(`per-kilogram [7, density : 1500, low : 5.6, high : 9]`),
    `deck : part "Deck Slab"`, `  colour : #c9c3b6`, `  kind : "slab"`, `  body : extrude [rect [span + 2400, deck-width, at : [span / 2, 0]], deck-depth, on : top + (seat + girder-depth)]`, ...pr(`per-cubic-metre [900, low : 780, high : 1100]`),
    `barrier : part "Concrete Barrier"`, `  colour : #d9d4c7`, `  kind : "railing"`, `  body : extrude [rect [span + 2400, 400, at : [span / 2, 0]], 1100, on : top + (seat + girder-depth + deck-depth)]`, ...pr(`per-metre [620, low : 520, high : 760]`),
    "", `-- ---- the assembly`, `bridge : assembly ${q(o.name || "Bridge")}`,
    `  west : add abutment`, `  grounded : fixed west`, `  east : add abutment`, `  east-placed : set-out [east, [span, 0, 0]]`,
    `  beams : range girders collect [i | add girder]`, `  beams-placed : range girders collect [i | set-out [beams @ i, [0, 0, (i - 1) * girder-spacing - ((deck-width - 1500) / 2)]]]`,
    `  slab : add deck`, `  slab-placed : set-out [slab, [0, 0, 0]]`, `  rails : range 2 collect [i | add barrier]`, `  rails-placed : range 2 collect [i | set-out [rails @ i, [0, 0, (i * 2 - 3) * (deck-width / 2 - 200)]]]`);
  if (o.schedule) {
    const c = (crew, n) => est ? `, crew : "${crew}", crew-size : ${n}` : "";
    add(`  -- ---- the work`,
      `  cofferdam : activity ["west", 10, not-before : ${start}, fastest : 8, slowest : 16]`,
      `  west-abutment : activity ["west", 18, after : [cofferdam], installs : [west]${c("concrete crew", 8)}, fastest : 15, slowest : 26]`,
      `  east-abutment : activity ["east", 18, after : [starts-with [west-abutment, 6]], installs : [east]${c("concrete crew", 8)}, fastest : 15, slowest : 26]`,
      `  set-girders : activity ["superstructure", ${g + 3}, after : [west-abutment, east-abutment], installs : beams${c("ironworkers", 6)}, fastest : ${g + 1}, slowest : ${2 * g + 4}]`,
      `  pour-deck : activity ["superstructure", 12, after : [set-girders], installs : [slab]${c("concrete crew", 10)}, fastest : 10, slowest : 18]`,
      `  barriers-on : activity ["superstructure", 8, after : [pour-deck], installs : rails${c("concrete crew", 6)}, fastest : 6, slowest : 12]`,
      `  open-to-traffic : milestone ["superstructure", after : [barriers-on], due : ${plusDays(start, 7 * 19)}]`);
    if (o.risks) add(`  spring-flood : risk ["spring flood over the cofferdam", chance : 0.25, cost : [20000, 90000], days : [5, 20], on : cofferdam, owner : "site lead", mitigation : mitigate ["raise the cofferdam a metre", 0.08, spend : 22000]]`,
      `  crane : risk ["the 300-tonne crane is booked elsewhere", chance : 0.3, cost : [10000, 40000], days : [3, 12], on : set-girders, owner : "equipment manager"]`);
  }
  money(o, add, 0.12);
}

function machined(o, add) {
  const p = { ...DEFAULTS.part, ...o.part };
  add(`-- ---- the settings (millimetres)`, `length : ${p.length}`, `width : ${p.width}`, `thick : ${p.thick}`, `bolt-hole : ${p.hole}          -- the bolt holes' diameter`, `inset : ${Math.max(12, Math.ceil(p.hole * 1.25))}          -- the holes from the edges`,
    "", `plate : part ${q(o.name || "Plate")}`, `  colour : #8a9aa8`, `  kind : "plate"`,
    `  body : extrude [rect [length, width], thick]`,
    `  pocket : cut [rect [length / 2, width / 2], thick / 2, on : top + thick]`,
    `  mount : hole [[[inset - (length / 2), inset - (width / 2)], [length / 2 - inset, inset - (width / 2)], [length / 2 - inset, width / 2 - inset], [inset - (length / 2), width / 2 - inset]], bolt-hole, on : top + thick]`,
    `  edges : fillet ["|Y", 4]`);
  if (o.estimate) add(`  price : per-kilogram [9, density : 2700, low : 7, high : 12, source : "6061 aluminium, machined"]`);
}

function money(o, add, contingency) {
  if (!o.estimate) return;
  add("", `-- ---- the money: what is not drawn, and the markups`, `contingency : markup ["contingency", ${Math.round(contingency * 100)}, low : ${Math.round(contingency * 50)}, high : ${Math.round(contingency * 200)}]`, `fee : markup ["contractor's fee", 6]`);
}
export const projectId = name => "project-" + slug(name).slice(0, 40);
