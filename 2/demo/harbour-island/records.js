// Harbour Island, the project, and its registers (RFIs to permits): rows in the columns of data.js's tables, which spread them in. Made up, like the rest of the demonstration.
// Harbour Island: one project made of areas (decision 142); its eight scopes are level 2 of its WBS (awp.js)
export const projects = [
  ["harbour-island", "Harbour Island", "Harbour Island Development Corporation (fictional)", "A reclaimed island 2.8 km off Toronto's waterfront: five towers, a road and utility tunnel to the shore, a wastewater plant, gas and district energy, solar and wind, a ferry terminal and an airfield", "Toronto (Lake Ontario)", "Construction", 8190000000, 8332200000, "2024-03-04", "2031-06-30", "Dana Whitfield", "watch", "Fill and seawall done. Tunnel: 14 of 18 elements placed; cross-passage 7 cost three weeks. T1 topped out; T1 occupancy 31MAR2028, after the tunnel opens.", ""],
];
// Harbour Island: two open, one late (rfi-hi-01), one answered with the ball back with us
export const rfis = [
  ["rfi-hi-01", "harbour-island", "Cross-passage 7 after the flood: grout curtain or a second gasket?", "Cross-passage 7 flooded in February through the element joint. Do we grout the joint from inside, or fit a second Omega seal before the next element?", "", "Structural", "Tomas Lindqvist", "JV design manager", "2027-03-22", "2027-04-09", "Open", "Designer", "Yes", 10, "activity-hi-tunnel-cross-passages, risk-hi-01, issue-hi-01, potential-change-hi-01, decision-hi-02"],
  ["rfi-hi-02", "harbour-island", "T2 outrigger wall thickness at level 40", "The outrigger walls at level 40 show 900 mm on S-240 and 1,100 mm on the core elevations. Which governs? The jump form is set for 900.", "", "Structural", "Aisha Benali", "Tower structural engineer", "2027-04-12", "2027-04-26", "Open", "Designer", "TBD", 3, "activity-hi-t2-structure, installation-work-package-hi-towers-2.1.02, action-hi-02, submittal-hi-02"],
  ["rfi-hi-03", "harbour-island", "T1 curtain wall: anchor shims over 25 mm", "The slab edges on levels 48 to 56 are out by up to 32 mm; the anchor allows 25. Shim stacks, or a new anchor?", "Shim to 25 mm; above that, the site-welded plate detail, sketch SK-311.", "Envelope", "Aisha Benali", "Curtain wall engineer", "2027-03-29", "2027-04-12", "Answered", "Contractor", "Yes", 0, "activity-hi-t1-cladding, component-hi-tower-t1, punch-hi-03, issue-hi-03"],
  ["rfi-hi-04", "harbour-island", "Membrane tank coating before or after the cassette rails?", "The cassette rails anchor into the tank wall; the coating spec allows no penetrations after coating. Which goes first?", "Rails first, then coat; the anchors get the same coating.", "Process", "Rohan Mehta", "Process engineer", "2027-03-15", "2027-03-29", "Closed", "—", "No", 0, "activity-hi-wwtp-membranes, component-hi-wastewater-plant"],
  ["rfi-hi-05", "harbour-island", "Monopile driving noise: is a bubble curtain required?", "The lake permit limits underwater noise at 750 m. Is a bubble curtain required for the six monopiles, or does the soft start suffice?", "", "Marine", "Jonas Weber", "Owner's environmental consultant", "2027-04-06", "2027-04-20", "Open", "Owner", "Yes", 5, "activity-hi-turbine-foundations, permit-hi-02, risk-hi-03, potential-change-hi-02"],
  ["rfi-hi-06", "harbour-island", "Gangway slope at low water", "At chart datum the gangway runs at 1 in 9; the accessibility standard asks 1 in 12 or better. A longer gangway, or a floating pontoon?", "A 24 m gangway on a floating pontoon; the detail is in rev C.", "Marine", "Maya Chen", "Terminal architect", "2027-02-22", "2027-03-08", "Closed", "—", "Yes", 0, "activity-hi-pier-fenders, component-hi-ferry-piers, change-order-hi-01, lesson-hi-02"],
];
export const assumptions = [
  ["assumption-hi-01", "harbour-island", "A tower floor every five days on T2 and T3", "T1's cycle after level 20", "Aisha Benali", "2026-06-01", "2027-06-30", "Open", "At six days T2 tops out ten weeks late and T4's crews start late.", "activity-hi-t2-structure, activity-hi-t3-structure"],
  ["assumption-hi-02", "harbour-island", "Turbines on the marshalling pier by 24SEP2027", "The supplier's schedule of 15JAN2027", "Jonas Weber", "2027-01-15", "2027-05-14", "Open", "The jack-up barge waits at $85,000 a day.", "risk-hi-02, activity-hi-turbine-delivery, fleet-hi-03"],
  ["assumption-hi-03", "harbour-island", "Settlement under the tower zone under 50 mm in the first year", "Surcharge and wick drains; geotechnical report HI-GR-04", "Ines Okafor", "2026-09-30", "2027-09-30", "Open", "The rafts' piles take the difference; the podium slabs need re-levelling.", "activity-hi-reclaim-settlement, activity-hi-rafts"],
];
export const actions = [
  ["action-hi-01", "harbour-island", "Answer on cross-passage 7, grout or a second gasket, before element 15 floats", "Tomas Lindqvist", "2027-04-09", "Open", "meeting-hi-01", "rfi-hi-01, issue-hi-01"],
  ["action-hi-02", "harbour-island", "Confirm the T2 level 40 outrigger thickness before the jump form climbs", "Aisha Benali", "2027-04-26", "Open", "meeting-hi-01", "rfi-hi-02, submittal-hi-02"],
  ["action-hi-03", "harbour-island", "Get the turbine supplier's revised delivery date in writing", "Jonas Weber", "2027-04-23", "Open", "meeting-hi-01", "risk-hi-02, commitment-hi-03, issue-hi-02"],
  ["action-hi-04", "harbour-island", "Board paper: the T1 occupancy date against the tunnel's opening and the plant", "Dana Whitfield", "2027-05-07", "Open", "meeting-hi-01", "decision-hi-01, activity-hi-t1-occupancy, activity-hi-tunnel-open, activity-hi-wwtp-service"],
  ["action-hi-05", "harbour-island", "Book the seed sludge delivery for the first week of August", "Rohan Mehta", "2027-06-30", "Open", "meeting-hi-02", "activity-hi-wwtp-commission"],
  ["action-hi-06", "harbour-island", "Walk the terminal building with the ferry operator", "Maya Chen", "2027-04-16", "Done", "meeting-hi-02", "activity-hi-terminal-building, activity-hi-first-ferry"],
];
export const meetings = [
  ["meeting-hi-01", "harbour-island", "Harbour Island project review, April", "Project", "2027-04-14", "Dana Whitfield", "Dana Whitfield, Ines Okafor, Tomas Lindqvist, Aisha Benali, Rohan Mehta, Claire Dubois, Jonas Weber, Maya Chen, Owen Kavanagh", "Issued", [["Info", "Tunnel: 14 of 18 elements placed. Cross-passage 7 cost three weeks; breakthrough still 15JUN2027.", "activity-hi-tunnel-tube, issue-hi-01"], ["Action", "Cross-passage 7 answer before element 15 floats.", "action-hi-01"], ["Info", "Towers: T1 structure topped out; T2 at level 38.", "activity-hi-t2-structure"], ["Action", "T2 outrigger thickness.", "action-hi-02"], ["Info", "Renewables: the turbine supplier says delivery slips to October.", "risk-hi-02"], ["Action", "The delivery date in writing.", "action-hi-03"], ["Decision", "T1 occupancy stays 31MAR2028, after the tunnel opens 30NOV2027 and the plant is in service.", "decision-hi-01"], ["Action", "Board paper on the occupancy date.", "action-hi-04"]]],
  ["meeting-hi-02", "harbour-island", "Plant and terminal readiness walk", "Project", "2027-04-08", "Rohan Mehta", "Rohan Mehta, Maya Chen, the ferry operator, Island operations", "Issued", [["Info", "Membranes 45% installed; commissioning from 02AUG2027.", "activity-hi-wwtp-membranes"], ["Action", "Seed sludge for August.", "action-hi-05"], ["Info", "Terminal building at 85%; the operator walks it 16APR2027.", "activity-hi-terminal-building"], ["Action", "Walk with the operator.", "action-hi-06"]]],
];
export const requirements = [
  ["requirement-hi-01", "harbour-island", "Cross-passages no more than 300 m apart", "NFPA 502, as the owner's fire code adopts it", "Analysis", "≤ 300 m", "240 m", "Met", "", "activity-hi-tunnel-cross-passages, component-hi-tunnel-tube"],
  ["requirement-hi-02", "harbour-island", "Two exit stairs from every tower floor, one pressurized", "OBC 3.2.6 (high buildings)", "Analysis", "2", "2 in T1 and T2; T3 to T5 in design", "Open", "", "component-hi-tower-t3, component-hi-tower-t4, design-package-hi-02"],
];
export const lessons = [
  ["lesson-hi-01", "harbour-island", "Test every joint before the passage is cut", "Cross-passage 7 was cut before the joint's second test; it flooded in February.", "Leak-test each element joint twice, a week apart, before any cross-passage is cut.", "Quality", "Tunnel elements 15 to 18", "issue-hi-01, rfi-hi-01, decision-hi-02"],
  ["lesson-hi-02", "harbour-island", "Check the gangway at low water, not at datum", "The fixed gangway ran 1 in 9 at low water; a pontoon fixed it late.", "Check marine access over the whole water range at concept.", "Design", "harbour-island-renewables (the turbine service dock)", "rfi-hi-06, change-order-hi-01"],
];
export const submittals = [
  ["submittal-hi-01", "harbour-island", "Tube element 15: pour records and the watertightness test", "organization-22", "03 70 00", "2027-04-23", "Under review", "activity-hi-tunnel-casting, inventory-hi-01"],
  ["submittal-hi-02", "harbour-island", "T2 jump form: the level 40 outrigger re-set", "organization-23", "03 11 00", "2027-04-30", "Waiting on design", "rfi-hi-02, action-hi-02"],
  ["submittal-hi-03", "harbour-island", "Turbine erection method statement, jack-up barge", "organization-24", "procedure-03", "2027-08-13", "Not yet due", "activity-hi-turbines-erect, fleet-hi-03"],
  ["submittal-hi-04", "harbour-island", "Membrane cassette shop drawings and the performance guarantee", "", "46 61 00", "2027-02-26", "Approved as noted", "activity-hi-wwtp-membranes, rfi-hi-04"],
  ["submittal-hi-05", "harbour-island", "Gas main: pipe specification and cathodic protection", "", "33 51 00", "2027-07-16", "Not yet due", "activity-hi-gas-main, design-package-hi-03"],
];
export const decisions = [
  ["decision-hi-01", "harbour-island", "T1 occupancy stays 31MAR2028, after the tunnel opens", "Dana Whitfield", "2027-04-14", "Residents need the road and the plant; ferries alone are the fallback, not the plan", "meeting-hi-01, risk-hi-04, activity-hi-t1-occupancy, action-hi-04"],
  ["decision-hi-02", "harbour-island", "A second gasket on elements 15 to 18", "Tomas Lindqvist", "2027-03-05", "One flooded passage is enough; the gasket costs less than a week of the marine crew", "rfi-hi-01, potential-change-hi-01, lesson-hi-01, inventory-hi-01"],
];
export const issues = [
  ["issue-hi-01", "harbour-island", "Cross-passage 7 flooded; three weeks lost on the marine crew", "Tomas Lindqvist", "2027-02-16", "Open", "High", "rfi-hi-01, risk-hi-01, potential-change-hi-01"],
  ["issue-hi-02", "harbour-island", "The turbine supplier's factory slot moved to September", "Jonas Weber", "2027-04-01", "Open", "High", "risk-hi-02, action-hi-03, commitment-hi-03"],
  ["issue-hi-03", "harbour-island", "T1 curtain wall shims over 25 mm on levels 48 to 56", "Aisha Benali", "2027-03-29", "Resolved", "Medium", "rfi-hi-03, punch-hi-03"],
];
export const permits = [
  ["permit-hi-01", "harbour-island", "Navigable waters approval: the tunnel trench and the marine exclusion zone", "", "2025-03-03", "2025-08-15", "2027-12-31", "Issued", "activity-hi-tunnel-tube"],
  ["permit-hi-02", "harbour-island", "Lake permit: monopile driving and the export cable", "", "2027-01-11", "", "", "In review", "rfi-hi-05, risk-hi-03, activity-hi-turbine-foundations"],
  ["permit-hi-03", "harbour-island", "Aerodrome certificate: 1,200 m runway and the helipad", "", "", "", "", "To apply", "activity-hi-airfield-approval, activity-hi-airfield-certify"],
];
