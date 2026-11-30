// The default rate library: general, illustrative rates that ship with Xtrůd, written in Sprout. A model uses one by
// name (price : slab-on-grade-rate) or writes its own with the same name above, which takes its place for the lines
// below. Nothing in here comes from a real project or a real quote: a model's own rates stay in the model.
// Canadian dollars, 2027, supplied and installed, before allowances, markups and GST/HST.
export const RATE_LIBRARY = `
-- ---- site and concrete
excavation-rate : per-cubic-metre [45, low : 30, high : 75, source : "library"]
gravel-base-rate : per-cubic-metre [95, low : 75, high : 130, source : "library"]
concrete-footing-rate : per-cubic-metre [850, low : 700, high : 1100, source : "library"]
slab-on-grade-rate : per-square-metre [185, low : 150, high : 240, source : "library"]
suspended-slab-rate : per-cubic-metre [1400, low : 1150, high : 1800, source : "library"]
rebar-rate : per-kilogram [3.2, density : 7850, low : 2.6, high : 4.2, source : "library"]
-- ---- structure and envelope
structural-steel-rate : per-kilogram [6, density : 7850, low : 4.8, high : 8, source : "library"]
glulam-rate : per-cubic-metre [5500, low : 4500, high : 7000, source : "library"]
framed-wall-rate : per-square-metre [320, low : 260, high : 420, source : "library"]
insulated-wall-rate : per-square-metre [520, low : 430, high : 680, source : "library"]
metal-roof-rate : per-square-metre [450, low : 360, high : 600, source : "library"]
roof-membrane-rate : per-square-metre [210, low : 170, high : 280, source : "library"]
triple-glazed-window-rate : per-square-metre [1300, low : 1050, high : 1700, source : "library"]
storefront-glazing-rate : per-square-metre [1600, low : 1300, high : 2100, source : "library"]
exterior-door-rate : per-piece [4200, low : 3200, high : 5800, source : "library"]
interior-door-rate : per-piece [1100, low : 800, high : 1600, source : "library"]
drywall-rate : per-square-metre [75, low : 60, high : 100, source : "library"]
-- ---- mechanical, electrical and process
heat-pump-rate : per-piece [16000, low : 12000, high : 22000, source : "library"]
solar-panel-rate : per-piece [900, low : 700, high : 1200, source : "library"]
steel-pipe-rate : per-metre [700, low : 550, high : 950, source : "library"]
small-pipe-rate : per-metre [450, low : 350, high : 620, source : "library"]
cable-tray-rate : per-metre [260, low : 200, high : 350, source : "library"]
gate-valve-rate : per-piece [7500, low : 5500, high : 11000, source : "library"]
-- ---- landscape
sod-rate : per-square-metre [30, low : 22, high : 42, source : "library"]
paver-rate : per-square-metre [210, low : 160, high : 290, source : "library"]
asphalt-rate : per-square-metre [95, low : 75, high : 130, source : "library"]
fence-rate : per-metre [180, low : 130, high : 260, source : "library"]
tree-rate : per-piece [1100, low : 800, high : 1600, source : "library"]
`;
// the library as a list, for the Estimate panel's chooser: name, unit and likely rate
export const RATE_LIST = [...RATE_LIBRARY.matchAll(/^([\w-]+-rate) : per-([\w-]+) \[([\d.]+)/gm)].map(m => ({ name: m[1], unit: { "cubic-metre": "m³", "square-metre": "m²", metre: "m", kilogram: "kg", piece: "piece" }[m[2]], rate: +m[3] }));
