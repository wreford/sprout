// CORE's icons: one family of line drawings on a 24 × 24 grid, drawn in the text's colour (currentColor) so they suit
// light and dark. Each is [stroked path, filled path]: the stroke is the drawing, the fill at most one small accent.
// Apps name theirs in apps.js; icon() draws one. Decorative beside a visible name (hidden from screen readers);
// alone, it takes a label.
export const ICONS = {
  // overview
  home: ["M3 11l9-7 9 7M5.5 9.5V20h13V9.5", "M10 14h4v6h-4z"],                                                     // a house, its door
  schedule: ["M12 6h4v7M14 11l2 2.5 2-2.5M10 15h11v4.5H10z","M3 4h9v4H3z"],                                 // bars, the first linked to the next
  board: ["M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9 4v16M15 4v16M5.5 8h1.5M5.5 11.5h1.5M17 8h1.5M17 11.5h1.5M17 15h1.5", "M10.5 7h3v3.5h-3z"],   // cards in columns
  metrics: ["M4 18a8 8 0 1 1 16 0M12 18l4-5M12 10v1.5M6.3 12.3l1.1 1.1M17.7 12.3l-1.1 1.1M3 21h18", "M10.4 18a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0z"],   // a gauge
  calendar: ["M5 5.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1zM4 10h16M8 3.5v4M16 3.5v4", "M14 13.5h3v3h-3z"],   // a page, one day marked
  reports: ["M6 3h9l4 4v14H6zM15 3v4h4M9 7h3M16 14a3.5 3.5 0 1 1-3.5-3.5", "M12.5 10.5V14H16a3.5 3.5 0 0 0-3.5-3.5z"],   // a sheet with a pie
  portfolio: ["M4 8h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM9 8V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V8M6 12.5h6M10 16h8"],   // a briefcase of bars
  atlas: ["M3 6l6-2.5 6 2.5 6-2.5V18l-6 2.5-6-2.5-6 2.5zM9 3.5V18M15 6v14.5", "M10.5 10.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z"],   // a folded map
  control: ["M3 4h8v6H3zM13 4h8v6h-8zM3 12h8v6H3zM13 12h8v6h-8zM12 18v3M8 21h8", "M15 14h4v2h-4z"],                // a wall of screens
  forecast: ["M2.5 18c4.5 0 5.5-12 9.5-12s5 12 9.5 12M2.5 20.5h19M16 12v8.5", "M14.5 20.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z"],   // a bell curve, P80 marked
  chase: ["M12 13.5m-7.5 0a7.5 7.5 0 1 0 15 0 7.5 7.5 0 1 0-15 0M10 2.5h4M12 2.5V6M18 6.5l1.5-1.5M14.1 11.3c-.4-.7-1.1-1.1-2.1-1.1-1.2 0-2.1.6-2.1 1.5 0 2.2 4.4 1.1 4.4 3.5 0 .9-.9 1.6-2.3 1.6-1 0-1.8-.4-2.2-1.2M12 9v1.2M12 16.8V18"],   // a stopwatch with a dollar
  proposals: ["M3 14h5l1.5 2.5h5L16 14h5v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM6 11V4h12v7M9 7.5h6M9 10.5h4"],             // an in-tray
  // the model
  model: ["M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9", "M10.4 12a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0z"],   // a part in 3D
  // shared by the portfolio
  fleet: ["M2.5 6.5H18V16H2.5zM18 14h3.5M13 9.5h2.5V16M6 18a1.75 1.75 0 1 0 3.5 0 1.75 1.75 0 1 0-3.5 0", "M5 9.5h4.5v3H5z"],   // a site trailer
  modules: ["M12 2.5v4.5M12 7l-7 5M12 7l7 5M5 12h14v8H5zM12 12v8", "M10.6 7a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0-2.8 0z"],   // a module on the hook
  standards: ["M5 4h14v3h-5.25v10H19v3H5v-3h5.25V7H5z"],                                                               // a standard steel section
  factors: ["M3 4.5A1.5 1.5 0 0 1 4.5 3H11l10 10-8 8L3 11zM12 13l3.5 3.5M15.5 13L12 16.5", "M6 7a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z"],   // a tag with a multiplier
  // scope and plan
  wbs: ["M12 7v3M5 10h14M5 10v3M12 10v3M19 10v3M3 13h4v4.5H3zM10 13h4v4.5h-4zM17 13h4v4.5h-4z", "M9 3h6v4H9z"],       // a breakdown tree
  requirements: ["M12 12m-8.5 0a8.5 8.5 0 1 0 17 0 8.5 8.5 0 1 0-17 0M12 12m-4.5 0a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0", "M10.5 12a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z"],   // a target
  assumptions: ["M7 15a3.5 3.5 0 0 1-.4-6.98A5 5 0 0 1 16.4 7 4 4 0 0 1 17 15zM9.5 11h.01M12 11h.01M14.5 11h.01M4.8 18.8a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 1 0-2.4 0", "M2.6 21.5a.9.9 0 1 0 1.8 0 .9.9 0 1 0-1.8 0z"],   // a thought
  decisions: ["M12 3v18M12 5h6.5l2 2-2 2H12M12 11H5.5l-2 2 2 2H12M9 21h6"],                                         // a signpost, two ways
  // design and engineering
  packages: ["M3 5h18v14H3zM5 7h14v10H5zM7 9h5v6M7 9v6h2.5"],                                                         // a drawing sheet
  rfi: ["M5 4h11l5 5v6a2 2 0 0 1-2 2h-8l-4 3.5V17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 4v5h5M9.6 8.9a2.3 2.3 0 1 1 3.2 2.1c-.7.3-1 .8-1 1.5", "M10.9 14.6a.9.9 0 1 0 1.8 0 .9.9 0 1 0-1.8 0z"],   // a question on a sheet
  submittals: ["M6 3h12v18H6zM9 7h6M9 10h6M9 13h2.5M14.5 17m-3.5 0a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M13 17l1.1 1.1 2.2-2.3"],   // a stamped sheet
  // delivery
  actions: ["M13.6 4.1l6.3 6.3-2.5 2.5-6.3-6.3zM14.3 9.7L4.5 19.5"],                                                // a hammer: work to do
  meetings: ["M4 9h16v6H4zM6.5 6.5v-2H10v2M14 6.5v-2h3.5v2M6.5 17.5v2H10v-2M14 17.5v2h3.5v-2", "M10.5 11h3v2h-3z"],   // a table with chairs
  issues: ["M5 21V3M5 4h12.5l-2.5 4 2.5 4H5"],                                                                        // a flag raised
  inventory: ["M3 18h18M5 18v3M12 18v3M19 18v3M4 11h7v7H4zM13 11h7v7h-7zM8.5 4h7v7h-7z"],                            // boxes on a pallet
  permits: ["M4 4h16v10H4zM7 14v7M17 14v7M7 7.5h10M7 10.5h5", "M15 10.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z"],   // a posted placard
  time: ["M12 12m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 6.5V12l3.5 2", "M10.8 12a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 1 0-2.4 0z"],   // a clock
  import: ["M9 4h12v16H9zM9 9.33h12M9 14.67h12M15 4v16M2 12h9M8.5 9.5 11 12l-2.5 2.5"],                            // data into a table
  // commercial
  budget: ["M3 20.5h18M4.5 14H8v6.5H4.5zM10.25 9.5h3.5V14h-3.5zM8 14h2.25M13.75 9.5H16", "M16 4.5h3.5v5H16z"],   // a waterfall, building up
  commitments: ["M12 3l6 7-6 11-6-11zM12 12v9", "M10.8 10.5a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 1 0-2.4 0z"],            // a pen nib: signed
  changes: ["M4 6a2 2 0 0 1 4 0 2 2 0 0 1 4 0 2 2 0 0 1 4 0 2 2 0 0 1 4 0 2 2 0 0 1 0 4 2 2 0 0 1 0 4 2 2 0 0 1 0 4 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1 0-4 2 2 0 0 1 0-4 2 2 0 0 1 0-4z", "M12 9l3.5 6h-7z"],   // a revision cloud and its delta
  risks: ["M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M6.5 8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0zM10.5 12a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0zM14.5 16a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z"],   // a die: chance
  // safety and quality
  safety: ["M2.5 18.5h19M4.5 18.5V16a7.5 7.5 0 0 1 15 0v2.5M9 9.5V14M15 9.5V14", "M10.5 6.5h3v6h-3z"],                // a hard hat
  punch: ["M7 4.5H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5.5a1 1 0 0 0-1-1h-1M8.5 10l2.5 2.5M11 10l-2.5 2.5M13.5 11.25H16M8.5 16.5l1 1 2-2M13.5 16.5H16", "M8.5 3h7v3h-7z"],   // a clipboard of deficiencies
  // knowledge
  lessons: ["M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"],    // a light bulb
  sops: ["M6 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 19m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 7v3M6 14v3M11 5h9M11 12h9M11 19h6", "M4 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0z"],   // steps in order
  // relationships
  orgs: ["M5 21V4h9v17M14 9h5v12M3 21h18M8 7.5h3M8 11h3M8 14.5h3M16.5 12.5v.01M16.5 16v.01", "M8.5 17.5h2V21h-2z"],   // an office building
  contacts: ["M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM5.5 16a3 3 0 0 1 6 0M14 10h4M14 13.5h4", "M6.5 10.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0z"],   // a card with a face
  pipeline: ["M3 4h18l-7 7.5V17l-4 2.5v-8z"],                                                                          // a funnel
  interactions: ["M4 4h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H8l-3 2.5V12H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM18 9h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1v2.5L16 17h-5a1 1 0 0 1-1-1v-2"],   // a conversation
  // experimental
  sql: ["M5 6a7 2.5 0 1 0 14 0 7 2.5 0 1 0-14 0M5 6v12a7 2.5 0 0 0 14 0V6M8.5 12l2 1.5-2 1.5M12 15.5h3"],           // a database and a prompt
  claude: ["M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M5.6 18.4l3.2-3.2M15.2 8.8l3.2-3.2", "M10.5 12a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z"],   // a spark
  oauth: ["M8 12m-4.5 0a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0M12.5 12H21M17.5 12v3M20.5 12v2.5", "M6.8 12a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 1 0-2.4 0z"],   // a key
  lab: ["M9 3h6M10 3v6l-5.5 9.5A1.5 1.5 0 0 0 5.8 21h12.4a1.5 1.5 0 0 0 1.3-2.5L14 9V3", "M7.3 15h9.4l2.3 4H5z"],   // a flask
  library: ["M4 3h16v18H4zM4 9h16M4 15h16M10 6h4M10 12h4M10 18h4"],                                                  // a parts cabinet
  quantities: ["M2.5 19h19M4 19l4.5-9h7L20 19M8.5 5.5h7M8.5 4v3M15.5 4v3"],                                          // an earthwork section, measured
  water: ["M12 2.5c2.7 3.6 4.5 5.8 4.5 8.2a4.5 4.5 0 0 1-9 0c0-2.4 1.8-4.6 4.5-8.2zM3 19.5c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0"],   // a drop over water
  tools: ["M6 2.5h12a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1zM8 5.5h8V9H8zM8.5 13h.01M12 13h.01M15.5 13h.01M8.5 17h.01M12 17h.01M15.5 17h.01"],   // a calculator
  charts3d: ["M2.5 21h19M3 13h3.5v8H3zM3 13l2-2h3.5l-2 2M6.5 21l2-2v-8M9.5 6H13v15H9.5zM9.5 6l2-2H15l-2 2M13 21l2-2V4M16 10h3.5v11H16zM16 10l2-2h3.5l-2 2M19.5 21l2-2V8"],   // bars in 3D
  // the control centre's widgets that aren't an app's
  critical: ["M4.5 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6.5 12H10M14 12h3.5", "M17.5 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0z"],   // a path through its steps
  milestone: ["M12 3l6.5 8.5L12 20l-6.5-8.5zM4 21.5h16"],
  crew: ["M8 8m-2.5 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M16 8m-2.5 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M3 19a5 5 0 0 1 10 0M11 19a5 5 0 0 1 10 0"],
  weather: ["M7 13a3.5 3.5 0 0 1-.4-6.98A5 5 0 0 1 16.4 5 4 4 0 0 1 17 13zM4 17h11a2 2 0 1 0-2-2M4 20.5h7"],         // cloud and wind
  drawing: ["M5 16L16 5l3 3L8 19M14 7l3 3", "M4 20l1-4 3 3z"],                                                     // a pencil
  announce: ["M3 10v4h3l8 5V5L6 10zM17.5 9.5a3.5 3.5 0 0 1 0 5M7 14l1.5 5H11"],                                     // a loud hailer
  lifts: ["M7 21V4.5M3.5 4.5H21M7 4.5L10 2M17 4.5V11M4 21h6M7 9h3M7 13.5h3", "M15.5 11h3v3h-3z"],                     // a tower crane and its load
  qr: ["M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3M20.5 14v.01M17 20.5h4V18M14 20.5v.01", "M5.5 5.5h2v2h-2z"],
  // the menu's own links, and ways to see a list
  list: ["M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"],
  menu: ["M4 6h16M4 12h16M4 18h16"],
  theme: ["M12 12m-8.5 0a8.5 8.5 0 1 0 17 0 8.5 8.5 0 1 0-17 0", "M12 3.5a8.5 8.5 0 0 1 0 17z"],                       // light or dark
  code: ["M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"],
  xtrud: ["M4 18.5h11l5-4H9zM12 14V3.5M9 6.5l3-3 3 3"],                                                            // a profile, extruded
  planning: ["M3 4h6v6H3zM9 10h6v6H9zM3 21h18", "M15 15h6v6h-6z"],                                                   // blocks on the plan
  pulse: ["M3 8h4l1.5-2.5h7L17 8h4v11H3zM12 13.5m-3.5 0a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0", "M11 13.5a1 1 0 1 0 2 0 1 1 0 1 0-2 0z"],   // a camera in the field
  customize: ["M4 7h10M18 7h2M4 17h4M12 17h8M16 7m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M10 17m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0"],   // sliders
  expert: ["M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6M15 4h5v5M9 20H4v-5"],                                             // opened right out
  "field-reports": ["M8 2.5h8a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1zM10.5 18.5h3", "M12 6.5a2.5 2.5 0 0 0-2.5 2.5c0 1.9 2.5 4.5 2.5 4.5s2.5-2.6 2.5-4.5A2.5 2.5 0 0 0 12 6.5z"],   // a phone, a place on it
  help: ["M12 12m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0M9.6 9.4a2.4 2.4 0 1 1 3.4 2.2c-.7.3-1 .8-1 1.5", "M11.1 16.6a.9.9 0 1 0 1.8 0 .9.9 0 1 0-1.8 0z"],
};
const A = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
export const icon = (name, label) => { const [s, f] = ICONS[name] || ICONS.list;
  return `<svg class="ic" viewBox="0 0 24 24" width="20" height="20" ${A} ${label ? `role="img" aria-label="${String(label).replace(/[&"<]/g, c => `&#${c.charCodeAt(0)};`)}"` : 'aria-hidden="true"'} focusable="false"><path d="${s}"/>${f ? `<path d="${f}" fill="currentColor" stroke="none"/>` : ""}</svg>`; };
// an app's icon in its colour: the brand cyan, or grey and faded when the app is experimental
export const appIcon = a => icon(a.icon).replace('class="ic"', `class="ic ${a.group === "Experimental" ? "exp" : "app"}"`);
