// The default rate library: general, illustrative rates that ship with Xtrůd, written in Sprout, with a revision.
// A model copies a rate in when it uses it (BASIS: a hard copy with its source and revision), so nothing changes under
// it when the library does; a copy the library has since revised is flagged as superseded, and updating it is a
// choice made with the difference in view. Nothing in here comes from a real project or a real quote.
// Canadian dollars, 2027, supplied and installed, before allowances, markups and GST/HST.
export const LIBRARY = "Xtrůd default rates", REVISION = "2027.2";
export const RATE_LIBRARY = `
-- ---- site and concrete
excavation-rate : per-cubic-metre [45, low : 30, high : 75, source : "library: Xtrůd default rates rev 2027.2"]
gravel-base-rate : per-cubic-metre [95, low : 75, high : 130, source : "library: Xtrůd default rates rev 2027.2"]
concrete-footing-rate : per-cubic-metre [850, low : 700, high : 1100, source : "library: Xtrůd default rates rev 2027.2"]
slab-on-grade-rate : per-square-metre [185, low : 150, high : 240, source : "library: Xtrůd default rates rev 2027.2"]
suspended-slab-rate : per-cubic-metre [1400, low : 1150, high : 1800, source : "library: Xtrůd default rates rev 2027.2"]
rebar-rate : per-kilogram [3.2, density : 7850, low : 2.6, high : 4.2, source : "library: Xtrůd default rates rev 2027.2"]
-- ---- structure and envelope
structural-steel-rate : per-kilogram [6, density : 7850, low : 4.8, high : 8, source : "library: Xtrůd default rates rev 2027.2"]
glulam-rate : per-cubic-metre [5500, low : 4500, high : 7000, source : "library: Xtrůd default rates rev 2027.2"]
framed-wall-rate : per-square-metre [320, low : 260, high : 420, source : "library: Xtrůd default rates rev 2027.2"]
insulated-wall-rate : per-square-metre [520, low : 430, high : 680, source : "library: Xtrůd default rates rev 2027.2"]
metal-roof-rate : per-square-metre [450, low : 360, high : 600, source : "library: Xtrůd default rates rev 2027.2"]
roof-membrane-rate : per-square-metre [210, low : 170, high : 280, source : "library: Xtrůd default rates rev 2027.2"]
triple-glazed-window-rate : per-square-metre [1300, low : 1050, high : 1700, source : "library: Xtrůd default rates rev 2027.2"]
storefront-glazing-rate : per-square-metre [1600, low : 1300, high : 2100, source : "library: Xtrůd default rates rev 2027.2"]
exterior-door-rate : per-piece [4200, low : 3200, high : 5800, source : "library: Xtrůd default rates rev 2027.2"]
interior-door-rate : per-piece [1100, low : 800, high : 1600, source : "library: Xtrůd default rates rev 2027.2"]
drywall-rate : per-square-metre [75, low : 60, high : 100, source : "library: Xtrůd default rates rev 2027.2"]
-- ---- mechanical, electrical and process
heat-pump-rate : per-piece [16000, low : 12000, high : 22000, source : "library: Xtrůd default rates rev 2027.2"]
solar-panel-rate : per-piece [900, low : 700, high : 1200, source : "library: Xtrůd default rates rev 2027.2"]
steel-pipe-rate : per-metre [700, low : 550, high : 950, source : "library: Xtrůd default rates rev 2027.2"]
small-pipe-rate : per-metre [450, low : 350, high : 620, source : "library: Xtrůd default rates rev 2027.2"]
cable-tray-rate : per-metre [260, low : 200, high : 350, source : "library: Xtrůd default rates rev 2027.2"]
gate-valve-rate : per-piece [7500, low : 5500, high : 11000, source : "library: Xtrůd default rates rev 2027.2"]
-- ---- heavy industrial and nuclear (rev 2027.2): illustrative, for a plant of the Northshore kind
heavy-rebar-rate : per-kilogram [3.6, density : 7850, low : 2.9, high : 4.8, source : "library: Xtrůd default rates rev 2027.2"]
mass-concrete-rate : per-cubic-metre [1150, low : 950, high : 1500, source : "library: Xtrůd default rates rev 2027.2"]
liner-plate-rate : per-kilogram [14, density : 7850, low : 11, high : 19, source : "library: Xtrůd default rates rev 2027.2"]
stainless-pipe-rate : per-metre [2400, low : 1800, high : 3400, source : "library: Xtrůd default rates rev 2027.2"]
large-bore-pipe-rate : per-metre [3800, low : 2900, high : 5200, source : "library: Xtrůd default rates rev 2027.2"]
cable-pull-rate : per-metre [85, low : 60, high : 120, source : "library: Xtrůd default rates rev 2027.2"]
embed-plate-rate : per-piece [650, low : 450, high : 950, source : "library: Xtrůd default rates rev 2027.2"]
pipe-support-rate : per-piece [2200, low : 1500, high : 3300, source : "library: Xtrůd default rates rev 2027.2"]
-- ---- landscape
sod-rate : per-square-metre [30, low : 22, high : 42, source : "library: Xtrůd default rates rev 2027.2"]
paver-rate : per-square-metre [210, low : 160, high : 290, source : "library: Xtrůd default rates rev 2027.2"]
asphalt-rate : per-square-metre [95, low : 75, high : 130, source : "library: Xtrůd default rates rev 2027.2"]
fence-rate : per-metre [180, low : 130, high : 260, source : "library: Xtrůd default rates rev 2027.2"]
tree-rate : per-piece [1100, low : 800, high : 1600, source : "library: Xtrůd default rates rev 2027.2"]
`;
// the library as a list, for the Estimate panel's chooser: name, unit, likely rate and its low and high (the likely
// rate when the line gives none), so the chooser can say how sure each rate is
export const RATE_LIST = [...RATE_LIBRARY.matchAll(/^([\w-]+-rate) : per-([\w-]+) \[([\d.]+).*$/gm)].map(m => ({ name: m[1], line: m[0], unit: { "cubic-metre": "m³", "square-metre": "m²", metre: "m", kilogram: "kg", piece: "piece" }[m[2]], rate: +m[3], low: +((/\blow : ([\d.]+)/.exec(m[0]) || [])[1] ?? m[3]), high: +((/\bhigh : ([\d.]+)/.exec(m[0]) || [])[1] ?? m[3]) }));
// a model's copy of a library rate: which revision it came from, and whether the library now says something else
export const copiedFrom = line => { const m = /source : "library: (.+?) rev ([^"]+)"/.exec(line); return m ? { library: m[1], revision: m[2] } : null; };
