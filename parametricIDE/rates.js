// The default rate library: general, illustrative rates that ship with Xtrůd, written in Sprout, with a revision.
// A model copies a rate in when it uses it (BASIS: a hard copy with its source and revision), so nothing changes under
// it when the library does; a copy the library has since revised is flagged as superseded, and updating it is a
// choice made with the difference in view. Nothing in here comes from a real project or a real quote.
// Canadian dollars, 2027, supplied and installed, before allowances, markups and GST/HST.
export const LIBRARY = "Xtrůd default rates", REVISION = "2027.1";
export const RATE_LIBRARY = `
-- ---- site and concrete
excavation-rate : per-cubic-metre [45, low : 30, high : 75, source : "library: Xtrůd default rates rev 2027.1"]
gravel-base-rate : per-cubic-metre [95, low : 75, high : 130, source : "library: Xtrůd default rates rev 2027.1"]
concrete-footing-rate : per-cubic-metre [850, low : 700, high : 1100, source : "library: Xtrůd default rates rev 2027.1"]
slab-on-grade-rate : per-square-metre [185, low : 150, high : 240, source : "library: Xtrůd default rates rev 2027.1"]
suspended-slab-rate : per-cubic-metre [1400, low : 1150, high : 1800, source : "library: Xtrůd default rates rev 2027.1"]
rebar-rate : per-kilogram [3.2, density : 7850, low : 2.6, high : 4.2, source : "library: Xtrůd default rates rev 2027.1"]
-- ---- structure and envelope
structural-steel-rate : per-kilogram [6, density : 7850, low : 4.8, high : 8, source : "library: Xtrůd default rates rev 2027.1"]
glulam-rate : per-cubic-metre [5500, low : 4500, high : 7000, source : "library: Xtrůd default rates rev 2027.1"]
framed-wall-rate : per-square-metre [320, low : 260, high : 420, source : "library: Xtrůd default rates rev 2027.1"]
insulated-wall-rate : per-square-metre [520, low : 430, high : 680, source : "library: Xtrůd default rates rev 2027.1"]
metal-roof-rate : per-square-metre [450, low : 360, high : 600, source : "library: Xtrůd default rates rev 2027.1"]
roof-membrane-rate : per-square-metre [210, low : 170, high : 280, source : "library: Xtrůd default rates rev 2027.1"]
triple-glazed-window-rate : per-square-metre [1300, low : 1050, high : 1700, source : "library: Xtrůd default rates rev 2027.1"]
storefront-glazing-rate : per-square-metre [1600, low : 1300, high : 2100, source : "library: Xtrůd default rates rev 2027.1"]
exterior-door-rate : per-piece [4200, low : 3200, high : 5800, source : "library: Xtrůd default rates rev 2027.1"]
interior-door-rate : per-piece [1100, low : 800, high : 1600, source : "library: Xtrůd default rates rev 2027.1"]
drywall-rate : per-square-metre [75, low : 60, high : 100, source : "library: Xtrůd default rates rev 2027.1"]
-- ---- mechanical, electrical and process
heat-pump-rate : per-piece [16000, low : 12000, high : 22000, source : "library: Xtrůd default rates rev 2027.1"]
solar-panel-rate : per-piece [900, low : 700, high : 1200, source : "library: Xtrůd default rates rev 2027.1"]
steel-pipe-rate : per-metre [700, low : 550, high : 950, source : "library: Xtrůd default rates rev 2027.1"]
small-pipe-rate : per-metre [450, low : 350, high : 620, source : "library: Xtrůd default rates rev 2027.1"]
cable-tray-rate : per-metre [260, low : 200, high : 350, source : "library: Xtrůd default rates rev 2027.1"]
gate-valve-rate : per-piece [7500, low : 5500, high : 11000, source : "library: Xtrůd default rates rev 2027.1"]
-- ---- landscape
sod-rate : per-square-metre [30, low : 22, high : 42, source : "library: Xtrůd default rates rev 2027.1"]
paver-rate : per-square-metre [210, low : 160, high : 290, source : "library: Xtrůd default rates rev 2027.1"]
asphalt-rate : per-square-metre [95, low : 75, high : 130, source : "library: Xtrůd default rates rev 2027.1"]
fence-rate : per-metre [180, low : 130, high : 260, source : "library: Xtrůd default rates rev 2027.1"]
tree-rate : per-piece [1100, low : 800, high : 1600, source : "library: Xtrůd default rates rev 2027.1"]
`;
// the library as a list, for the Estimate panel's chooser: name, unit and likely rate
export const RATE_LIST = [...RATE_LIBRARY.matchAll(/^([\w-]+-rate) : per-([\w-]+) \[([\d.]+).*$/gm)].map(m => ({ name: m[1], line: m[0], unit: { "cubic-metre": "m³", "square-metre": "m²", metre: "m", kilogram: "kg", piece: "piece" }[m[2]], rate: +m[3] }));
// a model's copy of a library rate: which revision it came from, and whether the library now says something else
export const copiedFrom = line => { const m = /source : "library: (.+?) rev ([^"]+)"/.exec(line); return m ? { library: m[1], revision: m[2] } : null; };
