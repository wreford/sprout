// The demonstration data: one fictional portfolio, written so every record has a reason to exist and points at the
// others it touches. Riverside Tower is the project the demo follows; its early works are the site offices modelled in
// Xtrůd (#compound), so the model's components, its schedule, its estimate and its requirements are the same ones
// here. Every name, company and number is invented. The demo is told as of one day, so its ages and lates hold still.
export const TODAY = "2027-04-19";
const R = (keys, rows) => rows.map(r => Object.fromEntries(keys.map((k, i) => [k, r[i]]).filter(([, v]) => v !== undefined && v !== null && v !== "")));
const L = s => s ? s.split(/\s*,\s*/).filter(Boolean) : [];   // links, written "RFI-002, R-201"

// ---------------------------------------------------------------- the portfolio
export const projects = R(["id", "title", "client", "kind", "city", "phase", "budget", "forecast", "start", "finish", "pm", "health", "summary"], [
  ["RVT", "Riverside Tower", "Riverside Tower Ltd.", "24-storey residential tower, 412 suites over a 3-storey podium", "Toronto", "Construction · early works", 186000000, 188400000, "2027-03-15", "2029-11-30", "Priya Raman", "watch", "Site offices up this month; shoring tender awarded; curtain wall in tender."],
  ["NSH", "Northshore 1", "Northshore Energy (fictional)", "300 MW reactor, site preparation and nuclear island", "Lake shore, Ontario", "Planning", 4200000000, 4310000000, "2027-09-01", "2034-06-30", "Helen Brooks", "watch", "Licence to prepare site in review; long-lead forgings out to tender."],
  ["WHS", "Lakeview Warehouse", "Lakeview Logistics", "5-bay steel warehouse, 40 m × 24 m, dock doors", "Waterloo", "Construction", 14800000, 14650000, "2027-04-01", "2027-10-29", "Marc Tremblay", "good", "Slab poured; steel delivered late, recovered with a second fabricator."],
  ["FPX", "Sunfield Fourplex", "Sunfield Homes", "Four passive-house homes in one block", "Guelph", "Closeout", 1340000, 1362000, "2027-03-01", "2027-05-21", "Luc Gagnon", "good", "Substantially complete; 14 deficiencies open."],
  ["PRK", "Pipe Rack Module PR-12", "Eastern Process Ltd.", "Steam line module with gate valve V-102, shop-fabricated", "Sarnia", "Fabrication", 3100000, 3290000, "2027-02-01", "2027-08-27", "Omar Haddad", "bad", "Valve V-102 delivery slipped 5 weeks; module ship date at risk."],
]);
export const milestones = R(["id", "project", "title", "date", "done"], [
  ["MS-RVT-1", "RVT", "Site offices open", "2027-05-03"], ["MS-RVT-2", "RVT", "Shoring complete", "2027-08-27"], ["MS-RVT-3", "RVT", "Podium top", "2028-03-31"],
  ["MS-RVT-4", "RVT", "Tower top-out", "2028-12-15"], ["MS-RVT-5", "RVT", "Enclosed", "2029-04-30"], ["MS-RVT-6", "RVT", "Substantial completion", "2029-11-30"],
  ["MS-NSH-1", "NSH", "Licence to prepare site", "2027-08-15"], ["MS-NSH-2", "NSH", "First nuclear concrete", "2029-05-01"], ["MS-NSH-3", "NSH", "Fuel load", "2033-11-01"],
  ["MS-WHS-1", "WHS", "Dried in", "2027-09-30"], ["MS-WHS-2", "WHS", "Handover", "2027-10-29"],
  ["MS-FPX-1", "FPX", "Substantial completion", "2027-04-30", true], ["MS-FPX-2", "FPX", "Deficiencies closed", "2027-05-21"],
  ["MS-PRK-1", "PRK", "Valve V-102 on site", "2027-06-18"], ["MS-PRK-2", "PRK", "Module ships", "2027-08-27"],
]);

// ---------------------------------------------------------------- people and organizations (the CRM)
export const orgs = R(["id", "name", "type", "city", "relationship", "owner", "notes"], [
  ["ORG-01", "Riverside Tower Ltd.", "Client", "Toronto", "Active client", "Helen Brooks", "Owner of Riverside Tower; monthly OAC meetings."],
  ["ORG-02", "Halden Architects", "Consultant", "Toronto", "Design team", "Priya Raman", "Architect of record, Riverside Tower."],
  ["ORG-03", "Marrow Structural", "Consultant", "Toronto", "Design team", "Priya Raman", "Structural engineer of record; also temporary works for the site offices."],
  ["ORG-04", "Brightline Mechanical", "Subcontractor", "Mississauga", "Preferred", "Nadia Petrov", "Mechanical, letter of intent for the tower."],
  ["ORG-05", "Northgate Steel", "Supplier", "Hamilton", "Approved", "Omar Haddad", "Structural steel; second fabricator for Lakeview."],
  ["ORG-06", "Arcbridge Rentals", "Supplier", "Vaughan", "Approved", "Omar Haddad", "Site trailers, washroom units, portable toilets."],
  ["ORG-07", "Talon Crane", "Subcontractor", "Concord", "Approved", "Sam Okoro", "Mobile cranes with operators; lift plans."],
  ["ORG-08", "Keel Shoring", "Subcontractor", "Toronto", "Approved", "Marc Tremblay", "Shoring and tiebacks, awarded for Riverside Tower."],
  ["ORG-09", "City building department", "Authority", "Toronto", "Authority having jurisdiction", "Priya Raman", "Permits and inspections."],
  ["ORG-10", "Local hydro utility", "Utility", "Toronto", "Utility", "Jen Walsh", "Owns the 27.6 kV line on the north edge."],
  ["ORG-11", "Eastern Process Ltd.", "Client", "Sarnia", "Active client", "Omar Haddad", "Pipe rack modules."],
  ["ORG-12", "Sunfield Homes", "Client", "Guelph", "Active client", "Luc Gagnon", "Fourplex developer; two more blocks planned."],
  ["ORG-13", "Harbourfront School Board", "Prospect", "Toronto", "Prospect", "Helen Brooks", "New 3-storey school; prequalification open."],
  ["ORG-14", "Cedar Valley Health", "Prospect", "Barrie", "Prospect", "Helen Brooks", "Parking structure and clinic."],
  ["ORG-15", "Lakeview Logistics", "Client", "Waterloo", "Active client", "Marc Tremblay", "Lakeview Warehouse; expansion awarded."],
]);
export const contacts = R(["id", "name", "org", "role", "email", "phone", "last"], [
  ["CON-01", "Daniel Kim", "ORG-01", "Owner's representative", "d.kim@example.com", "416-555-0101", "2027-04-14"],
  ["CON-02", "Aiko Tanaka", "ORG-02", "Project architect", "a.tanaka@example.com", "416-555-0102", "2027-04-16"],
  ["CON-03", "Rui Costa", "ORG-03", "Engineer of record", "r.costa@example.com", "416-555-0103", "2027-04-16"],
  ["CON-04", "Hannah Lee", "ORG-04", "Project manager", "h.lee@example.com", "905-555-0104", "2027-04-09"],
  ["CON-05", "Victor Silva", "ORG-05", "Sales", "v.silva@example.com", "905-555-0105", "2027-04-02"],
  ["CON-06", "Erin Walsh", "ORG-06", "Account manager", "e.walsh@example.com", "905-555-0106", "2027-04-15"],
  ["CON-07", "Ben Morrow", "ORG-07", "Lift engineer", "b.morrow@example.com", "905-555-0107", "2027-04-12"],
  ["CON-08", "Lina Haddad", "ORG-08", "Project manager", "l.haddad@example.com", "416-555-0108", "2027-04-13"],
  ["CON-09", "Plans examiner", "ORG-09", "Plans examiner", "permits@example.com", "416-555-0109", "2027-03-22"],
  ["CON-10", "Utility planner", "ORG-10", "Distribution planner", "utility@example.com", "416-555-0110", "2027-04-05"],
  ["CON-11", "Grace Mensah", "ORG-12", "Development manager", "g.mensah@example.com", "519-555-0111", "2027-04-08"],
  ["CON-12", "Facilities director", "ORG-13", "Facilities director", "facilities@example.com", "416-555-0112", "2027-03-30"],
]);
export const opportunities = R(["id", "title", "org", "stage", "value", "chance", "close", "owner", "next"], [
  ["OPP-01", "Harbourfront school, 3 storeys", "ORG-13", "Prequalification", 38000000, 0.25, "2027-07-15", "Helen Brooks", "Submit prequalification by May 7"],
  ["OPP-02", "Cedar Valley parking and clinic", "ORG-14", "Lead", 22000000, 0.1, "2027-10-01", "Helen Brooks", "Site visit"],
  ["OPP-03", "Sunfield blocks 2 and 3", "ORG-12", "Proposal", 2900000, 0.6, "2027-06-01", "Luc Gagnon", "Price with lessons from block 1"],
  ["OPP-04", "Pipe rack modules PR-13 to PR-16", "ORG-11", "Negotiation", 11800000, 0.7, "2027-05-28", "Omar Haddad", "Agree valve supply terms"],
  ["OPP-05", "Riverside Tower phase 2", "ORG-01", "Lead", 140000000, 0.3, "2028-06-01", "Helen Brooks", "Keep phase 1 on time"],
  ["OPP-06", "Lakeview warehouse expansion", "ORG-15", "Won", 6400000, 1, "2027-03-31", "Marc Tremblay", "Kick-off with the steel lessons"],
]);
export const interactions = R(["id", "on", "org", "contact", "kind", "by", "summary", "links"], [
  ["INT-01", "2027-04-14", "ORG-01", "CON-01", "Meeting", "Priya Raman", "OAC #12: the owner asked for a compound walk on May 3.", "MTG-12"],
  ["INT-02", "2027-04-15", "ORG-06", "CON-06", "Call", "Omar Haddad", "Trailers confirmed for April 16; a second yard on standby.", "COM-01, RSK-01"],
  ["INT-03", "2027-04-16", "ORG-03", "CON-03", "Email", "Priya Raman", "Asked for the stair redesign at 180 mm risers.", "RFI-002"],
  ["INT-04", "2027-04-12", "ORG-07", "CON-07", "Site visit", "Sam Okoro", "Walked the lift; line voltage to confirm with the utility.", "RFI-005"],
  ["INT-05", "2027-04-08", "ORG-12", "CON-11", "Meeting", "Luc Gagnon", "Blocks 2 and 3: wants the block 1 lessons priced in.", "OPP-03, LL-03"],
]);

// ---------------------------------------------------------------- the work breakdown: WBS with AWP's hierarchy
// Level 1 the project, level 2 the elements of the work (aligned with UniFormat II's major groups), then Advanced Work
// Packaging: construction work areas (CWA), each split into construction work packages (CWP, one discipline's scope in
// one area), fed by engineering work packages (EWP) and procurement work packages (PWP), and executed as installation
// work packages (IWP, one crew's week or two), released to the field only when their constraints are cleared.
export const wbs = R(["id", "parent", "name", "type", "discipline", "owner", "budget", "status", "seq", "notes"], [
  ["RVT", "", "Riverside Tower", "Project", "", "Priya Raman", 186000000, "Construction"],
  ["RVT.1", "RVT", "Project management and general conditions", "WBS", "PM", "Priya Raman", 11200000, "In progress"],
  ["RVT.2", "RVT", "Early works and site establishment", "WBS", "Civil", "Marc Tremblay", 410000, "In progress"],
  ["CWA-00", "RVT.2", "Site compound", "CWA", "", "Marc Tremblay", 410000, "In progress", 1, "First on the path of construction; frees the north half of the lot for laydown."],
  ["CWP-00.1", "CWA-00", "Compound civil: pad, cribbing, hoarding", "CWP", "Civil", "Marc Tremblay", 82000, "In progress", 1],
  ["CWP-00.2", "CWA-00", "Temporary facilities: offices, welfare, stair and ramp", "CWP", "Temporary works", "Luc Gagnon", 246000, "Released", 2],
  ["CWP-00.3", "CWA-00", "Temporary services: power and propane", "CWP", "Electrical", "Jen Walsh", 82000, "Planned", 3],
  ["EWP-00-C01", "CWP-00.1", "Compound layout and civil design", "EWP", "Civil", "Rui Costa", 0, "Issued for construction"],
  ["EWP-00-S01", "CWP-00.2", "Stair, landing and ramp: temporary works design", "EWP", "Structural", "Rui Costa", 0, "In revision", null, "Rev B for the 180 mm riser and the 1070 mm guard."],
  ["EWP-00-E01", "CWP-00.3", "Temporary power design", "EWP", "Electrical", "Jen Walsh", 0, "Issued for construction"],
  ["PWP-00-01", "CWP-00.2", "Trailer and welfare rentals", "PWP", "Procurement", "Omar Haddad", 0, "Delivered"],
  ["PWP-00-02", "CWP-00.2", "Crane and lift plan", "PWP", "Procurement", "Sam Okoro", 0, "Booked"],
  ["PWP-00-03", "CWP-00.2", "Stair and ramp fabrication", "PWP", "Procurement", "Omar Haddad", 0, "On hold", null, "Held for EWP-00-S01 rev B."],
  ["IWP-00.1.01", "CWP-00.1", "Survey, strip and proof-roll", "IWP", "Civil", "Marc Tremblay", 3744, "Complete"],
  ["IWP-00.1.02", "CWP-00.1", "Gravel pad and cribbing", "IWP", "Civil", "Marc Tremblay", 50804, "Complete"],
  ["IWP-00.1.03", "CWP-00.1", "Hoarding and gate", "IWP", "Civil", "Marc Tremblay", 19974, "In progress"],
  ["IWP-00.2.01", "CWP-00.2", "Set the lower office", "IWP", "Rigging", "Sam Okoro", 33850, "Released"],
  ["IWP-00.2.02", "CWP-00.2", "Set the upper office", "IWP", "Rigging", "Sam Okoro", 26450, "Released"],
  ["IWP-00.2.03", "CWP-00.2", "Washroom trailer and portable toilets", "IWP", "Civil", "Marc Tremblay", 63934, "In progress"],
  ["IWP-00.2.04", "CWP-00.2", "Stair, landing and ramp", "IWP", "Carpentry", "Luc Gagnon", 46020, "Constrained", null, "Constraint: EWP-00-S01 rev B, PWP-00-03."],
  ["IWP-00.3.01", "CWP-00.3", "Temporary power and propane", "IWP", "Electrical", "Jen Walsh", 9682, "Planned"],
  ["RVT.3", "RVT", "Substructure", "WBS", "Structural", "Marc Tremblay", 24600000, "Planned"],
  ["CWA-01", "RVT.3", "Below grade", "CWA", "", "Marc Tremblay", 24600000, "Planned", 2],
  ["CWP-01.1", "CWA-01", "Shoring and excavation", "CWP", "Civil", "Marc Tremblay", 11000000, "Planned", 1],
  ["CWP-01.2", "CWA-01", "Foundations and below-grade concrete", "CWP", "Structural", "Marc Tremblay", 13600000, "Planned", 2],
  ["EWP-01-S01", "CWP-01.1", "Shoring and tiebacks", "EWP", "Structural", "Rui Costa", 0, "Issued for construction"],
  ["EWP-01-S02", "CWP-01.2", "Foundations and core walls", "EWP", "Structural", "Rui Costa", 0, "Issued for review"],
  ["RVT.4", "RVT", "Superstructure", "WBS", "Structural", "Marc Tremblay", 61800000, "Planned"],
  ["CWA-02", "RVT.4", "Podium, levels 1 to 3", "CWA", "", "Marc Tremblay", 14200000, "Planned", 3],
  ["CWA-03", "RVT.4", "Tower, levels 4 to 24", "CWA", "", "Marc Tremblay", 47600000, "Planned", 4],
  ["CWP-02.1", "CWA-02", "Podium concrete and transfer slab", "CWP", "Structural", "Marc Tremblay", 14200000, "Planned", 1],
  ["CWP-03.1", "CWA-03", "Tower concrete, a floor every six days", "CWP", "Structural", "Marc Tremblay", 41900000, "Planned", 1],
  ["CWP-03.2", "CWA-03", "Post-tensioning", "CWP", "Structural", "Marc Tremblay", 5700000, "Planned", 2],
  ["RVT.5", "RVT", "Exterior enclosure", "WBS", "Envelope", "Aiko Tanaka", 31400000, "In tender"],
  ["CWP-03.3", "RVT.5", "Window wall and curtain wall", "CWP", "Envelope", "Aiko Tanaka", 31400000, "In tender", 3],
  ["EWP-03-A01", "CWP-03.3", "Window wall performance specification", "EWP", "Architectural", "Aiko Tanaka", 0, "Issued for tender"],
  ["RVT.6", "RVT", "Services: mechanical, plumbing, electrical", "WBS", "MEP", "Nadia Petrov", 38900000, "Letter of intent"],
  ["RVT.7", "RVT", "Interiors and finishes", "WBS", "Architectural", "Aiko Tanaka", 13600000, "Planned"],
  ["RVT.8", "RVT", "Site works and landscaping", "WBS", "Civil", "Marc Tremblay", 2100000, "Planned"],
  ["RVT.9", "RVT", "Commissioning, turnover and closeout", "WBS", "Commissioning", "Priya Raman", 1990000, "Planned"],
]);

// ---------------------------------------------------------------- the schedule (Riverside Tower) and the model (6D)
export const activities = R(["id", "project", "name", "wbs", "start", "finish", "pct", "crew", "size", "float", "critical", "owner", "xtrud"], [
  ["A-permit", "RVT", "Temporary building permit", "CWA-00", "2027-03-26", "2027-03-26", 100, "", 0, 0, false, "Priya Raman", "site-permit"],
  ["A-survey", "RVT", "Survey, strip and proof-roll", "IWP-00.1.01", "2027-04-01", "2027-04-05", 100, "site crew", 3, 0, true, "Marc Tremblay", "survey"],
  ["A-pad", "RVT", "Gravel pad", "IWP-00.1.02", "2027-04-06", "2027-04-13", 100, "site crew", 6, 0, true, "Marc Tremblay", "pad-works"],
  ["A-cribs", "RVT", "Cribbing", "IWP-00.1.02", "2027-04-14", "2027-04-15", 100, "site crew", 4, 3, false, "Marc Tremblay", "cribs-set"],
  ["A-fence", "RVT", "Hoarding and gate", "IWP-00.1.03", "2027-04-14", "2027-04-19", 80, "site crew", 4, 8, false, "Marc Tremblay", "fence-up"],
  ["A-welfare", "RVT", "Washroom trailer and toilets", "IWP-00.2.03", "2027-04-19", "2027-04-20", 20, "site crew", 3, 3, false, "Marc Tremblay", "welfare-in"],
  ["A-lower", "RVT", "Set the lower office", "IWP-00.2.01", "2027-04-21", "2027-04-21", 0, "riggers", 5, 0, true, "Sam Okoro", "set-lower"],
  ["A-upper", "RVT", "Set the upper office", "IWP-00.2.02", "2027-04-22", "2027-04-22", 0, "riggers", 5, 0, true, "Sam Okoro", "set-upper"],
  ["A-stair", "RVT", "Stair, landing and ramp", "IWP-00.2.04", "2027-04-23", "2027-04-29", 0, "carpenters", 4, 0, true, "Luc Gagnon", "stair-and-ramp"],
  ["A-power", "RVT", "Temporary power and propane", "IWP-00.3.01", "2027-04-23", "2027-04-28", 0, "electricians", 2, 1, false, "Jen Walsh", "power-up"],
  ["A-inspect", "RVT", "Compound inspected", "CWA-00", "2027-04-30", "2027-04-30", 0, "", 0, 0, true, "Marc Tremblay", "inspected"],
  ["A-open", "RVT", "Site offices open", "CWA-00", "2027-05-03", "2027-05-03", 0, "", 0, 0, true, "Priya Raman", "compound-open"],
  ["A-shoring", "RVT", "Shoring and tiebacks", "CWP-01.1", "2027-05-10", "2027-08-27", 0, "shoring crew", 9, 0, true, "Marc Tremblay"],
  ["A-excavate", "RVT", "Bulk excavation", "CWP-01.1", "2027-06-07", "2027-09-24", 0, "excavation crew", 7, 0, true, "Marc Tremblay"],
  ["A-found", "RVT", "Foundations and core walls", "CWP-01.2", "2027-09-27", "2028-01-28", 0, "concrete crew", 22, 0, true, "Marc Tremblay"],
  ["A-podium", "RVT", "Podium concrete and transfer slab", "CWP-02.1", "2028-01-31", "2028-03-31", 0, "concrete crew", 28, 0, true, "Marc Tremblay"],
  ["A-tower", "RVT", "Tower floors 4 to 24", "CWP-03.1", "2028-04-03", "2028-12-15", 0, "concrete crew", 34, 0, true, "Marc Tremblay"],
  ["A-envelope", "RVT", "Window wall", "CWP-03.3", "2028-07-03", "2029-04-30", 0, "glaziers", 18, 15, false, "Aiko Tanaka"],
]);
// the site offices, component by component, as Xtrůd's model has them (#compound): 3D (the component), 4D (the activity
// that installs it), 5D (what it costs, from the model's own estimate); its 6D is the rest of the project about it, the
// records that link to it. The lifecycle fields (who looks after it, service, carbon, at the end) are kept as plain data.
export const components = R(["id", "name", "part", "ifc", "wbs", "activity", "cost", "tag", "maintainer", "until", "service", "carbon", "end"], [
  ["M-PAD", "Gravel Pad<1>", "Gravel Pad", "IfcSlab", "IWP-00.1.02", "A-pad", 23744, "", "Site super", "2028-10-31", "Weekly walk, grade after rain", 18200, "Reused as the laydown base"],
  ["M-CRIBS", "Cribbing<1>", "Cribbing", "IfcFooting", "IWP-00.1.02", "A-cribs", 780, "", "Site super", "2028-10-31", "Monthly level check", 410, "Timber reused"],
  ["M-LOWER", "Lower Office<1>", "Lower Office", "IfcBuildingElementProxy", "IWP-00.2.01", "A-lower", 20700, "TR-101", "Arcbridge Rentals", "2028-10-31", "Rental: monthly inspection", 9800, "Returned to the yard"],
  ["M-UPPER", "Upper Office<1>", "Upper Office", "IfcBuildingElementProxy", "IWP-00.2.02", "A-upper", 20700, "TR-102", "Arcbridge Rentals", "2028-10-31", "Rental: monthly inspection", 9800, "Returned to the yard"],
  ["M-WASH", "Washroom Trailer<1>", "Washroom Trailer", "IfcBuildingElementProxy", "IWP-00.2.03", "A-welfare", 43200, "TR-103", "Arcbridge Rentals", "2028-10-31", "Pumped out twice weekly", 6100, "Returned to the yard"],
  ["M-JOHNS", "Portable Toilet<1>", "Portable Toilet ×4", "IfcSanitaryTerminal", "IWP-00.2.03", "A-welfare", 15840, "PT-1 to PT-4", "Arcbridge Rentals", "2028-10-31", "Serviced weekly", 1200, "Returned"],
  ["M-STAIR", "Stair and Landing<1>", "Stair and Landing", "IfcStair", "IWP-00.2.04", "A-stair", 14500, "ST-1", "Site super", "2028-10-31", "Weekly guard check", 2900, "Steel recycled"],
  ["M-RAMP", "Ramp<1>", "Ramp", "IfcSlab", "IWP-00.2.04", "A-stair", 16800, "RP-1", "Site super", "2028-10-31", "Weekly, salt in winter", 3400, "Reused on phase 2"],
  ["M-FENCE", "Hoarding<1>", "Hoarding", "IfcRailing", "IWP-00.1.03", "A-fence", 9735, "", "Site super", "2028-10-31", "Weekly walk", 4100, "Panels reused"],
  ["M-GATE", "Gate<1>", "Gate", "IfcDoor", "IWP-00.1.03", "A-fence", 2400, "G-1", "Site super", "2028-10-31", "Hinges greased monthly", 300, "Reused"],
  ["M-TANK", "Propane Tank<1>", "Propane Tank", "IfcTank", "IWP-00.3.01", "A-power", 1710, "PT-1", "Propane supplier", "2028-04-30", "Exchanged as needed; leak check monthly", 150, "Returned"],
  ["M-EXT", "Fire Extinguisher<1>", "Fire Extinguisher ×3", "IfcBuildingElementProxy", "IWP-00.3.01", "A-power", 420, "FE-1 to FE-3", "Site super", "2028-10-31", "Monthly visual, annual service", 60, "Serviced and kept"],
  ["M-CRANE", "Mobile Crane<1>", "Mobile Crane and Boom", "IfcBuildingElementProxy", "IWP-00.2.01", "A-lower", 7400, "", "Talon Crane", "2027-04-22", "Daily pre-use inspection", 2200, "Leaves site"],
  ["M-LINE", "Overhead Power Line<1>", "Overhead Power Line (the utility's)", "IfcBuildingElementProxy", "", "", 0, "", "Local hydro utility", "", "", 0, ""],
]);

// ---------------------------------------------------------------- the registers
const RFI = ["id", "project", "title", "question", "answer", "discipline", "raised", "to", "on", "due", "status", "court", "cost", "days", "links"];
export const rfis = R(RFI, [
  ["RFI-001", "RVT", "Bearing capacity of the gravel pad at the cribbing", "Can the 300 mm Granular A pad carry the cribs at 75 kPa allowable over the existing fill?", "Yes, if the subgrade is proof-rolled and the Granular A compacted to 98% SPMDD; confirm by plate load tests at four cribs.", "Geotechnical", "Marc Tremblay", "Rui Costa", "2027-03-29", "2027-04-05", "Answered", "Contractor", "No", 0, "R-206, EWP-00-C01, M-PAD, ASM-04, ACT-07"],
  ["RFI-002", "RVT", "Stair risers over 180 mm", "As drawn the stair rises 198 mm a step; OBC 3.4.6.8 allows 180. Redesign for 24 risers, or justify?", "", "Structural", "Luc Gagnon", "Rui Costa", "2027-04-12", "2027-04-21", "Open", "Designer", "Yes", 2, "R-201, EWP-00-S01, M-STAIR, ACT-01, PCO-02"],
  ["RFI-003", "RVT", "Which guard height governs on the landing", "O. Reg. 213/91 accepts 0.9 to 1.1 m; the OBC asks for 1070 mm over a 1.8 m drop. Which governs for a two-year temporary structure?", "Design to the stricter: 1070 mm. Revise in EWP-00-S01 rev B.", "Structural", "Luc Gagnon", "Rui Costa", "2027-04-12", "2027-04-16", "Answered", "Contractor", "Yes", 0, "R-203, R-103, R-104, EWP-00-S01, ACT-02"],
  ["RFI-004", "RVT", "Ramp length for 1 in 15 within the pad", "At 1 in 15 the ramp needs 16.5 m; the pad allows 12 m. Switchback ramp, or a platform lift?", "", "Architectural", "Priya Raman", "Aiko Tanaka", "2027-04-13", "2027-04-20", "Open", "Designer", "Yes", 3, "R-301, M-RAMP, ACT-03, PCO-02, DEC-04"],
  ["RFI-005", "RVT", "Voltage of the overhead line on the north edge", "Confirm the line's voltage so the crane's limit of approach can be set.", "27.6 kV: the 3 m limit of O. Reg. 213/91 s.188 applies.", "Electrical", "Sam Okoro", "Utility planner", "2027-04-05", "2027-04-09", "Closed", "—", "No", 0, "R-105, M-LINE, ASM-03, SOP-04"],
  ["RFI-006", "RVT", "Tie-downs for the stacked offices", "Anchor pattern and capacity for the stacked units under the site's design wind.", "", "Structural", "Marc Tremblay", "Rui Costa", "2027-04-14", "2027-04-23", "Open", "Designer", "TBD", 0, "R-205, M-UPPER, M-LOWER, RSK-02"],
  ["RFI-007", "RVT", "Tiebacks under the neighbour's lot", "Two rows of tiebacks run 4 m under the east neighbour. Encroachment agreement, or rakers?", "", "Structural", "Marc Tremblay", "Rui Costa", "2027-04-07", "2027-04-21", "Open", "Owner", "Yes", 15, "EWP-01-S01, CWP-01.1, RSK-03, PCO-03, A-shoring"],
  ["RFI-008", "RVT", "Rebar congestion at the core wall coupling beams", "Diagonal bars clash with the vertical bars at levels 1 to 3. Mechanical couplers acceptable?", "", "Structural", "Marc Tremblay", "Rui Costa", "2027-04-16", "2027-04-30", "Draft", "Contractor", "TBD", 0, "EWP-01-S02, CWP-01.2"],
  ["RFI-009", "RVT", "Transfer slab thickness at grid C", "Drawings show 900 and 1100 mm in different views.", "1100 mm throughout; drawing S-302 to be revised.", "Structural", "Marc Tremblay", "Rui Costa", "2027-03-31", "2027-04-07", "Closed", "—", "No", 0, "CWP-02.1"],
  ["RFI-010", "RVT", "Window wall embed spacing at the slab edges", "Embeds at 1500 mm or 1200 mm? The specification and the drawings disagree.", "", "Architectural", "Nadia Petrov", "Aiko Tanaka", "2027-04-09", "2027-04-23", "Open", "Designer", "TBD", 0, "EWP-03-A01, CWP-03.3, SUB-07"],
  ["RFI-011", "RVT", "Size of the temporary power service", "100 A or 200 A for the compound?", "200 A, to allow the tower crane's site power later.", "Electrical", "Jen Walsh", "Rui Costa", "2027-03-25", "2027-04-01", "Closed", "—", "No", 0, "EWP-00-E01, CWP-00.3"],
  ["RFI-012", "RVT", "Accessible stall in the washroom trailer", "Does the rental unit's stall meet OBC 3.8.2.3?", "Yes: 1500 mm turning circle, grab bars, door swings out.", "Architectural", "Marc Tremblay", "Aiko Tanaka", "2027-03-30", "2027-04-06", "Closed", "—", "No", 0, "R-303, M-WASH"],
  ["RFI-013", "WHS", "Second fabricator's steel grade", "Northgate proposes 350W in place of 345WM. Acceptable?", "Acceptable; mill certificates required.", "Structural", "Marc Tremblay", "Rui Costa", "2027-05-12", "2027-05-17", "Closed", "—", "No", 0, "LL-01"],
  ["RFI-014", "PRK", "Valve V-102 alternate supplier", "The specified valve is 5 weeks late. Is an equivalent from a second supplier acceptable?", "", "Mechanical", "Omar Haddad", "Client engineer", "2027-04-06", "2027-04-16", "Open", "Owner", "Yes", 25, "RSK-09, ISS-03"],
]);
export const assumptions = R(["id", "project", "title", "basis", "owner", "made", "verify", "status", "ifwrong", "links"], [
  ["ASM-01", "RVT", "The tower's peak crew is 140 workers on a shift", "The tower plan's resource histogram, March 2028", "Tom Becker", "2027-02-10", "2027-05-15", "Open", "At 160 workers the site needs 10 toilets, not 9; welfare trailer space doubles.", "R-101, ACT-04"],
  ["ASM-02", "RVT", "The compound stays 18 months", "Tower enclosed in month 19; offices move into the podium", "Priya Raman", "2027-02-10", "2027-10-01", "Open", "Each extra month adds about $6,800 in rentals.", "COM-01, COM-02"],
  ["ASM-03", "RVT", "The north line is 27.6 kV", "Utility records", "Sam Okoro", "2027-03-20", "2027-04-09", "Validated", "A higher voltage needs 4.5 m clearance and a new lift plan.", "RFI-005, R-105"],
  ["ASM-04", "RVT", "The subgrade's CBR is 5 or more", "Geotechnical report GR-02, borehole BH-3", "Rui Costa", "2027-03-01", "2027-04-26", "Open", "A weaker subgrade needs a thicker pad or a geogrid.", "RFI-001, R-206"],
  ["ASM-05", "RVT", "Steel prices rise 3% a year", "Supplier quotes and the published index", "Nadia Petrov", "2027-01-15", "2027-07-01", "Open", "At 8% the contingency for steel is short by $410,000.", "RSK-06"],
  ["ASM-06", "RVT", "A 60-tonne crane on two weeks' notice", "Talon Crane's availability letter", "Sam Okoro", "2027-03-10", "2027-04-06", "Validated", "", "COM-03"],
  ["ASM-07", "RVT", "Labour rates hold through 2027", "The local agreement to April 2028", "Nadia Petrov", "2027-01-15", "2027-12-31", "Open", "", ""],
  ["ASM-08", "RVT", "The stacked offices are a temporary building", "Pre-application meeting with the plans examiner", "Priya Raman", "2027-02-20", "2027-03-26", "Validated", "", "PER-01"],
  ["ASM-09", "RVT", "A tower floor every six days", "Benchmarks from two comparable towers", "Tom Becker", "2027-02-10", "2028-04-30", "Open", "At eight days the top-out slips 6 weeks.", "A-tower, RSK-07"],
  ["ASM-10", "NSH", "Forgings in 30 months from order", "Two vendor responses", "Helen Brooks", "2026-11-01", "2027-06-30", "Open", "The critical path moves to the reactor vessel.", "RSK-10"],
]);
export const commitments = R(["id", "project", "title", "vendor", "kind", "wbs", "budget", "value", "invoiced", "status", "awarded", "links"], [
  ["COM-01", "RVT", "Site trailers: two offices and a washroom unit, 18 months", "ORG-06", "Rental", "CWP-00.2", 112000, 104900, 12400, "Committed", "2027-03-30", "PWP-00-01, M-LOWER, M-UPPER, M-WASH"],
  ["COM-02", "RVT", "Portable toilets, four, serviced weekly", "ORG-06", "Rental", "CWP-00.2", 16000, 15840, 880, "Committed", "2027-03-30", "M-JOHNS, R-101"],
  ["COM-03", "RVT", "Mobile crane, 60 t, two days with operator", "ORG-07", "Purchase order", "CWP-00.2", 9000, 7400, 0, "Committed", "2027-04-06", "PWP-00-02, M-CRANE"],
  ["COM-04", "RVT", "Stair, landing and ramp fabrication", "ORG-05", "Purchase order", "CWP-00.2", 31300, 31300, 0, "On hold", "2027-04-02", "PWP-00-03, M-STAIR, M-RAMP, PCO-02"],
  ["COM-05", "RVT", "Gravel pad and site grading", "ORG-08", "Subcontract", "CWP-00.1", 52000, 49800, 41300, "Committed", "2027-03-25", "M-PAD"],
  ["COM-06", "RVT", "Temporary power", "ORG-04", "Subcontract", "CWP-00.3", 30000, 28400, 0, "Committed", "2027-04-08", "EWP-00-E01"],
  ["COM-07", "RVT", "Shoring and tiebacks", "ORG-08", "Subcontract", "CWP-01.1", 6400000, 6180000, 0, "Committed", "2027-04-01", "EWP-01-S01, RFI-007, PCO-03"],
  ["COM-08", "RVT", "Mechanical: letter of intent", "ORG-04", "Letter of intent", "RVT.6", 24800000, 24100000, 0, "Pending", "", ""],
  ["COM-09", "RVT", "Window wall", "", "Tender", "CWP-03.3", 31400000, 0, 0, "In tender", "", "EWP-03-A01, RSK-05"],
  ["COM-10", "WHS", "Structural steel, second fabricator", "ORG-05", "Purchase order", "", 1180000, 1226000, 980000, "Committed", "2027-05-10", "LL-01"],
  ["COM-11", "PRK", "Gate valve V-102", "", "Purchase order", "", 84000, 84000, 0, "Late", "2027-02-20", "RSK-09, RFI-014"],
]);
export const actions = R(["id", "project", "title", "owner", "due", "status", "from", "links"], [
  ["ACT-01", "RVT", "R-201: redesign the stair for a 180 mm rise, or explain why not", "Luc Gagnon", "2027-04-09", "Open", "MTG-13", "R-201, RFI-002, M-STAIR"],
  ["ACT-02", "RVT", "R-203: raise the landing's guard to 1070 mm", "Luc Gagnon", "2027-04-09", "Open", "MTG-13", "R-203, RFI-003, M-STAIR"],
  ["ACT-03", "RVT", "R-301: lengthen the ramp or add a lift: it needs 16.5 m at 1 in 15", "Priya Raman", "2027-04-16", "Open", "MTG-13", "R-301, RFI-004, M-RAMP"],
  ["ACT-04", "RVT", "R-101: a ninth toilet for the peak, or confirm the tower's crew", "Marc Tremblay", "2027-04-23", "Open", "MTG-13", "R-101, ASM-01, PCO-01"],
  ["ACT-05", "RVT", "Issue the lift plan for the upper office, with the line's limit of approach marked", "Sam Okoro", "2027-04-20", "Open", "MTG-14", "R-105, SOP-03, SOP-04, A-upper"],
  ["ACT-06", "RVT", "Spotter and goal posts on the north edge before the crane arrives", "Grace Mensah", "2027-04-20", "Open", "MTG-14", "SOP-04, SAF-03"],
  ["ACT-07", "RVT", "Plate load tests at four cribs", "Marc Tremblay", "2027-04-26", "Open", "RFI-001", "RFI-001, R-206, ASM-04"],
  ["ACT-08", "RVT", "Get the neighbour's encroachment agreement signed", "Daniel Kim", "2027-04-30", "Open", "MTG-12", "RFI-007, RSK-03"],
  ["ACT-09", "RVT", "Send the window wall tender addendum on embeds", "Aiko Tanaka", "2027-04-23", "Open", "MTG-12", "RFI-010, COM-09"],
  ["ACT-10", "RVT", "Book the compound walk with the owner for May 3", "Priya Raman", "2027-04-26", "Done", "MTG-12", "A-open"],
  ["ACT-11", "RVT", "Post the fire safety plan and muster point", "Grace Mensah", "2027-04-28", "Done", "MTG-14", "R-405"],
  ["ACT-12", "RVT", "Inspect the panel's working space when power is on", "Jen Walsh", "2027-04-28", "Open", "MTG-13", "R-406"],
  ["ACT-13", "PRK", "Approve an alternate source for V-102", "Omar Haddad", "2027-04-16", "Open", "MTG-11", "RFI-014, RSK-09"],
  ["ACT-14", "FPX", "Close the 14 deficiencies", "Luc Gagnon", "2027-05-14", "Open", "", "PUN-01, PUN-02"],
]);
export const meetings = R(["id", "project", "title", "kind", "on", "chair", "attendees", "status", "items"], [
  ["MTG-11", "PRK", "Pipe rack weekly #9", "Project", "2027-04-08", "Omar Haddad", "Omar Haddad, client engineer, Northgate Steel", "Issued", [["Info", "Valve V-102 is five weeks late at the supplier.", "COM-11"], ["Action", "Approve an alternate source for V-102.", "ACT-13"], ["Info", "Module ship date at risk; float now 2 weeks.", "MS-PRK-2, RSK-09"]]],
  ["MTG-12", "RVT", "Owner-architect-contractor meeting #12", "OAC", "2027-04-14", "Priya Raman", "Daniel Kim, Aiko Tanaka, Rui Costa, Priya Raman, Nadia Petrov", "Issued", [["Info", "Site offices on track to open May 3.", "A-open"], ["Decision", "Shoring stays as designed if the encroachment agreement is signed by April 30; rakers otherwise.", "DEC-03"], ["Action", "Neighbour's encroachment agreement.", "ACT-08"], ["Action", "Window wall tender addendum on embeds.", "ACT-09"], ["Action", "Book the compound walk with the owner.", "ACT-10"]]],
  ["MTG-13", "RVT", "Design review: the compound against its requirements", "Design review", "2027-04-07", "Priya Raman", "Priya Raman, Rui Costa, Aiko Tanaka, Marc Tremblay, Luc Gagnon", "Issued", [["Info", "Four requirements not met as drawn: R-101, R-201, R-203, R-301. The model flags them; none is fixed until we decide.", "R-101, R-201, R-203, R-301"], ["Action", "Stair at 180 mm risers.", "ACT-01"], ["Action", "Guard to 1070 mm.", "ACT-02"], ["Action", "Ramp: length or a lift.", "ACT-03"], ["Action", "A ninth toilet, or confirm the crew.", "ACT-04"], ["Action", "Panel working space once power is on.", "ACT-12"]]],
  ["MTG-14", "RVT", "Safety committee, April", "Safety", "2027-04-15", "Grace Mensah", "Grace Mensah, Sam Okoro, Marc Tremblay, worker reps", "Issued", [["Info", "The crane will work 3 m from a live 27.6 kV line; limiter at 32° of luff.", "R-105, SOP-04"], ["Action", "Lift plan with the limit of approach.", "ACT-05"], ["Action", "Spotter and goal posts on the north edge.", "ACT-06"], ["Action", "Post the fire safety plan.", "ACT-11"], ["Info", "One near miss: an unsecured gate swung in the wind.", "SAF-02"]]],
  ["MTG-15", "RVT", "Pull plan: site offices to open", "Planning", "2027-04-19", "Priya Raman", "Trades in the planning room", "Draft", [["Info", "Pulled from May 3 back to today in the planning room; 9 commitments made.", "A-open"], ["Decision", "The stair waits for EWP-00-S01 rev B; the ramp starts on the platform.", "DEC-04"]]],
]);
export const requirements = R(["id", "project", "title", "source", "verify", "need", "have", "status", "from", "links"], [
  ["N-1", "RVT", "Everyone on site goes home safe", "Project charter", "Review", "", "", "Not met", ""],
  ["N-2", "RVT", "Anyone can reach and use the offices", "Project charter", "Review", "", "", "Not met", ""],
  ["N-3", "RVT", "The offices stand up, and people can get out", "Project charter", "Review", "", "", "Not met", ""],
  ["N-4", "RVT", "A secure compound that keeps its hazards apart", "Project charter", "Review", "", "", "Open", ""],
  ["R-101", "RVT", "Toilets for the tower's peak crew", "O. Reg. 213/91 s.29", "Analysis", "9 toilets", "8", "Not met", "N-1", "M-WASH, M-JOHNS, ASM-01, ACT-04"],
  ["R-102", "RVT", "A worker trained in first aid on each shift", "Reg. 1101 s.9", "Analysis", "1", "1", "Met", "N-1"],
  ["R-103", "RVT", "Guardrail at least 0.9 m", "O. Reg. 213/91 s.26.3", "Analysis", "900 mm", "1000 mm", "Met", "N-1", "M-STAIR"],
  ["R-104", "RVT", "Guardrail no higher than 1.1 m", "O. Reg. 213/91 s.26.3", "Analysis", "1100 mm", "1000 mm", "Met", "N-1", "M-STAIR"],
  ["R-105", "RVT", "The crane 3 m clear of the live line", "O. Reg. 213/91 s.188", "Analysis", "3000 mm", "7198 mm at rest", "Met", "N-1", "M-CRANE, M-LINE, RFI-005, SOP-04"],
  ["R-201", "RVT", "Stair risers no higher than 180 mm", "OBC 3.4.6.8", "Analysis", "≤ 180 mm", "198 mm", "Not met", "N-3", "M-STAIR, RFI-002, ACT-01"],
  ["R-202", "RVT", "Treads at least 280 mm", "OBC 3.4.6.8", "Analysis", "280 mm", "280 mm", "Met", "N-3", "M-STAIR"],
  ["R-203", "RVT", "Exterior guard at least 1070 mm", "OBC 3.3.1.18", "Analysis", "1070 mm", "1000 mm", "Not met", "N-3", "M-STAIR, RFI-003, ACT-02"],
  ["R-204", "RVT", "Exits from the upper office", "OBC 3.4.2.1", "Analysis", "1", "1", "Met", "N-3", "M-UPPER"],
  ["R-205", "RVT", "Stacked offices tied down for the wind", "OBC 4.1.7", "Analysis", "", "", "Open", "N-3", "RFI-006, M-UPPER"],
  ["R-206", "RVT", "The pad carries the cribs: 75 kPa", "Geotechnical report GR-02", "Test", "", "", "Open", "N-3", "RFI-001, ACT-07, M-PAD"],
  ["R-301", "RVT", "The ramp no steeper than 1 in 15", "AODA, O. Reg. 191/11 s.80.24", "Analysis", "1 in 15", "1 in 10.9", "Not met", "N-2", "M-RAMP, RFI-004, ACT-03"],
  ["R-302", "RVT", "Doors at least 850 mm clear", "OBC 3.8.3.3", "Analysis", "850 mm", "850 mm", "Met", "N-2"],
  ["R-303", "RVT", "A barrier-free stall in the washroom trailer", "OBC 3.8.2.3", "Inspection", "", "", "Met", "N-2", "RFI-012, M-WASH"],
  ["R-401", "RVT", "An extinguisher at each trailer", "Ontario Fire Code 5.6", "Analysis", "3", "3", "Met", "N-4", "M-EXT"],
  ["R-402", "RVT", "3 m between trailers", "Owner's site standard SS-04", "Analysis", "3000 mm", "5380 mm", "Met", "N-4"],
  ["R-403", "RVT", "Propane 3 m from any trailer", "Owner's site standard SS-04", "Analysis", "3000 mm", "3080 mm", "Met", "N-4", "M-TANK"],
  ["R-404", "RVT", "Hoarding 1.8 m high", "Owner's site standard SS-04", "Analysis", "1800 mm", "1830 mm", "Met", "N-4", "M-FENCE"],
  ["R-405", "RVT", "A fire safety plan posted", "Ontario Fire Code 5.6", "Inspection", "", "", "Met", "N-4", "ACT-11"],
  ["R-406", "RVT", "1 m clear in front of the panel", "OESC Rule 2-308", "Inspection", "", "", "Open", "N-4", "ACT-12"],
  ["T-01", "RVT", "Building height within the zoning by-law's 82 m", "Zoning by-law (site-specific)", "Analysis", "≤ 82 m", "79.6 m", "Met", ""],
  ["T-02", "RVT", "Green standard, tier 1 energy", "Municipal green standard", "Analysis", "", "", "Open", "", "EWP-03-A01"],
  ["T-03", "RVT", "412 suites, 15% three-bedroom", "Owner's brief", "Review", "62", "64", "Met", ""],
]);
export const packages = R(["id", "project", "title", "discipline", "firm", "rev", "status", "planned", "forecast", "cwp", "links"], [
  ["DP-C01", "RVT", "Compound layout and civil", "Civil", "ORG-03", "C", "Issued for construction", "2027-03-12", "2027-03-12", "CWP-00.1", "EWP-00-C01"],
  ["DP-S01", "RVT", "Stair, landing and ramp (temporary works)", "Structural", "ORG-03", "B", "In revision", "2027-03-26", "2027-04-23", "CWP-00.2", "EWP-00-S01, RFI-002, RFI-003, RFI-004"],
  ["DP-E01", "RVT", "Temporary power", "Electrical", "ORG-03", "A", "Issued for construction", "2027-04-02", "2027-04-01", "CWP-00.3", "EWP-00-E01"],
  ["DP-S10", "RVT", "Shoring and tiebacks", "Structural", "ORG-03", "C", "Issued for construction", "2027-03-31", "2027-03-31", "CWP-01.1", "EWP-01-S01, RFI-007"],
  ["DP-S20", "RVT", "Foundations and core walls", "Structural", "ORG-03", "B", "Issued for review", "2027-05-14", "2027-05-28", "CWP-01.2", "EWP-01-S02, RFI-008"],
  ["DP-S30", "RVT", "Podium and transfer slab", "Structural", "ORG-03", "A", "In design", "2027-08-27", "2027-08-27", "CWP-02.1", "RFI-009"],
  ["DP-A01", "RVT", "Window wall performance specification", "Architectural", "ORG-02", "A", "Issued for tender", "2027-03-19", "2027-03-19", "CWP-03.3", "EWP-03-A01, RFI-010"],
  ["DP-M01", "RVT", "Mechanical: risers and central plant", "Mechanical", "ORG-04", "0", "In design", "2027-07-30", "2027-08-13", "RVT.6", ""],
  ["DP-A10", "RVT", "Suite layouts, levels 4 to 24", "Architectural", "ORG-02", "B", "Issued for review", "2027-06-11", "2027-06-11", "RVT.7", "T-03"],
]);
export const inventory = R(["id", "project", "title", "unit", "ordered", "received", "issued", "location", "pwp", "po", "need", "status"], [
  ["INV-01", "RVT", "Granular A", "t", 620, 620, 620, "Placed", "", "COM-05", "2027-04-06", "Issued"],
  ["INV-02", "RVT", "Timber cribs, 600 × 600", "ea", 12, 12, 12, "Placed", "", "COM-05", "2027-04-14", "Issued"],
  ["INV-03", "RVT", "Hoarding panels, 2.4 m", "ea", 50, 50, 38, "Laydown A", "", "", "2027-04-14", "Partly issued"],
  ["INV-04", "RVT", "Stair and landing kit", "set", 1, 0, 0, "", "PWP-00-03", "COM-04", "2027-04-23", "On hold"],
  ["INV-05", "RVT", "Ramp kit, 12 m", "set", 1, 0, 0, "", "PWP-00-03", "COM-04", "2027-04-23", "On hold"],
  ["INV-06", "RVT", "Fire extinguishers, 5 kg ABC", "ea", 3, 3, 0, "Site office store", "", "", "2027-04-23", "Received"],
  ["INV-07", "RVT", "Propane cylinder, 420 lb", "ea", 1, 0, 0, "", "", "", "2027-04-23", "On order"],
  ["INV-08", "RVT", "Soldier piles, HP 310 × 110", "t", 186, 0, 0, "", "", "COM-07", "2027-05-10", "In transit"],
  ["INV-09", "RVT", "Tieback anchors, 7-strand", "ea", 240, 0, 0, "", "", "COM-07", "2027-05-24", "On order"],
  ["INV-10", "PRK", "Gate valve V-102, 8 inch, class 600", "ea", 1, 0, 0, "", "", "COM-11", "2027-05-14", "Late"],
]);
export const lessons = R(["id", "project", "title", "happened", "learned", "category", "applied", "links"], [
  ["LL-01", "WHS", "One fabricator is one point of failure", "The steel came three weeks late; a second fabricator recovered two of them at a 4% premium.", "Pre-qualify a second fabricator for any package on the critical path; carry the premium as a mitigation.", "Procurement", "RVT shoring and window wall", "RSK-01, RSK-05, COM-10"],
  ["LL-02", "WHS", "Wind holds on roof sheets", "Four days lost to wind over 40 km/h on the roof.", "Plan roofing with a weather float; check the forecast in the look-ahead.", "Planning", "", ""],
  ["LL-03", "FPX", "Price passive-house details at the start", "Airtightness details cost 6% more than carried; the blower door test passed first time.", "Carry the details in the first estimate; test early.", "Estimating", "OPP-03", "OPP-03"],
  ["LL-04", "FPX", "Requirements checked in the model catch what reviews miss", "A stair riser over the code was caught in the model, not at inspection.", "Write the governing requirements into the model at concept; review the flags weekly.", "Design", "RVT compound", "R-201, SOP-05"],
  ["LL-05", "NSH", "Long-lead forgings set the path", "Vessel forgings came back at 30 months, not 24.", "Get vendor commitments before the schedule baseline.", "Procurement", "", "ASM-10, RSK-10"],
  ["LL-06", "PRK", "A late valve holds the whole module", "V-102 is five weeks late and the module can't ship without it.", "Treat tagged valves as critical-path procurement; expedite from award.", "Procurement", "", "RSK-09"],
  ["LL-07", "WHS", "Pull planning cut the steel-to-roof handoff", "The pull session found a 5-day overlap; the roof started a week early.", "Pull plan each phase with the trades in the room.", "Planning", "RVT compound", "SOP-06"],
  ["LL-08", "RVT", "Line voltage before the lift plan", "The lift plan waited a week for the line voltage.", "Ask the utility for the voltage at the locates request.", "Safety", "", "RFI-005, SOP-04"],
]);
export const sops = R(["id", "title", "owner", "rev", "effective", "review", "phase", "links"], [
  ["SOP-01", "Requests for information: raise, answer, close", "Priya Raman", "3", "2026-09-01", "2027-09-01", "All", "LL-08"],
  ["SOP-02", "Change management: PCO to change order", "Nadia Petrov", "2", "2026-09-01", "2027-09-01", "Construction", ""],
  ["SOP-03", "Critical lift planning", "Sam Okoro", "4", "2026-11-15", "2027-11-15", "Construction", "ACT-05"],
  ["SOP-04", "Working near overhead power lines (O. Reg. 213/91 s.188)", "Grace Mensah", "2", "2027-01-10", "2028-01-10", "Construction", "R-105, LL-08"],
  ["SOP-05", "Requirements in the model: write, flag, decide", "Priya Raman", "1", "2027-03-01", "2028-03-01", "Design", "LL-04"],
  ["SOP-06", "Pull planning and the weekly work plan", "Tom Becker", "2", "2026-10-01", "2027-10-01", "Construction", "LL-07"],
  ["SOP-07", "IWP release: constraints cleared before the field", "Tom Becker", "1", "2027-02-01", "2028-02-01", "Construction", "IWP-00.2.04"],
  ["SOP-08", "Inspection and test plans", "Marc Tremblay", "3", "2026-08-01", "2027-08-01", "Construction", ""],
  ["SOP-09", "Commitments and authority limits", "Nadia Petrov", "2", "2026-09-01", "2027-03-01", "All", ""],
  ["SOP-10", "Lessons learned: capture at every milestone", "Priya Raman", "1", "2026-06-01", "2027-06-01", "All", ""],
]);
export const risks = R(["id", "project", "title", "cause", "effect", "owner", "p", "i", "cost", "days", "response", "status", "trend", "links"], [
  ["RSK-01", "RVT", "The trailers come late", "One rental yard, a busy spring", "The crane waits; the job opens without offices", "Omar Haddad", 2, 3, 12000, 10, "A second yard on standby", "Closed", "down", "COM-01, LL-01"],
  ["RSK-02", "RVT", "Wind stops the lift", "Spring fronts", "The upper office sets a day or more late", "Sam Okoro", 3, 2, 7400, 3, "Lift window Apr 22–23; limiter and tag lines", "Watch", "flat", "A-upper, RFI-006"],
  ["RSK-03", "RVT", "The neighbour won't sign for the tiebacks", "Encroachment under their lot", "Rakers in place of tiebacks: slower excavation", "Daniel Kim", 3, 5, 850000, 25, "Agreement by April 30; raker design ready", "Open", "up", "RFI-007, ACT-08, PCO-03"],
  ["RSK-04", "RVT", "Groundwater in the excavation", "Perched water at 6 m in BH-3", "Dewatering and a permit to take water", "Marc Tremblay", 3, 4, 420000, 15, "Monitoring wells in May", "Open", "flat", "CWP-01.1"],
  ["RSK-05", "RVT", "Window wall lead time", "Two bidders, both busy", "Enclosure slips past the winter", "Nadia Petrov", 3, 4, 1200000, 30, "Award by August; pre-buy extrusions", "Open", "up", "COM-09, LL-01"],
  ["RSK-06", "RVT", "Steel and rebar prices", "Market", "Cost over the estimate", "Nadia Petrov", 3, 3, 410000, 0, "Lock rebar prices with the concrete trade", "Open", "flat", "ASM-05"],
  ["RSK-07", "RVT", "The tower cycle runs at 8 days, not 6", "Crew learning curve, winter", "Top-out 6 weeks late", "Tom Becker", 2, 5, 2100000, 30, "Jump forms; a heated enclosure", "Open", "flat", "ASM-09, A-tower"],
  ["RSK-08", "RVT", "Requirements not met hold the compound's occupancy", "Four flags open as drawn", "The offices can't be occupied on May 3", "Priya Raman", 3, 3, 24000, 5, "Actions ACT-01 to ACT-04 before April 23", "Open", "down", "R-101, R-201, R-203, R-301"],
  ["RSK-09", "PRK", "Valve V-102 late", "Supplier backlog", "The module can't ship", "Omar Haddad", 4, 4, 190000, 25, "Alternate supplier; expedite", "Open", "up", "COM-11, RFI-014, LL-06"],
  ["RSK-10", "NSH", "Forgings over 30 months", "Few qualified vendors", "Critical path moves to the vessel", "Helen Brooks", 3, 5, 85000000, 180, "Reserve a forging slot now", "Open", "flat", "ASM-10, LL-05"],
]);
export const changes = R(["id", "project", "title", "kind", "reason", "value", "days", "status", "raised", "links"], [
  ["PCO-01", "RVT", "A ninth toilet for the tower's peak", "Potential change", "R-101: 9 needed for 140 workers, 8 rented", 3960, 0, "Pending", "2027-04-16", "R-101, ACT-04, COM-02"],
  ["PCO-02", "RVT", "Stair to 180 mm risers, 1070 mm guard, switchback ramp", "Potential change", "R-201, R-203 and R-301", 18600, 4, "Pending", "2027-04-16", "RFI-002, RFI-003, RFI-004, COM-04"],
  ["PCO-03", "RVT", "Rakers in place of east tiebacks", "Potential change", "No encroachment agreement (RFI-007)", 850000, 25, "Draft", "2027-04-14", "RFI-007, RSK-03, COM-07"],
  ["CO-001", "RVT", "200 A temporary service", "Change order", "RFI-011: sized for the tower crane", 6400, 0, "Approved", "2027-04-02", "RFI-011"],
  ["CO-002", "WHS", "Second steel fabricator premium", "Change order", "Recovery of the late steel", 46000, -10, "Approved", "2027-05-20", "COM-10, LL-01"],
]);
export const submittals = R(["id", "project", "title", "from", "spec", "due", "status", "links"], [
  ["SUB-01", "RVT", "Stair and landing shop drawings", "ORG-05", "Temporary works", "2027-04-21", "Waiting on design", "EWP-00-S01, COM-04"],
  ["SUB-02", "RVT", "Ramp shop drawings", "ORG-05", "Temporary works", "2027-04-21", "Waiting on design", "COM-04"],
  ["SUB-03", "RVT", "Trailer anchorage", "ORG-06", "Temporary works", "2027-04-20", "Submitted", "RFI-006"],
  ["SUB-04", "RVT", "Lift plan, upper office", "ORG-07", "SOP-03", "2027-04-20", "Under review", "ACT-05"],
  ["SUB-05", "RVT", "Shoring shop drawings", "ORG-08", "31 50 00", "2027-04-26", "Under review", "EWP-01-S01"],
  ["SUB-06", "RVT", "Concrete mix designs", "", "03 30 00", "2027-08-02", "Not yet due", ""],
  ["SUB-07", "RVT", "Window wall mock-up", "", "08 44 13", "2027-11-15", "Not yet due", "RFI-010"],
]);
export const decisions = R(["id", "project", "title", "by", "on", "why", "links"], [
  ["DEC-01", "RVT", "Concept: go", "Helen Brooks", "2027-02-15", "Offices on site from the first pour", ""],
  ["DEC-02", "RVT", "Design: go, offices stacked", "Priya Raman", "2027-03-12", "The stack keeps the north half of the pad free for laydown", ""],
  ["DEC-03", "RVT", "Shoring as designed if the agreement is signed by April 30", "Daniel Kim", "2027-04-14", "Tiebacks are faster; rakers are the fallback", "MTG-12, RFI-007"],
  ["DEC-04", "RVT", "Stair waits for rev B; ramp starts on the platform", "Priya Raman", "2027-04-19", "Don't build what the requirements reject", "MTG-15, RFI-004"],
]);
export const issues = R(["id", "project", "title", "owner", "raised", "status", "priority", "links"], [
  ["ISS-01", "RVT", "The fabricator can't start until EWP-00-S01 rev B", "Luc Gagnon", "2027-04-16", "Open", "High", "EWP-00-S01, COM-04, IWP-00.2.04"],
  ["ISS-02", "RVT", "Gate latch fails in high wind", "Marc Tremblay", "2027-04-15", "Resolved", "Medium", "SAF-02, M-GATE"],
  ["ISS-03", "PRK", "Module ship date at risk", "Omar Haddad", "2027-04-08", "Open", "High", "RSK-09, MS-PRK-2"],
]);
export const safety = R(["id", "project", "title", "kind", "on", "by", "status", "links"], [
  ["SAF-01", "RVT", "Crane will work near a live line: limit of approach marked", "Observation", "2027-04-12", "Sam Okoro", "Closed", "R-105, SOP-04"],
  ["SAF-02", "RVT", "Near miss: the gate swung shut in the wind", "Near miss", "2027-04-14", "Marc Tremblay", "Closed", "ISS-02, M-GATE"],
  ["SAF-03", "RVT", "Goal posts and spotter for the north edge", "Observation", "2027-04-16", "Grace Mensah", "Open", "ACT-06"],
  ["SAF-04", "WHS", "Harness not tied off on the roof edge", "Observation", "2027-06-03", "Marc Tremblay", "Closed", ""],
  ["SAF-05", "WHS", "Hand laceration, first aid only", "First aid", "2027-05-22", "Marc Tremblay", "Closed", ""],
]);
export const punch = R(["id", "project", "title", "location", "trade", "status"], [
  ["PUN-01", "FPX", "Upper east door closer adjustment", "Upper East", "Carpentry", "Open"],
  ["PUN-02", "FPX", "Shutter track end stops missing", "South face", "Carpentry", "Open"],
  ["PUN-03", "FPX", "Paint touch-up at the stair", "Stair", "Painting", "Closed"],
]);
export const permits = R(["id", "project", "title", "authority", "applied", "issued", "expires", "status", "links"], [
  ["PER-01", "RVT", "Temporary building permit: stacked site offices", "ORG-09", "2027-02-26", "2027-03-26", "2028-12-31", "Issued", "ASM-08"],
  ["PER-02", "RVT", "Hoarding on the public way", "ORG-09", "2027-03-15", "2027-04-09", "2028-12-31", "Issued", ""],
  ["PER-03", "RVT", "Shoring and excavation permit", "ORG-09", "2027-03-29", "", "", "In review", "CWP-01.1"],
  ["PER-04", "RVT", "Crane swing over the neighbour (airspace)", "", "2027-04-05", "", "", "Waiting on agreement", "RSK-03"],
]);
// earned value, Riverside Tower, month by month (planned value, earned value, actual cost, in $ millions, cumulative)
export const evm = [["2027-01", 0.6, 0.6, 0.62], ["2027-02", 1.4, 1.3, 1.38], ["2027-03", 2.6, 2.4, 2.51], ["2027-04", 4.1, 3.8, 3.95]];
// percent plan complete, week by week, from the planning room's commitments
export const ppc = [["2027-03-22", 0.71], ["2027-03-29", 0.78], ["2027-04-05", 0.74], ["2027-04-12", 0.83]];
// people on site across the portfolio by month (for the enterprise schedule)
export const headcount = { RVT: [12, 28, 44, 61, 75, 90, 118, 140, 132, 120], NSH: [0, 0, 0, 0, 40, 85, 160, 240, 310, 380], WHS: [18, 26, 31, 22, 14, 0, 0, 0, 0, 0], FPX: [6, 2, 0, 0, 0, 0, 0, 0, 0, 0], PRK: [14, 16, 16, 12, 8, 0, 0, 0, 0, 0] };
export const headcountMonths = ["2027-04", "2027-06", "2027-08", "2027-10", "2027-12", "2028-02", "2028-04", "2028-06", "2028-08", "2028-10"];
export { L };
