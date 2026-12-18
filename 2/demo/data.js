// (2.0's copy of 1.0's workspace/data.js, made 13DEC2026, and 2.0's own from then: decision 105)
// The demonstration data: one fictional company with two portfolios, written so every record has a reason to exist and
// points at the others it touches. Capital projects are the company's construction contracts. Project Office
// Construction delivers the site offices those jobs live in, as projects of their own, and shares what they have in
// common: the standard compound modelled in Xtrůd (#compound), its requirements library, the trailer fleet, the master
// rental and servicing agreements, the procedures and the risks. Riverside Tower's site offices are the
// project the demo follows: the model's components, its schedule, its estimate and its requirements are the same ones
// here. Every name, company and number is invented; the regulations cited are real and quoted as a planner would, to
// be checked against the edition in force. The demo is told as of one day, so its ages and lates hold still.
export const TODAY = "2027-04-19";
import { geoOf } from "../../engine/geo.js";
// Harbour Island's rows are in harbour-island/, a file a subject, spread back in below exactly where they were
import * as islandRecords from "./harbour-island/records.js";
import * as islandPeople from "./harbour-island/people.js";
import * as islandSchedule from "./harbour-island/schedule.js";
import * as islandAwp from "./harbour-island/awp.js";
import * as islandCost from "./harbour-island/cost.js";
import * as islandRisks from "./harbour-island/risks.js";
import * as islandField from "./harbour-island/field.js";
const R = (keys, rows) => rows.map(r => Object.fromEntries(keys.map((k, i) => [k, r[i]]).filter(([, v]) => v !== undefined && v !== null && v !== "")));
const L = s => s ? s.split(/\s*,\s*/).filter(Boolean) : [];   // links, written "rfi-002, requirement-201"

// ---------------------------------------------------------------- the portfolios, and the projects in them
// A record whose project is a portfolio's id (project-office-construction) is shared by every project in that portfolio; one with no project
// belongs to the whole company.
export const portfolios = R(["id", "title", "owner", "purpose", "shared"], [
  ["capital-projects", "Capital projects", "Helen Brooks", "The company's construction contracts: a residential tower, a pumped-storage station's site preparation, a warehouse, homes and a process module, each run by its own project team.", "The company's procedures, lessons, organizations and pipeline."],
  ["project-office-construction", "Project Office Construction", "Farah Siddiqui", "The site offices, washrooms and lunchrooms the company's jobs work from, delivered as projects of their own: set up, serviced, moved and taken down, one standard compound at a time.", "One standard compound modelled in Xtrůd (design-package-standard-compound) and its requirements library (standard-requirement-01 to standard-requirement-13); one trailer fleet; one master rental agreement and one servicing standing offer; the set-up, servicing and relocation procedures; the risks every site shares; and a monthly portfolio review."],
]);
export const projects = R(["id", "title", "client", "kind", "city", "phase", "budget", "forecast", "start", "finish", "pm", "health", "summary", "portfolio", "host"], [
  ["riverside-tower", "Riverside Tower", "Riverside Tower Ltd.", "24-storey residential tower, 412 suites over a 3-storey podium", "Toronto", "Construction · early works", 186000000, 188400000, "2027-03-15", "2029-11-30", "Priya Raman", "watch", "Site offices open 03MAY2027; shoring tender awarded; curtain wall in tender.", "capital-projects"],
  ["northshore-1", "Northshore 1", "Northshore Energy (fictional)", "1,000 MW pumped-storage station, site preparation and powerhouse", "Lake shore, Ontario", "Planning", 4200000000, 4310000000, "2027-09-01", "2034-06-30", "Helen Brooks", "watch", "Environmental approval in review; long-lead forgings out to tender; the project office campus in design.", "capital-projects"],
  ["lakeview-warehouse", "Lakeview Warehouse", "Lakeview Logistics", "5-bay steel warehouse, 40 m × 24 m, dock doors", "Waterloo", "Construction", 14800000, 14650000, "2027-04-01", "2027-10-29", "Marc Tremblay", "good", "Slab poured; steel delivered late, recovered with a second fabricator. The expansion is won; its site office reuses this one's trailers.", "capital-projects"],
  ["sunfield-fourplex", "Sunfield Fourplex", "Sunfield Homes", "Four passive-house homes in one block", "Guelph", "Closeout", 1340000, 1362000, "2027-03-01", "2027-05-21", "Luc Gagnon", "good", "Substantially complete; deficiencies open.", "capital-projects"],
  ["pipe-rack-pr-12", "Pipe Rack Module PR-12", "Eastern Process Ltd.", "Steam line module with gate valve V-102, shop-fabricated", "Sarnia", "Fabrication", 3100000, 3290000, "2027-02-01", "2027-08-27", "Omar Haddad", "bad", "Valve V-102 delivery slipped 5 weeks; module ship date at risk.", "capital-projects"],
  ["riverside-tower-site-offices", "Riverside Tower site offices", "Riverside Tower project team", "The standard compound, rev 3: two stacked office trailers, a washroom trailer, four portable toilets, stair, landing and ramp, hoarding, temporary power and propane", "Toronto", "Construction · opens 03MAY2027", 486000, 512520, "2027-03-15", "2028-11-30", "Marc Tremblay", "watch", "Set-up this month for an 18-month stay. Four requirements not met as drawn, all from the standard's rev 3; the stair waits for rev B of its design.", "project-office-construction", "riverside-tower"],
  ["northshore-office-campus", "Northshore 1 project office campus", "Northshore 1 project team", "Two-storey modular offices for 220 staff, a lunchroom, washrooms, a first aid room, a security gatehouse and parking, for seven years", "Lake shore, Ontario", "Design", 7800000, 8850400, "2027-04-05", "2034-09-29", "Andre Bouchard", "watch", "Designed to the standard's rev 4. 24 modules hold 172 people at the Building Code's office load, not 220; interim trailers needed if northshore-1 mobilizes before the campus is ready.", "project-office-construction", "northshore-1"],
  ["lakeview-site-office", "Lakeview Warehouse site office", "Lakeview Warehouse project team", "One office trailer and one washroom trailer, hoarding shared with the warehouse", "Waterloo", "Operating", 96000, 99600, "2027-03-22", "2027-10-29", "Marc Tremblay", "good", "In use since 01APR2027. Stays for the expansion: the trailers move 40 m east in November for the expansion instead of going back to the yard.", "project-office-construction", "lakeview-warehouse"],
  ["lakeview-expansion-site-office", "Lakeview expansion site office", "Lakeview expansion project team", "lakeview-site-office's two trailers, re-sited 40 m east on new cribs, for nine months", "Waterloo", "Planning", 58000, 52400, "2027-08-02", "2028-07-28", "Marc Tremblay", "good", "Saves two deliveries and two pick-ups by keeping the trailers on the lot (decision-06).", "project-office-construction", "lakeview-warehouse"],
  ["sunfield-site-trailer", "Sunfield Fourplex site trailer", "Sunfield Fourplex project team", "One office trailer with a washroom, on the lot's front yard", "Guelph", "Operating · removal 28MAY2027", 38000, 36400, "2027-02-22", "2027-05-28", "Luc Gagnon", "good", "Comes off after the deficiency walk; the trailer goes back to the yard for northshore-office-campus's interim offices.", "project-office-construction", "sunfield-fourplex"],
  ["glenridge-site-offices", "Glenridge Library site offices", "Glenridge Library project team (complete)", "Two office trailers, a washroom trailer and a lunchroom trailer, through one winter", "Hamilton", "Closed", 212000, 231700, "2025-09-02", "2026-12-18", "Luc Gagnon", "good", "Closed 9% over: winter propane (change-order-003). Its lessons went into the standard's rev 3 and the propane procedure.", "project-office-construction"],
  ...islandRecords.projects,
]);
// the cost of the site carrying on for one more working day (supervision, offices, equipment on hire): what a late
// finish costs in the forecast, and an early one saves. Illustrative.
const INDIRECT = { "riverside-tower": 38000, "riverside-tower-site-offices": 650, "lakeview-warehouse": 6200, "sunfield-fourplex": 900, "pipe-rack-pr-12": 2400, "northshore-1": 410000, ...islandCost.indirect };
for (const p of projects) if (INDIRECT[p.id]) p.indirect = INDIRECT[p.id];
// what a day of delay costs, in parts, each a range with its basis: site time-related costs (always counted), liquidated
// damages and lost revenue or generation (each counted only when switched on). Illustrative figures.
const tr = (v, basis) => ({ on: true, low: Math.round(v * 0.8), likely: v, high: Math.round(v * 1.25), per: "working day", basis });
const DELAY = {
  "riverside-tower": { ld: { on: true, low: 15000, likely: 15000, high: 15000, per: "calendar day", basis: "Contract: liquidated damages for late substantial performance (illustrative)" }, revenue: { on: false, low: 30000, likely: 42000, high: 55000, per: "calendar day", basis: "Rent lost on 412 suites for each day occupancy is late (illustrative)" } },
  "northshore-1": { revenue: { on: false, low: 800000, likely: 1100000, high: 1400000, per: "calendar day", basis: "Generation lost while the unit isn't in service: 300 MW at an illustrative price" } },
  "lakeview-warehouse": { ld: { on: false, low: 5000, likely: 5000, high: 5000, per: "calendar day", basis: "Contract: liquidated damages (illustrative)" } },
};
for (const p of projects) if (p.indirect) p.delay = { time: tr(p.indirect, "Site supervision, offices and equipment on hire for one more working day (the project's indirect rate, illustrative)"), ...(DELAY[p.id] || {}) };
// the site offices late hold the tower: its shoring crew and crane on standby until they open (the offices' own forecast
// doesn't see the tower's, so the standby is in their cost of a day, with its basis)
{ const so = projects.find(p => p.id === "riverside-tower-site-offices"); if (so) so.delay.time = { on: true, low: 14000, likely: 18000, high: 23000, per: "working day", basis: "The offices' own costs ($650 a day) and the tower's shoring crew and crane on standby while the offices aren't open (illustrative)" }; }
for (const p of projects) p.hourRate = 120;   // an engineer's hour, for what clearing an item takes (illustrative)
export const milestones = R(["id", "project", "title", "date", "done"], [
  ["milestone-riverside-tower-2", "riverside-tower", "Shoring complete", "2027-08-27"], ["milestone-riverside-tower-3", "riverside-tower", "Podium top", "2028-03-31"],
  ["milestone-riverside-tower-4", "riverside-tower", "Tower top-out", "2028-12-15"], ["milestone-riverside-tower-5", "riverside-tower", "Enclosed", "2029-04-30"], ["milestone-riverside-tower-6", "riverside-tower", "Substantial completion", "2029-11-30"],
  ["milestone-northshore-1-1", "northshore-1", "Environmental approval", "2027-08-15"], ["milestone-northshore-1-2", "northshore-1", "First powerhouse concrete", "2029-05-01"], ["milestone-northshore-1-3", "northshore-1", "First unit in service", "2033-11-01"],
  ["milestone-lakeview-warehouse-1", "lakeview-warehouse", "Dried in", "2027-09-30"], ["milestone-lakeview-warehouse-2", "lakeview-warehouse", "Handover", "2027-10-29"],
  ["milestone-sunfield-fourplex-1", "sunfield-fourplex", "Substantial completion", "2027-04-30", true], ["milestone-sunfield-fourplex-2", "sunfield-fourplex", "Deficiencies closed", "2027-05-21"],
  ["milestone-pipe-rack-pr-12-1", "pipe-rack-pr-12", "Valve V-102 on site", "2027-06-18"], ["milestone-pipe-rack-pr-12-2", "pipe-rack-pr-12", "Module ships", "2027-08-27"],
  ["milestone-riverside-tower-site-offices-1", "riverside-tower-site-offices", "Temporary building permit", "2027-03-26", true], ["milestone-riverside-tower-site-offices-2", "riverside-tower-site-offices", "Site offices open", "2027-05-03"], ["milestone-riverside-tower-site-offices-3", "riverside-tower-site-offices", "Offices move into the podium", "2028-10-31"], ["milestone-riverside-tower-site-offices-4", "riverside-tower-site-offices", "Compound removed, site restored", "2028-11-30"],
  ["milestone-northshore-office-campus-1", "northshore-office-campus", "Standard rev 4 issued", "2027-05-28"], ["milestone-northshore-office-campus-2", "northshore-office-campus", "Interim trailers for northshore-1's mobilization", "2027-08-30"], ["milestone-northshore-office-campus-3", "northshore-office-campus", "Campus ready for 120", "2027-11-26"], ["milestone-northshore-office-campus-4", "northshore-office-campus", "Full campus, 220", "2028-03-31"],
  ["milestone-lakeview-site-office-1", "lakeview-site-office", "Office open", "2027-04-01", true], ["milestone-lakeview-site-office-2", "lakeview-site-office", "Trailers handed to lakeview-expansion-site-office", "2027-10-29"],
  ["milestone-lakeview-expansion-site-office-1", "lakeview-expansion-site-office", "Re-sited office open", "2027-11-04"], ["milestone-lakeview-expansion-site-office-2", "lakeview-expansion-site-office", "Removed", "2028-07-28"],
  ["milestone-sunfield-site-trailer-1", "sunfield-site-trailer", "Trailer removed", "2027-05-28"],
  ["milestone-glenridge-site-offices-1", "glenridge-site-offices", "Offices open", "2025-09-29", true], ["milestone-glenridge-site-offices-2", "glenridge-site-offices", "Removed, closed out", "2026-12-18", true],
  ...islandSchedule.milestones,
]);

// ---------------------------------------------------------------- people and organizations (the CRM)
export const orgs = R(["id", "name", "type", "city", "relationship", "owner", "notes"], [
  ["organization-01", "Riverside Tower Ltd.", "Client", "Toronto", "Active client", "Helen Brooks", "Owner of Riverside Tower; monthly OAC meetings."],
  ["organization-02", "Halden Architects", "Consultant", "Toronto", "Design team", "Priya Raman", "Architect of record for the five towers."],
  ["organization-03", "Marrow Structural", "Consultant", "Toronto", "Design team", "Priya Raman", "Structural engineer of record for the towers; also the temporary works for the site offices."],
  ["organization-04", "Brightline Mechanical", "Subcontractor", "Mississauga", "Preferred", "Nadia Petrov", "Mechanical for T1 and T2; letter of intent for T3."],
  ["organization-05", "Northgate Steel", "Supplier", "Hamilton", "Approved", "Omar Haddad", "Structural steel for the marine terminal and the podium transfer trusses."],
  ["organization-06", "Arcbridge Rentals", "Supplier", "Vaughan", "Master agreement", "Omar Haddad", "Site trailers and washroom trailers under the master rental agreement (commitment-hi-06); one trailer yard, in Vaughan."],
  ["organization-07", "Talon Crane", "Subcontractor", "Concord", "Approved", "Sam Okoro", "Mobile cranes with operators for the site offices and the solar field; lift plans."],
  ["organization-08", "Keel Shoring", "Subcontractor", "Toronto", "Approved", "Aisha Benali", "Piling for the tower rafts and shoring at the tunnel's island portal."],
  ["organization-09", "City building department", "Authority", "Toronto", "Authority having jurisdiction", "Priya Raman", "Building permits and inspections for the towers and the site offices."],
  ["organization-10", "Local hydro utility", "Utility", "Toronto", "Utility", "Jen Walsh", "Owns the 27.6 kV lake cable that feeds the site offices until the tunnel's gallery is energized."],
  ["organization-11", "Eastern Process Ltd.", "Client", "Sarnia", "Active client", "Omar Haddad", "Pipe rack modules."],
  ["organization-12", "Sunfield Homes", "Client", "Guelph", "Active client", "Luc Gagnon", "Fourplex developer; two more blocks planned."],
  ["organization-13", "Harbourfront School Board", "Prospect", "Toronto", "Prospect", "Helen Brooks", "A 3-storey school on the island, beside T5; prequalification open."],
  ["organization-14", "Cedar Valley Health", "Prospect", "Barrie", "Prospect", "Helen Brooks", "Parking structure and clinic."],
  ["organization-15", "Lakeview Logistics", "Client", "Waterloo", "Active client", "Marc Tremblay", "Lakeview Warehouse; expansion awarded."],
  ["organization-16", "Clearwater Sanitation", "Supplier", "Brampton", "Standing offer", "Grace Mensah", "Portable toilets, hand-wash stations, pump-outs and washroom cleaning across the island, under one standing offer."],
  ["organization-17", "Northway Propane", "Supplier", "Cambridge", "Standing offer", "Omar Haddad", "Propane cylinders and exchanges for the site offices' heating."],
  ["organization-18", "Modulink Structures", "Supplier", "London", "Proposal", "Andre Bouchard", "Two-storey modular offices; leasing 32 modules for the island's office campus (commitment-hi-05)."],
  ["organization-19", "Lakeshore Township building department", "Authority", "Lake shore, Ontario", "Authority having jurisdiction", "Andre Bouchard", "Site plan, temporary building and sewage system permits for the Northshore campus."],
  ["organization-20", "Waterloo building division", "Authority", "Waterloo", "Authority having jurisdiction", "Marc Tremblay", "Temporary building permits for the Lakeview site offices."],
  ...islandPeople.orgs,
]);
export const contacts = R(["id", "name", "org", "role", "email", "phone", "last", "born"], [
  ["contact-01", "Daniel Kim", "organization-01", "Owner's representative", "d.kim@example.com", "416-555-0101", "2027-04-14"],
  ["contact-02", "Aiko Tanaka", "organization-02", "Architect of record, the towers", "a.tanaka@example.com", "416-555-0102", "2027-04-16"],
  ["contact-03", "Rui Costa", "organization-03", "Engineer of record, the towers", "r.costa@example.com", "416-555-0103", "2027-04-16"],
  ["contact-04", "Hannah Lee", "organization-04", "Project manager", "h.lee@example.com", "905-555-0104", "2027-04-09"],
  ["contact-05", "Victor Silva", "organization-05", "Sales", "v.silva@example.com", "905-555-0105", "2027-04-02"],
  ["contact-06", "Erin Walsh", "organization-06", "Account manager", "e.walsh@example.com", "905-555-0106", "2027-04-15"],
  ["contact-07", "Ben Morrow", "organization-07", "Lift engineer", "b.morrow@example.com", "905-555-0107", "2027-04-12"],
  ["contact-08", "Lina Haddad", "organization-08", "Project manager", "l.haddad@example.com", "416-555-0108", "2027-04-13"],
  ["contact-09", "Plans examiner", "organization-09", "Plans examiner", "permits@example.com", "416-555-0109", "2027-03-22"],
  ["contact-10", "Utility planner", "organization-10", "Distribution planner", "utility@example.com", "416-555-0110", "2027-04-05"],
  ["contact-11", "Ruth Abara", "organization-12", "Development manager", "g.mensah@example.com", "519-555-0111", "2027-04-08"],
  ["contact-12", "Facilities director", "organization-13", "Facilities director", "facilities@example.com", "416-555-0112", "2027-03-30"],
  ["contact-13", "Paul Okafor", "organization-16", "Service manager", "p.okafor@example.com", "905-555-0113", "2027-04-16"],
  ["contact-14", "Megan Doyle", "organization-17", "Account manager", "m.doyle@example.com", "519-555-0114", "2027-03-18"],
  ["contact-15", "Ravi Shah", "organization-18", "Project engineer", "r.shah@example.com", "519-555-0115", "2027-04-13"],
  ["contact-16", "Plans examiner", "organization-19", "Plans examiner", "building@example.com", "705-555-0116", "2027-04-06"],
  ["contact-17", "Steve Novak", "organization-05", "Erection superintendent", "s.novak@example.com", "905-555-0117", "2027-04-15", "1979-06-02"],
  ["contact-18", "Stephen Osei", "organization-08", "Foreman, raft piling", "s.osei@example.com", "416-555-0118", "2027-04-12", "1985-11-20"],
  ["contact-19", "Steven Park", "organization-06", "Estimator", "s.park@example.com", "905-555-0119", "2027-04-07", "1991-03-14"],
  // the company's own people (no organization: ours), who hold the positions of the org chart below; their ids are words, so they never clash with a numbered contact added by hand
  ["contact-helen-brooks", "Helen Brooks", "", "General manager", "h.brooks@example.com", "416-555-0120"],
  ["contact-farah-siddiqui", "Farah Siddiqui", "", "Director, site establishment", "f.siddiqui@example.com", "416-555-0121"],
  ["contact-priya-raman", "Priya Raman", "", "Design manager", "p.raman@example.com", "416-555-0122"],
  ["contact-marc-tremblay", "Marc Tremblay", "", "Area manager, general conditions", "m.tremblay@example.com", "519-555-0123"],
  ["contact-luc-gagnon", "Luc Gagnon", "", "Project coordinator", "l.gagnon@example.com", "519-555-0124"],
  ["contact-omar-haddad", "Omar Haddad", "", "Logistics manager", "o.haddad@example.com", "519-555-0125"],
  ["contact-andre-bouchard", "Andre Bouchard", "", "Project manager, office campus", "a.bouchard@example.com", "705-555-0126"],
  ["contact-sam-okoro", "Sam Okoro", "", "Site superintendent", "s.okoro@example.com", "416-555-0127"],
  ["contact-jen-walsh", "Jen Walsh", "", "Field engineer", "j.walsh@example.com", "416-555-0128"],
  ["contact-nadia-petrov", "Nadia Petrov", "", "Procurement lead", "n.petrov@example.com", "416-555-0129"],
  ["contact-tom-becker", "Tom Becker", "", "Planner", "t.becker@example.com", "416-555-0130"],
  ...islandPeople.contacts,
]);

// ---------------------------------------------------------------- the org chart (decision 103)
// A position is its own record: a title on a project (none: the company's), the position it reports to (none at the
// top), who holds it (a contact; none: vacant) and since when. Who held it before is the change log's to keep (a new
// holder is a new version, never an overwrite); positionsPast is the demonstration's. Structure and who holds what,
// nothing about how anyone is doing. Made up, from the contacts above and each project's manager.
export const positions = R(["id", "project", "title", "reports-to", "held-by", "held-from", "held-to"], [
  ["position-general-manager", "", "General manager", "", "contact-helen-brooks", "2025-01-06"],
  ["position-director-construction", "", "Director, construction", "position-general-manager", "", ""],
  ["position-director-site-establishment", "", "Director, site establishment", "position-general-manager", "contact-farah-siddiqui", "2026-09-01"],
  ["position-procurement-lead", "", "Procurement lead", "position-general-manager", "contact-nadia-petrov", "2026-02-02"],
  ["position-project-manager-riverside", "riverside-tower", "Project manager", "position-director-construction", "contact-priya-raman", "2026-11-02"],
  ["position-superintendent-riverside", "riverside-tower", "Superintendent", "position-project-manager-riverside", "", ""],
  ["position-planner-riverside", "riverside-tower", "Planner", "position-project-manager-riverside", "contact-tom-becker", "2027-01-11"],
  ["position-shoring-foreman-riverside", "riverside-tower", "Foreman, shoring", "position-superintendent-riverside", "contact-18", "2027-03-15"],
  ["position-owners-representative-riverside", "riverside-tower", "Owner's representative", "", "contact-01", "2026-11-02"],
  ["position-architect-riverside", "riverside-tower", "Project architect", "position-owners-representative-riverside", "contact-02", "2026-11-02"],
  ["position-engineer-of-record-riverside", "riverside-tower", "Engineer of record", "position-owners-representative-riverside", "contact-03", "2026-11-02"],
  ["position-project-manager-site-offices", "riverside-tower-site-offices", "Project manager", "position-director-site-establishment", "contact-marc-tremblay", "2027-03-01"],
  ["position-superintendent-site-offices", "riverside-tower-site-offices", "Site superintendent", "position-project-manager-site-offices", "contact-sam-okoro", "2027-01-04"],
  ["position-field-engineer-site-offices", "riverside-tower-site-offices", "Field engineer", "position-superintendent-site-offices", "contact-jen-walsh", "2027-01-18"],
  ["position-safety-coordinator-site-offices", "riverside-tower-site-offices", "Safety coordinator", "position-superintendent-site-offices", "", ""],
  ["position-project-coordinator-site-offices", "riverside-tower-site-offices", "Project coordinator", "position-project-manager-site-offices", "contact-luc-gagnon", "2027-03-01"],
  ["position-trailer-account-site-offices", "riverside-tower-site-offices", "Account manager, trailers", "position-project-manager-site-offices", "contact-06", "2027-01-04"],
  ["position-project-director-northshore", "northshore-1", "Project director", "position-general-manager", "contact-helen-brooks", "2026-06-01"],
  ["position-project-manager-lakeview", "lakeview-warehouse", "Project manager", "position-director-construction", "contact-marc-tremblay", "2026-10-05"],
  ["position-steel-superintendent-lakeview", "lakeview-warehouse", "Superintendent, steel erection", "position-project-manager-lakeview", "contact-17", "2027-04-01"],
  ["position-project-manager-sunfield", "sunfield-fourplex", "Project manager", "position-director-construction", "contact-luc-gagnon", "2026-08-03"],
  ["position-development-manager-sunfield", "sunfield-fourplex", "Development manager (client)", "", "contact-11", "2026-08-03"],
  ["position-project-manager-pipe-rack", "pipe-rack-pr-12", "Project manager", "position-director-construction", "contact-omar-haddad", "2026-12-07"],
  ["position-project-manager-northshore-campus", "northshore-office-campus", "Project manager", "position-director-site-establishment", "contact-andre-bouchard", "2027-02-01"],
  ["position-module-engineer-northshore-campus", "northshore-office-campus", "Project engineer, modules", "position-project-manager-northshore-campus", "contact-15", "2027-04-05"],
  ...islandPeople.positions,
]);
// who held a position before its holder now: [position, holder, from, to, who recorded the change]
export const positionsPast = [["position-project-manager-site-offices", "contact-luc-gagnon", "2027-01-04", "2027-02-26", "Farah Siddiqui"], ...islandPeople.positionsPast];
// A delegation, recorded (decision 59's grant: what, where, until when, by whom; taken back by ending it): from a
// position, to a contact, honoured while today is within its dates. The second has lapsed.
export const grants = R(["id", "from", "to", "what", "project", "starts", "ends", "by", "note"], [
  ["grant-01", "position-project-manager-site-offices", "contact-andre-bouchard", "time approval", "riverside-tower-site-offices", "2027-04-12", "2027-04-30", "Marc Tremblay", "Marc is at Lakeview these three weeks."],
  ["grant-02", "position-project-manager-site-offices", "contact-helen-brooks", "time approval", "riverside-tower-site-offices", "2027-03-01", "2027-03-31", "Marc Tremblay", "While the offices were being set."],
  ...islandPeople.grants,
]);
export const opportunities = R(["id", "title", "org", "stage", "value", "chance", "close", "owner", "next"], [
  ["opportunity-01", "Harbourfront school, 3 storeys", "organization-13", "Prequalification", 38000000, 0.25, "2027-07-15", "Helen Brooks", "Submit prequalification by 07MAY2027"],
  ["opportunity-02", "Cedar Valley parking and clinic", "organization-14", "Lead", 22000000, 0.1, "2027-10-01", "Helen Brooks", "Site visit"],
  ["opportunity-03", "Sunfield blocks 2 and 3", "organization-12", "Proposal", 2900000, 0.6, "2027-06-01", "Luc Gagnon", "Price with lessons from block 1"],
  ["opportunity-04", "Pipe rack modules PR-13 to PR-16", "organization-11", "Negotiation", 11800000, 0.7, "2027-05-28", "Omar Haddad", "Agree valve supply terms"],
  ["opportunity-05", "Riverside Tower phase 2", "organization-01", "Lead", 140000000, 0.3, "2028-06-01", "Helen Brooks", "Keep phase 1 on time"],
  ["opportunity-06", "Lakeview warehouse expansion", "organization-15", "Won", 6400000, 1, "2027-03-31", "Marc Tremblay", "Kick-off with the steel lessons"],
  ...islandPeople.opportunities,
]);
export const interactions = R(["id", "on", "org", "contact", "kind", "by", "summary", "links"], [
  ["interaction-01", "2027-04-14", "organization-01", "contact-01", "Meeting", "Priya Raman", "OAC #12: the owner asked for a compound walk on 03MAY2027.", "meeting-12"],
  ["interaction-02", "2027-04-15", "organization-06", "contact-06", "Call", "Omar Haddad", "Trailers confirmed for 16APR2027; a second yard on standby.", "commitment-01, risk-01"],
  ["interaction-03", "2027-04-16", "organization-03", "contact-03", "Email", "Priya Raman", "Asked for the stair redesign at 180 mm risers.", "rfi-002"],
  ["interaction-04", "2027-04-12", "organization-07", "contact-07", "Site visit", "Sam Okoro", "Walked the lift; line voltage to confirm with the utility.", "rfi-005"],
  ["interaction-05", "2027-04-08", "organization-12", "contact-11", "Meeting", "Luc Gagnon", "Blocks 2 and 3: wants the block 1 lessons priced in.", "opportunity-03, lesson-03"],
  ["interaction-06", "2027-04-13", "organization-18", "contact-15", "Call", "Andre Bouchard", "Modules are 14 weeks from order; eight more for Northshore priced by 30APR2027.", "potential-change-04, action-17, requirement-northshore-107"],
  ["interaction-07", "2027-04-16", "organization-16", "contact-13", "Meeting", "Grace Mensah", "Riverside: pump-outs twice weekly at the peak; menstrual products stocked at every washroom under the standing offer.", "commitment-13, requirement-109, procedure-14"],
  ["interaction-08", "2027-04-09", "organization-06", "contact-06", "Call", "Farah Siddiqui", "Fleet review: trailer-201 and trailer-202 stay at Lakeview for the expansion; two spare offices may be short in September.", "decision-06, risk-12"],
  ["interaction-09", "2027-04-06", "organization-19", "contact-16", "Email", "Andre Bouchard", "No sanitary main reaches the campus site; a Class 5 sewage system (holding tanks) needs its own permit.", "rfi-016, permit-07"],
  ...islandPeople.interactions,
]);

// ---------------------------------------------------------------- the work breakdown: WBS with AWP's hierarchy
// Level 1 the project, level 2 the elements of the work (aligned with UniFormat II's major groups), then Advanced Work
// Packaging: construction work areas (CWA), each split into construction work packages (CWP, one discipline's scope in
// one area), fed by engineering work packages (EWP) and procurement work packages (PWP), and executed as installation
// work packages (IWP, one crew's week or two), released to the field only when their constraints are cleared.
export const wbs = R(["id", "parent", "name", "type", "discipline", "owner", "budget", "status", "seq", "notes"], [
  ["riverside-tower", "", "Riverside Tower", "Project", "", "Priya Raman", 186000000, "Construction"],
  ["riverside-tower.1", "riverside-tower", "Project management and general conditions", "WBS", "PM", "Priya Raman", 11200000, "In progress"],
  ["riverside-tower.2", "riverside-tower", "Early works and site establishment", "WBS", "Civil", "Marc Tremblay", 486000, "In progress", 1, "The site offices are delivered by Project Office Construction as riverside-tower-site-offices; this line carries their cost."],
  ["riverside-tower-site-offices", "", "Riverside Tower site offices", "Project", "", "Marc Tremblay", 486000, "Construction"],
  ["riverside-tower-site-offices.1", "riverside-tower-site-offices", "Set-up", "WBS", "Temporary works", "Marc Tremblay", 410000, "In progress", 1],
  ["construction-work-area-00", "riverside-tower-site-offices.1", "Site compound, north half of the Riverside lot", "CWA", "", "Marc Tremblay", 410000, "In progress", 1, "First on Riverside Tower's path of construction; keeps the north half of the lot free for laydown."],
  ["riverside-tower-site-offices.2", "riverside-tower-site-offices", "Operation and servicing, 18 months", "WBS", "Temporary works", "Marc Tremblay", 48000, "Planned", 2, "Pump-outs, cleaning, propane exchanges and inspections not in the rentals."],
  ["riverside-tower-site-offices.3", "riverside-tower-site-offices", "Removal and site restoration", "WBS", "Civil", "Marc Tremblay", 28000, "Planned", 3],
  ["construction-work-package-00.1", "construction-work-area-00", "Compound civil: pad, cribbing, hoarding", "CWP", "Civil", "Marc Tremblay", 82000, "In progress", 1],
  ["construction-work-package-00.2", "construction-work-area-00", "Temporary facilities: offices, washrooms, stair and ramp", "CWP", "Temporary works", "Luc Gagnon", 246000, "Released", 2],
  ["construction-work-package-00.3", "construction-work-area-00", "Temporary services: power and propane", "CWP", "Electrical", "Jen Walsh", 82000, "Planned", 3],
  ["engineering-work-package-00-civil-01", "construction-work-package-00.1", "Compound layout and civil design", "EWP", "Civil", "Rui Costa", 0, "Issued for construction"],
  ["engineering-work-package-00-structural-01", "construction-work-package-00.2", "Stair, landing and ramp: temporary works design", "EWP", "Structural", "Rui Costa", 0, "In revision", null, "Rev B for the 180 mm riser and the 1070 mm guard."],
  ["engineering-work-package-00-electrical-01", "construction-work-package-00.3", "Temporary power design", "EWP", "Electrical", "Jen Walsh", 0, "Issued for construction"],
  ["procurement-work-package-00-01", "construction-work-package-00.2", "Trailer and washroom rentals", "PWP", "Procurement", "Omar Haddad", 0, "Delivered"],
  ["procurement-work-package-00-02", "construction-work-package-00.2", "Crane and lift plan", "PWP", "Procurement", "Sam Okoro", 0, "Booked"],
  ["procurement-work-package-00-03", "construction-work-package-00.2", "Stair and ramp fabrication", "PWP", "Procurement", "Omar Haddad", 0, "On hold", null, "Held for engineering-work-package-00-structural-01 rev B."],
  ["installation-work-package-00.1.01", "construction-work-package-00.1", "Survey, strip and proof-roll", "IWP", "Civil", "Marc Tremblay", 3744, "Complete"],
  ["installation-work-package-00.1.02", "construction-work-package-00.1", "Gravel pad and cribbing", "IWP", "Civil", "Marc Tremblay", 50804, "Complete"],
  ["installation-work-package-00.1.03", "construction-work-package-00.1", "Hoarding and gate", "IWP", "Civil", "Marc Tremblay", 19974, "In progress"],
  ["installation-work-package-00.2.01", "construction-work-package-00.2", "Set the lower office", "IWP", "Rigging", "Sam Okoro", 33850, "Released"],
  ["installation-work-package-00.2.02", "construction-work-package-00.2", "Set the upper office", "IWP", "Rigging", "Sam Okoro", 26450, "Released"],
  ["installation-work-package-00.2.03", "construction-work-package-00.2", "Washroom trailer and portable toilets", "IWP", "Civil", "Marc Tremblay", 63934, "In progress"],
  ["installation-work-package-00.2.04", "construction-work-package-00.2", "Stair, landing and ramp", "IWP", "Carpentry", "Luc Gagnon", 46020, "Constrained", null, "Constraint: engineering-work-package-00-structural-01 rev B, procurement-work-package-00-03."],
  ["installation-work-package-00.3.01", "construction-work-package-00.3", "Temporary power and propane", "IWP", "Electrical", "Jen Walsh", 9682, "Planned"],
  ["riverside-tower.3", "riverside-tower", "Substructure", "WBS", "Structural", "Marc Tremblay", 24600000, "Planned"],
  ["construction-work-area-01", "riverside-tower.3", "Below grade", "CWA", "", "Marc Tremblay", 24600000, "Planned", 2],
  ["construction-work-package-01.1", "construction-work-area-01", "Shoring and excavation", "CWP", "Civil", "Marc Tremblay", 11000000, "Planned", 1],
  ["construction-work-package-01.2", "construction-work-area-01", "Foundations and below-grade concrete", "CWP", "Structural", "Marc Tremblay", 13600000, "Planned", 2],
  ["engineering-work-package-01-structural-01", "construction-work-package-01.1", "Shoring and tiebacks", "EWP", "Structural", "Rui Costa", 0, "Issued for construction"],
  ["engineering-work-package-01-structural-02", "construction-work-package-01.2", "Foundations and core walls", "EWP", "Structural", "Rui Costa", 0, "Issued for review"],
  ["riverside-tower.4", "riverside-tower", "Superstructure", "WBS", "Structural", "Marc Tremblay", 61800000, "Planned"],
  ["construction-work-area-02", "riverside-tower.4", "Podium, levels 1 to 3", "CWA", "", "Marc Tremblay", 14200000, "Planned", 3],
  ["construction-work-area-03", "riverside-tower.4", "Tower, levels 4 to 24", "CWA", "", "Marc Tremblay", 47600000, "Planned", 4],
  ["construction-work-package-02.1", "construction-work-area-02", "Podium concrete and transfer slab", "CWP", "Structural", "Marc Tremblay", 14200000, "Planned", 1],
  ["construction-work-package-03.1", "construction-work-area-03", "Tower concrete, a floor every six days", "CWP", "Structural", "Marc Tremblay", 41900000, "Planned", 1],
  ["construction-work-package-03.2", "construction-work-area-03", "Post-tensioning", "CWP", "Structural", "Marc Tremblay", 5700000, "Planned", 2],
  ["riverside-tower.5", "riverside-tower", "Exterior enclosure", "WBS", "Envelope", "Aiko Tanaka", 31400000, "In tender"],
  ["construction-work-package-03.3", "riverside-tower.5", "Window wall and curtain wall", "CWP", "Envelope", "Aiko Tanaka", 31400000, "In tender", 3],
  ["engineering-work-package-03-architectural-01", "construction-work-package-03.3", "Window wall performance specification", "EWP", "Architectural", "Aiko Tanaka", 0, "Issued for tender"],
  ["riverside-tower.6", "riverside-tower", "Services: mechanical, plumbing, electrical", "WBS", "MEP", "Nadia Petrov", 38900000, "Letter of intent"],
  ["riverside-tower.7", "riverside-tower", "Interiors and finishes", "WBS", "Architectural", "Aiko Tanaka", 13600000, "Planned"],
  ["riverside-tower.8", "riverside-tower", "Site works and landscaping", "WBS", "Civil", "Marc Tremblay", 2100000, "Planned"],
  ["riverside-tower.9", "riverside-tower", "Commissioning, turnover and closeout", "WBS", "Commissioning", "Priya Raman", 1990000, "Planned"],
  ["northshore-office-campus", "", "Northshore 1 project office campus", "Project", "", "Andre Bouchard", 7800000, "Design"],
  ["northshore-office-campus.1", "northshore-office-campus", "Project management and design", "WBS", "PM", "Andre Bouchard", 420000, "In progress", 1],
  ["northshore-office-campus.2", "northshore-office-campus", "Campus civil: pad, parking and services", "WBS", "Civil", "Andre Bouchard", 1950000, "Planned", 2],
  ["construction-work-area-northshore-1", "northshore-office-campus.2", "Campus pad and parking, west of the construction gate", "CWA", "", "Andre Bouchard", 1950000, "Planned", 1, "Outside the protected area; first on the campus's path of construction."],
  ["construction-work-package-northshore-1.1", "construction-work-area-northshore-1", "Grading, granular pad and parking for 240", "CWP", "Civil", "Andre Bouchard", 1280000, "Planned", 1],
  ["construction-work-package-northshore-1.2", "construction-work-area-northshore-1", "Services: water, holding tanks, 600 A power", "CWP", "Civil", "Andre Bouchard", 670000, "Planned", 2],
  ["engineering-work-package-northshore-1-civil-01", "construction-work-package-northshore-1.1", "Campus site plan and civil design", "EWP", "Civil", "Rui Costa", 0, "In design", null, "design-package-northshore-01."],
  ["procurement-work-package-northshore-1-01", "construction-work-package-northshore-1.2", "Holding tanks and pump-out contract", "PWP", "Procurement", "Omar Haddad", 0, "Planned", null, "Waits on the sewage system permit (permit-07)."],
  ["installation-work-package-northshore-1.1.01", "construction-work-package-northshore-1.1", "Strip, grade and proof-roll", "IWP", "Civil", "Andre Bouchard", 310000, "Planned"],
  ["installation-work-package-northshore-1.1.02", "construction-work-package-northshore-1.1", "Granular pad and parking", "IWP", "Civil", "Andre Bouchard", 970000, "Planned"],
  ["installation-work-package-northshore-1.2.01", "construction-work-package-northshore-1.2", "Holding tanks, water and power", "IWP", "Civil", "Andre Bouchard", 670000, "Constrained", null, "Constraints: permit-07 (sewage system permit), procurement-work-package-northshore-1-01."],
  ["northshore-office-campus.3", "northshore-office-campus", "Modular offices", "WBS", "Temporary works", "Andre Bouchard", 4100000, "In design", 3],
  ["construction-work-area-northshore-2", "northshore-office-campus.3", "Office modules, two storeys", "CWA", "", "Andre Bouchard", 4100000, "Planned", 2],
  ["construction-work-package-northshore-2.1", "construction-work-area-northshore-2", "Set, join and fit out 24 modules", "CWP", "Temporary works", "Andre Bouchard", 4100000, "Planned", 1],
  ["engineering-work-package-northshore-2-architectural-01", "construction-work-package-northshore-2.1", "Module layout and structure", "EWP", "Architectural", "Ravi Shah", 0, "Issued for review", null, "design-package-northshore-02; requirement-northshore-107 not met at 24 modules."],
  ["procurement-work-package-northshore-2-01", "construction-work-package-northshore-2.1", "Module lease, seven years", "PWP", "Procurement", "Andre Bouchard", 0, "Planned", null, "commitment-17, pending potential-change-04."],
  ["installation-work-package-northshore-2.1.01", "construction-work-package-northshore-2.1", "Set the ground-storey modules", "IWP", "Rigging", "Sam Okoro", 1450000, "Planned"],
  ["installation-work-package-northshore-2.1.02", "construction-work-package-northshore-2.1", "Set the upper-storey modules", "IWP", "Rigging", "Sam Okoro", 1450000, "Planned"],
  ["installation-work-package-northshore-2.1.03", "construction-work-package-northshore-2.1", "Join, fit out, IT and furniture", "IWP", "Carpentry", "Andre Bouchard", 1200000, "Planned"],
  ["northshore-office-campus.4", "northshore-office-campus", "Gatehouse and access control", "WBS", "Electrical", "Andre Bouchard", 610000, "In design", 4],
  ["northshore-office-campus.5", "northshore-office-campus", "Operation and servicing, seven years", "WBS", "Temporary works", "Andre Bouchard", 720000, "Planned", 5],
  ["lakeview-site-office", "", "Lakeview Warehouse site office", "Project", "", "Marc Tremblay", 96000, "Operating"],
  ["lakeview-site-office.1", "lakeview-site-office", "Set-up: one office, one washroom trailer", "WBS", "Temporary works", "Marc Tremblay", 31000, "Complete", 1],
  ["lakeview-site-office.2", "lakeview-site-office", "Operation and servicing", "WBS", "Temporary works", "Marc Tremblay", 52000, "In progress", 2],
  ["lakeview-site-office.3", "lakeview-site-office", "Hand the trailers to lakeview-expansion-site-office", "WBS", "Temporary works", "Marc Tremblay", 13000, "Planned", 3],
  ["lakeview-expansion-site-office", "", "Lakeview expansion site office", "Project", "", "Marc Tremblay", 58000, "Planning"],
  ["lakeview-expansion-site-office.1", "lakeview-expansion-site-office", "Re-site two trailers 40 m east", "WBS", "Rigging", "Sam Okoro", 21000, "Planned", 1, "New cribs on a new pad (rfi-017); no delivery or pick-up."],
  ["lakeview-expansion-site-office.2", "lakeview-expansion-site-office", "Operation and servicing, nine months", "WBS", "Temporary works", "Marc Tremblay", 31000, "Planned", 2],
  ["lakeview-expansion-site-office.3", "lakeview-expansion-site-office", "Removal", "WBS", "Rigging", "Marc Tremblay", 6000, "Planned", 3],
  ["sunfield-site-trailer", "", "Sunfield Fourplex site trailer", "Project", "", "Luc Gagnon", 38000, "Operating"],
  ["sunfield-site-trailer.1", "sunfield-site-trailer", "Set-up", "WBS", "Temporary works", "Luc Gagnon", 9000, "Complete", 1],
  ["sunfield-site-trailer.2", "sunfield-site-trailer", "Operation", "WBS", "Temporary works", "Luc Gagnon", 24000, "In progress", 2],
  ["sunfield-site-trailer.3", "sunfield-site-trailer", "Removal and yard return", "WBS", "Rigging", "Luc Gagnon", 5000, "Planned", 3],
  ["glenridge-site-offices", "", "Glenridge Library site offices", "Project", "", "Luc Gagnon", 212000, "Closed"],
  ["glenridge-site-offices.1", "glenridge-site-offices", "Set-up", "WBS", "Temporary works", "Luc Gagnon", 58000, "Complete", 1],
  ["glenridge-site-offices.2", "glenridge-site-offices", "Operation through the winter", "WBS", "Temporary works", "Luc Gagnon", 131000, "Complete", 2],
  ["glenridge-site-offices.3", "glenridge-site-offices", "Removal and restoration", "WBS", "Civil", "Luc Gagnon", 23000, "Complete", 3],
  ["northshore-1", "", "Northshore 1", "Project", "", "Helen Brooks", 4200000000, "Planning"],
  ["northshore-1.1", "northshore-1", "Licensing, mobilization and site services", "WBS", "PM", "Helen Brooks", 310000000, "In progress", 1],
  ["northshore-1.2", "northshore-1", "Site preparation and excavation", "WBS", "Civil", "Helen Brooks", 690000000, "Planned", 2],
  ["northshore-1.3", "northshore-1", "Powerhouse", "WBS", "Structural", "Helen Brooks", 3200000000, "Planned", 3],
  ["lakeview-warehouse", "", "Lakeview Warehouse", "Project", "", "Marc Tremblay", 14800000, "Construction"],
  ["lakeview-warehouse.2", "lakeview-warehouse", "Substructure and slab", "WBS", "Structural", "Marc Tremblay", 2100000, "Complete", 1],
  ["lakeview-warehouse.3", "lakeview-warehouse", "Structural steel", "WBS", "Structural", "Marc Tremblay", 3900000, "In progress", 2],
  ["lakeview-warehouse.4", "lakeview-warehouse", "Roof, cladding and doors", "WBS", "Envelope", "Marc Tremblay", 4300000, "Planned", 3],
  ["lakeview-warehouse.5", "lakeview-warehouse", "Services and fit-out", "WBS", "MEP", "Marc Tremblay", 3700000, "Planned", 4],
  ["lakeview-warehouse.6", "lakeview-warehouse", "Handover and closeout", "WBS", "Commissioning", "Marc Tremblay", 800000, "Planned", 5],
  ["sunfield-fourplex", "", "Sunfield Fourplex", "Project", "", "Luc Gagnon", 1340000, "Closeout"],
  ["sunfield-fourplex.2", "sunfield-fourplex", "Deficiencies and closeout", "WBS", "Carpentry", "Luc Gagnon", 60000, "In progress", 1],
  ["pipe-rack-pr-12", "", "Pipe Rack Module PR-12", "Project", "", "Omar Haddad", 3100000, "Fabrication"],
  ["pipe-rack-pr-12.2", "pipe-rack-pr-12", "Fabrication and the valve", "WBS", "Mechanical", "Omar Haddad", 2400000, "In progress", 1],
  ["pipe-rack-pr-12.3", "pipe-rack-pr-12", "Test, coat and ship", "WBS", "Mechanical", "Omar Haddad", 700000, "Planned", 2],
  ...islandAwp.wbs,
]);
// each element belongs to the project at the root of its branch
for (const w of wbs) { let x = w; for (let i = 0; x.parent && i < 12; i++) x = wbs.find(y => y.id === x.parent) || {}; w.project = x.id || w.id; }

// ---------------------------------------------------------------- the schedules, and the model (6D)
export const activities = R(["id", "project", "name", "wbs", "start", "finish", "pct", "crew", "size", "float", "critical", "owner", "xtrud", "after", "with"], [
  ["activity-permit", "riverside-tower-site-offices", "Temporary building permit", "construction-work-area-00", "2027-03-26", "2027-03-26", 100, "", 0, 0, false, "Priya Raman", "site-permit"],
  ["activity-survey", "riverside-tower-site-offices", "Survey, strip and proof-roll", "installation-work-package-00.1.01", "2027-04-01", "2027-04-05", 100, "site crew", 3, 0, true, "Marc Tremblay", "survey"],
  ["activity-pad", "riverside-tower-site-offices", "Gravel pad", "installation-work-package-00.1.02", "2027-04-06", "2027-04-13", 100, "site crew", 6, 0, true, "Marc Tremblay", "pad-works"],
  ["activity-cribs", "riverside-tower-site-offices", "Cribbing", "installation-work-package-00.1.02", "2027-04-14", "2027-04-15", 100, "site crew", 4, 3, false, "Marc Tremblay", "cribs-set"],
  ["activity-fence", "riverside-tower-site-offices", "Hoarding and gate", "installation-work-package-00.1.03", "2027-04-14", "2027-04-19", 80, "site crew", 4, 8, false, "Marc Tremblay", "fence-up"],
  ["activity-wash", "riverside-tower-site-offices", "Washroom trailer and portable toilets", "installation-work-package-00.2.03", "2027-04-19", "2027-04-20", 20, "site crew", 3, 3, false, "Marc Tremblay", "washrooms-in"],
  ["activity-lower", "riverside-tower-site-offices", "Set the lower office", "installation-work-package-00.2.01", "2027-04-21", "2027-04-21", 0, "riggers", 5, 0, true, "Sam Okoro", "set-lower"],
  ["activity-upper", "riverside-tower-site-offices", "Set the upper office", "installation-work-package-00.2.02", "2027-04-22", "2027-04-22", 0, "riggers", 5, 0, true, "Sam Okoro", "set-upper"],
  ["activity-stair", "riverside-tower-site-offices", "Stair, landing and ramp", "installation-work-package-00.2.04", "2027-04-23", "2027-04-29", 0, "carpenters", 4, 0, true, "Luc Gagnon", "stair-and-ramp"],
  ["activity-power", "riverside-tower-site-offices", "Temporary power and propane", "installation-work-package-00.3.01", "2027-04-23", "2027-04-28", 0, "electricians", 2, 1, false, "Jen Walsh", "power-up"],
  ["activity-inspect", "riverside-tower-site-offices", "Compound inspected", "construction-work-area-00", "2027-04-30", "2027-04-30", 0, "", 0, 0, true, "Marc Tremblay", "inspected"],
  ["activity-open", "riverside-tower-site-offices", "Site offices open", "construction-work-area-00", "2027-05-03", "2027-05-03", 0, "", 0, 0, true, "Priya Raman", "compound-open"],
  ["activity-shoring", "riverside-tower", "Shoring and tiebacks", "construction-work-package-01.1", "2027-05-10", "2027-08-27", 0, "shoring crew", 9, 0, true, "Marc Tremblay"],
  ["activity-excavate", "riverside-tower", "Bulk excavation", "construction-work-package-01.1", "2027-06-07", "2027-09-24", 0, "excavation crew", 7, 0, true, "Marc Tremblay"],
  ["activity-found", "riverside-tower", "Foundations and core walls", "construction-work-package-01.2", "2027-09-27", "2028-01-28", 0, "concrete crew", 22, 0, true, "Marc Tremblay"],
  ["activity-podium", "riverside-tower", "Podium concrete and transfer slab", "construction-work-package-02.1", "2028-01-31", "2028-03-31", 0, "concrete crew", 28, 0, true, "Marc Tremblay"],
  ["activity-tower", "riverside-tower", "Tower floors 4 to 24", "construction-work-package-03.1", "2028-04-03", "2028-12-15", 0, "concrete crew", 34, 0, true, "Marc Tremblay"],
  ["activity-envelope", "riverside-tower", "Window wall", "construction-work-package-03.3", "2028-07-03", "2029-04-30", 0, "glaziers", 18, 15, false, "Aiko Tanaka"],
  ["activity-riverside-offices-operate", "riverside-tower-site-offices", "Operate and service the site offices", "riverside-tower-site-offices.2", "2027-05-03", "2028-10-31", 0, "", 1, 0, false, "Marc Tremblay"],
  ["activity-riverside-offices-remove", "riverside-tower-site-offices", "Remove the compound, restore the lot", "riverside-tower-site-offices.3", "2028-11-01", "2028-11-30", 0, "riggers", 5, 0, false, "Marc Tremblay"],
  ["activity-northshore-design", "northshore-office-campus", "Campus design to issued for construction", "northshore-office-campus.1", "2027-04-05", "2027-06-18", 30, "", 0, 0, true, "Andre Bouchard"],
  ["activity-northshore-interim", "northshore-office-campus", "Interim trailers: four from the fleet", "northshore-office-campus.1", "2027-08-23", "2027-08-30", 0, "riggers", 5, 0, true, "Sam Okoro"],
  ["activity-northshore-permits", "northshore-office-campus", "Site plan approval and permits", "northshore-office-campus.1", "2027-05-14", "2027-07-09", 0, "", 0, 0, true, "Andre Bouchard"],
  ["activity-northshore-grade", "northshore-office-campus", "Strip, grade and proof-roll", "installation-work-package-northshore-1.1.01", "2027-07-12", "2027-07-30", 0, "earthworks crew", 8, 0, true, "Andre Bouchard"],
  ["activity-northshore-pad", "northshore-office-campus", "Granular pad and parking", "installation-work-package-northshore-1.1.02", "2027-08-02", "2027-09-10", 0, "earthworks crew", 10, 0, true, "Andre Bouchard"],
  ["activity-northshore-services", "northshore-office-campus", "Holding tanks, water and power", "installation-work-package-northshore-1.2.01", "2027-08-16", "2027-09-24", 0, "site services crew", 6, 0, true, "Andre Bouchard"],
  ["activity-northshore-ground", "northshore-office-campus", "Set the ground-storey modules", "installation-work-package-northshore-2.1.01", "2027-10-04", "2027-10-22", 0, "riggers", 7, 0, true, "Sam Okoro"],
  ["activity-northshore-upper", "northshore-office-campus", "Set the upper-storey modules", "installation-work-package-northshore-2.1.02", "2027-10-25", "2027-11-05", 0, "riggers", 7, 0, true, "Sam Okoro"],
  ["activity-northshore-fitout", "northshore-office-campus", "Join, fit out, IT and furniture", "installation-work-package-northshore-2.1.03", "2027-11-08", "2027-11-26", 0, "carpenters", 12, 0, true, "Andre Bouchard"],
  ["activity-lakeview-operate", "lakeview-site-office", "Operate and service the site office", "lakeview-site-office.2", "2027-04-01", "2027-10-29", 25, "", 1, 0, false, "Marc Tremblay"],
  ["activity-lakeview-expansion-layout", "lakeview-expansion-site-office", "Re-siting layout and permit amendment", "lakeview-expansion-site-office.1", "2027-08-02", "2027-08-27", 0, "", 0, 35, false, "Marc Tremblay"],
  ["activity-lakeview-expansion-move", "lakeview-expansion-site-office", "Re-site the two trailers 40 m east", "lakeview-expansion-site-office.1", "2027-11-01", "2027-11-03", 0, "riggers", 5, 0, true, "Sam Okoro"],
  ["activity-lakeview-expansion-operate", "lakeview-expansion-site-office", "Operate and service the site office", "lakeview-expansion-site-office.2", "2027-11-04", "2028-07-21", 0, "", 1, 0, false, "Marc Tremblay"],
  ["activity-sunfield-trailer-remove", "sunfield-site-trailer", "Remove the trailer after the deficiency walk", "sunfield-site-trailer.3", "2027-05-28", "2027-05-28", 0, "riggers", 3, 0, true, "Luc Gagnon"],
  ["activity-northshore-1-licence", "northshore-1", "Environmental approval: the Province's decision", "northshore-1.1", "2027-08-15", "2027-08-15", 0, "", 0, 0, true, "Helen Brooks"],
  ["activity-northshore-1-mobilize", "northshore-1", "Mobilize: access road, security, interim offices", "northshore-1.1", "2027-09-01", "2027-09-30", 0, "site crew", 25, 0, true, "Helen Brooks"],
  ["activity-northshore-1-site-prep", "northshore-1", "Site preparation: clearing, grading and drainage", "northshore-1.2", "2027-10-04", "2028-06-30", 0, "earthworks crew", 60, 0, true, "Helen Brooks"],
  ["activity-northshore-1-excavate", "northshore-1", "Excavate the powerhouse", "northshore-1.2", "2028-07-03", "2029-03-30", 0, "excavation crew", 85, 0, true, "Helen Brooks"],
  ["activity-northshore-1-first-concrete", "northshore-1", "First powerhouse concrete", "northshore-1.3", "2029-05-01", "2029-05-01", 0, "", 0, 0, true, "Helen Brooks"],
  ["activity-lakeview-warehouse-slab", "lakeview-warehouse", "Slab on grade", "lakeview-warehouse.2", "2027-04-01", "2027-04-16", 100, "concrete crew", 10, 0, true, "Marc Tremblay"],
  ["activity-lakeview-warehouse-steel", "lakeview-warehouse", "Erect the structural steel", "lakeview-warehouse.3", "2027-05-03", "2027-06-11", 0, "ironworkers", 8, 0, true, "Marc Tremblay"],
  ["activity-lakeview-warehouse-roof", "lakeview-warehouse", "Roof deck and membrane", "lakeview-warehouse.4", "2027-06-14", "2027-07-23", 0, "roofers", 8, 0, true, "Marc Tremblay"],
  ["activity-lakeview-warehouse-cladding", "lakeview-warehouse", "Wall cladding and dock doors", "lakeview-warehouse.4", "2027-07-05", "2027-09-03", 0, "cladders", 6, 12, false, "Marc Tremblay"],
  ["activity-lakeview-warehouse-dried-in", "lakeview-warehouse", "Dried in", "lakeview-warehouse.4", "2027-09-30", "2027-09-30", 0, "", 0, 0, true, "Marc Tremblay"],
  ["activity-lakeview-warehouse-fit-out", "lakeview-warehouse", "Services, racking and fit-out", "lakeview-warehouse.5", "2027-08-09", "2027-10-22", 0, "electricians", 10, 0, true, "Marc Tremblay"],
  ["activity-lakeview-warehouse-handover", "lakeview-warehouse", "Handover to Lakeview Logistics", "lakeview-warehouse.6", "2027-10-29", "2027-10-29", 0, "", 0, 0, true, "Marc Tremblay"],
  ["activity-sunfield-fourplex-deficiencies", "sunfield-fourplex", "Close the deficiencies", "sunfield-fourplex.2", "2027-04-26", "2027-05-14", 40, "carpenters", 3, 0, true, "Luc Gagnon"],
  ["activity-sunfield-fourplex-walk", "sunfield-fourplex", "Deficiency walk with the owner", "sunfield-fourplex.2", "2027-05-14", "2027-05-14", 0, "", 0, 0, true, "Luc Gagnon"],
  ["activity-sunfield-fourplex-closed", "sunfield-fourplex", "Deficiencies closed", "sunfield-fourplex.2", "2027-05-21", "2027-05-21", 0, "", 0, 0, true, "Luc Gagnon"],
  ["activity-pipe-rack-fabricate", "pipe-rack-pr-12", "Fabricate the rack and spools", "pipe-rack-pr-12.2", "2027-02-01", "2027-06-11", 60, "fitters", 12, 5, false, "Omar Haddad"],
  ["activity-pipe-rack-valve", "pipe-rack-pr-12", "Gate valve V-102 delivered", "pipe-rack-pr-12.2", "2027-06-18", "2027-06-18", 0, "", 0, 0, true, "Omar Haddad"],
  ["activity-pipe-rack-install-valve", "pipe-rack-pr-12", "Install V-102", "pipe-rack-pr-12.2", "2027-06-21", "2027-06-25", 0, "fitters", 4, 0, true, "Omar Haddad"],
  ["activity-pipe-rack-test", "pipe-rack-pr-12", "Hydrostatic test", "pipe-rack-pr-12.3", "2027-06-28", "2027-07-09", 0, "fitters", 4, 0, true, "Omar Haddad"],
  ["activity-pipe-rack-coat", "pipe-rack-pr-12", "Coat, insulate and tag", "pipe-rack-pr-12.3", "2027-07-12", "2027-08-13", 0, "painters", 5, 0, true, "Omar Haddad"],
  ["activity-pipe-rack-ship", "pipe-rack-pr-12", "Module ships to Sarnia", "pipe-rack-pr-12.3", "2027-08-27", "2027-08-27", 0, "", 0, 0, true, "Omar Haddad"],
  ...islandSchedule.activities,
]);
// the plan's logic: what each activity waits for (finish to start; a few overlap, as noted), and the baseline: the
// dates first agreed, where they differ from the dates now forecast. The schedule is the plan; this is its memory.
const AFTER = {
  "activity-survey": "activity-permit", "activity-pad": "activity-survey", "activity-cribs": "activity-pad", "activity-fence": "activity-pad", "activity-wash": "activity-pad",
  "activity-lower": "activity-cribs", "activity-upper": "activity-lower", "activity-stair": "activity-upper", "activity-power": "activity-upper, activity-wash",
  "activity-inspect": "activity-stair, activity-power, activity-fence", "activity-open": "activity-inspect", "activity-riverside-offices-operate": "activity-open", "activity-riverside-offices-remove": "activity-riverside-offices-operate",
  "activity-shoring": "activity-open", "activity-found": "activity-excavate", "activity-podium": "activity-found", "activity-tower": "activity-podium",
  "activity-northshore-grade": "activity-northshore-permits", "activity-northshore-pad": "activity-northshore-grade", "activity-northshore-services": "activity-northshore-grade",
  "activity-northshore-ground": "activity-northshore-pad, activity-northshore-services", "activity-northshore-upper": "activity-northshore-ground", "activity-northshore-fitout": "activity-northshore-upper",
  "activity-northshore-1-mobilize": "activity-northshore-1-licence, activity-northshore-interim", "activity-northshore-1-site-prep": "activity-northshore-1-mobilize", "activity-northshore-1-excavate": "activity-northshore-1-site-prep", "activity-northshore-1-first-concrete": "activity-northshore-1-excavate",
  "activity-lakeview-warehouse-steel": "activity-lakeview-warehouse-slab", "activity-lakeview-warehouse-roof": "activity-lakeview-warehouse-steel", "activity-lakeview-warehouse-cladding": "activity-lakeview-warehouse-steel", "activity-lakeview-warehouse-dried-in": "activity-lakeview-warehouse-roof, activity-lakeview-warehouse-cladding",
  "activity-lakeview-warehouse-fit-out": "activity-lakeview-warehouse-roof", "activity-lakeview-warehouse-handover": "activity-lakeview-warehouse-fit-out, activity-lakeview-warehouse-dried-in",
  "activity-lakeview-expansion-move": "activity-lakeview-warehouse-handover, activity-lakeview-expansion-layout", "activity-lakeview-expansion-operate": "activity-lakeview-expansion-move",
  "activity-sunfield-fourplex-walk": "activity-sunfield-fourplex-deficiencies", "activity-sunfield-fourplex-closed": "activity-sunfield-fourplex-walk", "activity-sunfield-trailer-remove": "activity-sunfield-fourplex-walk",
  "activity-pipe-rack-install-valve": "activity-pipe-rack-fabricate, activity-pipe-rack-valve", "activity-pipe-rack-test": "activity-pipe-rack-install-valve", "activity-pipe-rack-coat": "activity-pipe-rack-test", "activity-pipe-rack-ship": "activity-pipe-rack-coat",
};
// start to start: begins once the other has started and is far enough along
const WITH = { "activity-excavate": "activity-shoring", "activity-envelope": "activity-tower", "activity-northshore-permits": "activity-northshore-design" };
const BASELINE = {
  "activity-fence": ["2027-04-14", "2027-04-16"], "activity-stair": ["2027-04-23", "2027-04-27"], "activity-inspect": ["2027-04-28", "2027-04-28"],
  "activity-shoring": ["2027-05-10", "2027-08-20"], "activity-excavate": ["2027-05-31", "2027-09-17"],
  "activity-northshore-design": ["2027-04-05", "2027-06-04"], "activity-northshore-permits": ["2027-05-07", "2027-06-25"], "activity-northshore-ground": ["2027-09-20", "2027-10-08"], "activity-northshore-upper": ["2027-10-11", "2027-10-22"], "activity-northshore-fitout": ["2027-10-25", "2027-11-12"],
  "activity-lakeview-warehouse-steel": ["2027-04-19", "2027-05-28"], "activity-lakeview-warehouse-roof": ["2027-05-31", "2027-07-16"],
  "activity-pipe-rack-valve": ["2027-05-14", "2027-05-14"], "activity-pipe-rack-install-valve": ["2027-05-17", "2027-05-21"], "activity-pipe-rack-test": ["2027-05-24", "2027-06-04"], "activity-pipe-rack-coat": ["2027-06-07", "2027-07-09"], "activity-pipe-rack-ship": ["2027-07-23", "2027-07-23"],
};
for (const a of activities) { if (AFTER[a.id]) a.after = AFTER[a.id]; if (WITH[a.id]) a.with = WITH[a.id]; const b = BASELINE[a.id]; a.bstart = b ? b[0] : a.start; a.bfinish = b ? b[1] : a.finish; }
// what FMC (the forecast) needs beyond the dates: an activity's range in working days (fastest, slowest; without one
// it assumes 90% and 140% of the planned length, and says how many it assumed), a fixed length (a rental term), and
// the weather that stops its kind of work (wind for crane lifts, rain for earthworks and outdoor concrete, cold for
// pours). Illustrative, like everything here.
const FMC = {
  "activity-fence": { fastest: 3, slowest: 6, weather: "rain" }, "activity-wash": { fastest: 2, slowest: 3 }, "activity-lower": { fastest: 1, slowest: 2, weather: "wind" }, "activity-upper": { fastest: 1, slowest: 2, weather: "wind" },
  "activity-stair": { fastest: 4, slowest: 9 }, "activity-power": { fastest: 3, slowest: 6 }, "activity-inspect": { fastest: 1, slowest: 2 }, "activity-riverside-offices-operate": { fixed: true }, "activity-riverside-offices-remove": { weather: "wind" },
  "activity-shoring": { weather: "rain" }, "activity-excavate": { weather: "rain" }, "activity-found": { weather: "cold" }, "activity-tower": { weather: "wind, cold" }, "activity-envelope": { weather: "wind" },
  ...islandSchedule.fmc,
};
for (const a of activities) Object.assign(a, FMC[a.id] || {});
// what the open items' owners have said about when they'll clear, and what clearing them takes: the cost of not acting
// prices waiting on them from these (forecast.js). Illustrative, like everything here.
// (the ones dated on 12DEC2026, after stores were first written: a store from before gets them once, demo.js expectMissing)
export const EXPECT_LATER = {
  "requirement-101": { expected: "2027-04-23", answerCost: 900, note: "two more toilets on rent, or the tower's peak crew confirmed: action-04's date" },
  "requirement-301": { expected: "2027-04-26", answerHours: 2, note: "with rfi-004's answer" },
  "requirement-203": { expected: "2027-04-27", answerHours: 1 },
  "requirement-201": { expected: "2027-05-04", answerHours: 1, note: "with rfi-002's answer" },
  "issue-01": { expected: "2027-05-05", answerHours: 2, note: "rev B the day after the designer's answer" },
  "commitment-04": { expected: "2027-05-05", answerHours: 1, note: "off hold when rev B is issued" },
  "installation-work-package-00.2.04": { expected: "2027-05-07", answerHours: 1, note: "released once rev B and the kits are in hand" },
  "commitment-19": { expected: "2027-07-16", answerHours: 2 },
  "installation-work-package-northshore-1.2.01": { expected: "2027-07-30", answerHours: 2, note: "the sewage system permit, then the tanks" },
};
const EXPECT = {
  "rfi-007": { expected: "2027-08-13", answerHours: 6, note: "no agreement yet: the neighbour's board meets in August; rakers are the fallback" },
  "permit-03": { expected: "2027-05-14", answerCost: 1500, note: "the city's review is running three weeks; an expediter could shorten it" },
  "rfi-002": { expected: "2027-05-04", answerHours: 1, note: "the designer's answer has slipped to next week" },
  "rfi-004": { expected: "2027-04-26", answerHours: 2 },
  "submittal-01": { expected: "2027-04-28", answerHours: 3 },
  "rfi-010": { expected: "2027-06-04", answerHours: 2 },
  "commitment-09": { expected: "2028-02-15", answerCost: 4000, note: "award after the second tender round" },
  ...EXPECT_LATER,
  "rfi-hi-01": { expected: "2027-04-30", answerHours: 6, note: "the JV's designer answers after element 14's second leak test" },
  "rfi-hi-02": { expected: "2027-04-26", answerHours: 2 },
  "rfi-hi-05": { expected: "2027-05-07", answerCost: 1500, note: "the owner's consultant wants a noise model first" },
  "submittal-hi-02": { expected: "2027-05-03", answerHours: 3, note: "the jump form re-set follows rfi-hi-02's answer" },
  "submittal-hi-06": { expected: "2027-04-28", answerHours: 2 },
  "permit-hi-02": { expected: "2027-06-11", answerCost: 2500, note: "the lake permit's review is running six weeks; a pre-consultation could shorten it" },
  "commitment-hi-04": { expected: "2027-05-28", answerHours: 4, note: "award when the tender closes" },
  "commitment-hi-05": { expected: "2027-05-14", answerHours: 3, note: "Modulink's price by 30APR2027, then two weeks to sign" },
};
const expectOn = list => { for (const r of list) if (EXPECT[r.id]) { const { note, ...x } = EXPECT[r.id]; Object.assign(r, x); } };
// the forecast's results, one record a project, written by FMC and read by everything else
export const forecasts = [];
// the site offices, component by component, as Xtrůd's model has them (#compound): 3D (the component), 4D (the activity
// that installs it), 5D (what it costs, from the model's own estimate); its 6D is the rest of the project about it, the
// records that link to it. The lifecycle fields (who looks after it, service, carbon, at the end) are kept as plain data.
export const components = R(["id", "project", "name", "part", "ifc", "wbs", "activity", "cost", "tag", "maintainer", "until", "service", "carbon", "end"], [
  ["component-pad", "riverside-tower-site-offices", "Gravel Pad<1>", "Gravel Pad", "IfcSlab", "installation-work-package-00.1.02", "activity-pad", 23744, "", "Site super", "2028-10-31", "Weekly walk, grade after rain", 18200, "Reused as the laydown base"],
  ["component-cribs", "riverside-tower-site-offices", "Cribbing<1>", "Cribbing", "IfcFooting", "installation-work-package-00.1.02", "activity-cribs", 780, "", "Site super", "2028-10-31", "Monthly level check", 410, "Timber reused"],
  ["component-lower", "riverside-tower-site-offices", "Lower Office<1>", "Lower Office", "IfcBuildingElementProxy", "installation-work-package-00.2.01", "activity-lower", 20700, "trailer-101", "Arcbridge Rentals", "2028-10-31", "Rental: monthly inspection", 9800, "Returned to the yard"],
  ["component-upper", "riverside-tower-site-offices", "Upper Office<1>", "Upper Office", "IfcBuildingElementProxy", "installation-work-package-00.2.02", "activity-upper", 20700, "trailer-102", "Arcbridge Rentals", "2028-10-31", "Rental: monthly inspection", 9800, "Returned to the yard"],
  ["component-wash", "riverside-tower-site-offices", "Washroom Trailer<1>", "Washroom Trailer", "IfcBuildingElementProxy", "installation-work-package-00.2.03", "activity-wash", 43200, "trailer-103", "Arcbridge Rentals", "2028-10-31", "Pumped out twice weekly", 6100, "Returned to the yard"],
  ["component-toilets", "riverside-tower-site-offices", "Portable Toilet<1>", "Portable Toilet ×4", "IfcSanitaryTerminal", "installation-work-package-00.2.03", "activity-wash", 15840, "PT-1 to PT-4", "Clearwater Sanitation", "2028-10-31", "Serviced weekly", 1200, "Returned"],
  ["component-stair", "riverside-tower-site-offices", "Stair and Landing<1>", "Stair and Landing", "IfcStair", "installation-work-package-00.2.04", "activity-stair", 14500, "ST-1", "Site super", "2028-10-31", "Weekly guard check", 2900, "Steel recycled"],
  ["component-ramp", "riverside-tower-site-offices", "Ramp<1>", "Ramp", "IfcSlab", "installation-work-package-00.2.04", "activity-stair", 16800, "RP-1", "Site super", "2028-10-31", "Weekly, salt in winter", 3400, "Reused on phase 2"],
  ["component-fence", "riverside-tower-site-offices", "Hoarding<1>", "Hoarding", "IfcRailing", "installation-work-package-00.1.03", "activity-fence", 9735, "", "Site super", "2028-10-31", "Weekly walk", 4100, "Panels reused"],
  ["component-gate", "riverside-tower-site-offices", "Gate<1>", "Gate", "IfcDoor", "installation-work-package-00.1.03", "activity-fence", 2400, "G-1", "Site super", "2028-10-31", "Hinges greased monthly", 300, "Reused"],
  ["component-tank", "riverside-tower-site-offices", "Propane Tank<1>", "Propane Tank", "IfcTank", "installation-work-package-00.3.01", "activity-power", 1710, "PT-1", "Propane supplier", "2028-04-30", "Exchanged as needed; leak check monthly", 150, "Returned"],
  ["component-ext", "riverside-tower-site-offices", "Fire Extinguisher<1>", "Fire Extinguisher ×3", "IfcBuildingElementProxy", "installation-work-package-00.3.01", "activity-power", 420, "FE-1 to FE-3", "Site super", "2028-10-31", "Monthly visual, annual service", 60, "Serviced and kept"],
  ["component-crane", "riverside-tower-site-offices", "Mobile Crane<1>", "Mobile Crane and Boom", "IfcBuildingElementProxy", "installation-work-package-00.2.01", "activity-lower", 7400, "", "Talon Crane", "2027-04-22", "Daily pre-use inspection", 2200, "Leaves site"],
  ["component-line", "riverside-tower-site-offices", "Overhead Power Line<1>", "Overhead Power Line (the utility's)", "IfcBuildingElementProxy", "", "", 0, "", "Local hydro utility", "", "", 0, ""],
  ...islandAwp.components,
]);

// ---------------------------------------------------------------- the registers
const RFI = ["id", "project", "title", "question", "answer", "discipline", "raised", "to", "on", "due", "status", "court", "cost", "days", "links"];
export const rfis = R(RFI, [
  ["rfi-001", "riverside-tower-site-offices", "Bearing capacity of the gravel pad at the cribbing", "Can the 300 mm Granular A pad carry the cribs at 75 kPa allowable over the existing fill?", "Yes, if the subgrade is proof-rolled and the Granular A compacted to 98% SPMDD; confirm by plate load tests at four cribs.", "Geotechnical", "Marc Tremblay", "Rui Costa", "2027-03-29", "2027-04-05", "Answered", "Contractor", "No", 0, "requirement-206, engineering-work-package-00-civil-01, component-pad, assumption-04, action-07"],
  ["rfi-002", "riverside-tower-site-offices", "Stair risers over 180 mm", "As drawn the stair rises 198 mm a step; OBC 3.4.6.8 allows 180. Redesign for 24 risers, or justify?", "", "Structural", "Luc Gagnon", "Rui Costa", "2027-04-12", "2027-04-21", "Open", "Designer", "Yes", 2, "requirement-201, engineering-work-package-00-structural-01, component-stair, action-01, potential-change-02"],
  ["rfi-003", "riverside-tower-site-offices", "Which guard height governs on the landing", "O. Reg. 213/91 accepts 0.9 to 1.1 m; the OBC asks for 1070 mm over a 1.8 m drop. Which governs for a two-year temporary structure?", "Design to the stricter: 1070 mm. Revise in engineering-work-package-00-structural-01 rev B.", "Structural", "Luc Gagnon", "Rui Costa", "2027-04-12", "2027-04-16", "Answered", "Contractor", "Yes", 0, "requirement-203, requirement-103, requirement-104, engineering-work-package-00-structural-01, action-02"],
  ["rfi-004", "riverside-tower-site-offices", "Ramp length for 1 in 15 within the pad", "At 1 in 15 the ramp needs 16.5 m; the pad allows 12 m. Switchback ramp, or a platform lift?", "", "Architectural", "Priya Raman", "Aiko Tanaka", "2027-04-13", "2027-04-20", "Open", "Designer", "Yes", 3, "requirement-301, component-ramp, action-03, potential-change-02, decision-04"],
  ["rfi-005", "riverside-tower-site-offices", "Voltage of the overhead line on the north edge", "Confirm the line's voltage so the crane's limit of approach can be set.", "27.6 kV: the 3 m limit of O. Reg. 213/91 s.188 applies.", "Electrical", "Sam Okoro", "Utility planner", "2027-04-05", "2027-04-09", "Closed", "—", "No", 0, "requirement-105, component-line, assumption-03, procedure-04"],
  ["rfi-006", "riverside-tower-site-offices", "Tie-downs for the stacked offices", "Anchor pattern and capacity for the stacked units under the site's design wind.", "", "Structural", "Marc Tremblay", "Rui Costa", "2027-04-14", "2027-04-23", "Open", "Designer", "TBD", 0, "requirement-205, component-upper, component-lower, risk-02"],
  ["rfi-007", "riverside-tower", "Tiebacks under the neighbour's lot", "Two rows of tiebacks run 4 m under the east neighbour. Encroachment agreement, or rakers?", "", "Structural", "Marc Tremblay", "Rui Costa", "2027-04-07", "2027-04-21", "Open", "Owner", "Yes", 15, "engineering-work-package-01-structural-01, construction-work-package-01.1, risk-03, potential-change-03, activity-shoring"],
  ["rfi-008", "riverside-tower", "Rebar congestion at the core wall coupling beams", "Diagonal bars clash with the vertical bars at levels 1 to 3. Mechanical couplers acceptable?", "", "Structural", "Marc Tremblay", "Rui Costa", "2027-04-16", "2027-04-30", "Draft", "Contractor", "TBD", 0, "engineering-work-package-01-structural-02, construction-work-package-01.2"],
  ["rfi-009", "riverside-tower", "Transfer slab thickness at grid C", "Drawings show 900 and 1100 mm in different views.", "1100 mm throughout; drawing S-302 to be revised.", "Structural", "Marc Tremblay", "Rui Costa", "2027-03-31", "2027-04-07", "Closed", "—", "No", 0, "construction-work-package-02.1"],
  ["rfi-010", "riverside-tower", "Window wall embed spacing at the slab edges", "Embeds at 1500 mm or 1200 mm? The specification and the drawings disagree.", "", "Architectural", "Nadia Petrov", "Aiko Tanaka", "2027-04-09", "2027-04-23", "Open", "Designer", "TBD", 0, "engineering-work-package-03-architectural-01, construction-work-package-03.3, submittal-07"],
  ["rfi-011", "riverside-tower-site-offices", "Size of the temporary power service", "100 A or 200 A for the compound?", "200 A, to allow the tower crane's site power later.", "Electrical", "Jen Walsh", "Rui Costa", "2027-03-25", "2027-04-01", "Closed", "—", "No", 0, "engineering-work-package-00-electrical-01, construction-work-package-00.3"],
  ["rfi-012", "riverside-tower-site-offices", "Accessible stall in the washroom trailer", "Does the rental unit's stall meet OBC 3.8.2.3?", "Yes: 1500 mm turning circle, grab bars, door swings out.", "Architectural", "Marc Tremblay", "Aiko Tanaka", "2027-03-30", "2027-04-06", "Closed", "—", "No", 0, "requirement-303, component-wash"],
  ["rfi-013", "lakeview-warehouse", "Second fabricator's steel grade", "Northgate proposes 350W in place of 345WM. Acceptable?", "Acceptable; mill certificates required.", "Structural", "Marc Tremblay", "Rui Costa", "2027-05-12", "2027-05-17", "Closed", "—", "No", 0, "lesson-01"],
  ["rfi-014", "pipe-rack-pr-12", "Valve V-102 alternate supplier", "The specified valve is 5 weeks late. Is an equivalent from a second supplier acceptable?", "", "Mechanical", "Omar Haddad", "", "2027-04-06", "2027-04-16", "Open", "Owner", "Yes", 25, "risk-09, issue-03"],
  ["rfi-015", "northshore-office-campus", "Floor load for the records room", "The document control room holds compactor shelving at 7.2 kPa. Can one ground-storey module take it, or does it need its own slab?", "", "Structural", "Andre Bouchard", "Ravi Shah", "2027-04-14", "2027-04-28", "Open", "Designer", "TBD", 0, "design-package-northshore-02, engineering-work-package-northshore-2-architectural-01"],
  ["rfi-016", "northshore-office-campus", "Sanitary main to the campus site", "Does a sanitary main reach the campus west of the construction gate, or do we need holding tanks?", "No main within 1.2 km. Holding tanks: a Class 5 sewage system under OBC Part 8, permitted by the township.", "Civil", "Andre Bouchard", "Plans examiner", "2027-04-01", "2027-04-08", "Answered", "Contractor", "Yes", 10, "permit-07, risk-14, assumption-13, construction-work-package-northshore-1.2"],
  ["rfi-017", "lakeview-expansion-site-office", "Re-site the trailers on their own cribs?", "Can trailer-201 and trailer-202 move 40 m east on the cribs they sit on, or need new ones?", "New cribs on a new proof-rolled pad; the timbers may be reused after inspection.", "Structural", "Marc Tremblay", "Rui Costa", "2027-04-12", "2027-04-26", "Answered", "Contractor", "No", 0, "lakeview-expansion-site-office.1, procedure-15"],
  ["rfi-018", "project-office-construction", "Standard rev 4: one tie-down pattern for every site?", "Can one anchor pattern for the stacked offices cover every site with a 1-in-50 hourly wind pressure up to 0.60 kPa (OBC SB-1)?", "", "Structural", "Farah Siddiqui", "Rui Costa", "2027-04-16", "2027-05-07", "Open", "Designer", "TBD", 0, "standard-requirement-13, rfi-006, design-package-standard-compound"],
  ...islandRecords.rfis,
]);
export const assumptions = R(["id", "project", "title", "basis", "owner", "made", "verify", "status", "ifwrong", "links"], [
  ["assumption-01", "riverside-tower-site-offices", "The tower's peak crew is 140 workers on a shift", "The tower plan's resource histogram, MAR2028", "Tom Becker", "2027-02-10", "2027-05-15", "Open", "At 160 workers the site needs 11 toilets, not 10: a second washroom trailer, or three more portable toilets.", "requirement-101, action-04"],
  ["assumption-02", "riverside-tower-site-offices", "The compound stays 18 months", "Tower enclosed in month 19; offices move into the podium", "Priya Raman", "2027-02-10", "2027-10-01", "Open", "Each extra month adds about $6,800 in rentals.", "commitment-01, commitment-02"],
  ["assumption-03", "riverside-tower-site-offices", "The north line is 27.6 kV", "Utility records", "Sam Okoro", "2027-03-20", "2027-04-09", "Validated", "A higher voltage needs 4.5 m clearance and a new lift plan.", "rfi-005, requirement-105"],
  ["assumption-04", "riverside-tower-site-offices", "The subgrade's CBR is 5 or more", "Geotechnical report GR-02, borehole BH-3", "Rui Costa", "2027-03-01", "2027-04-26", "Open", "A weaker subgrade needs a thicker pad or a geogrid.", "rfi-001, requirement-206"],
  ["assumption-05", "riverside-tower", "Steel prices rise 3% a year", "Supplier quotes and the published index", "Nadia Petrov", "2027-01-15", "2027-07-01", "Open", "At 8% the contingency for steel is short by $410,000.", "risk-06"],
  ["assumption-06", "riverside-tower-site-offices", "A 60-tonne crane on two weeks' notice", "Talon Crane's availability letter", "Sam Okoro", "2027-03-10", "2027-04-06", "Validated", "", "commitment-03"],
  ["assumption-07", "riverside-tower", "Labour rates hold through 2027", "The local agreement to APR2028", "Nadia Petrov", "2027-01-15", "2027-12-31", "Open", "", ""],
  ["assumption-08", "riverside-tower-site-offices", "The stacked offices are a temporary building", "Pre-application meeting with the plans examiner", "Priya Raman", "2027-02-20", "2027-03-26", "Validated", "", "permit-01"],
  ["assumption-09", "riverside-tower", "A tower floor every six days", "Benchmarks from two comparable towers", "Tom Becker", "2027-02-10", "2028-04-30", "Open", "At eight days the top-out slips 6 weeks.", "activity-tower, risk-07"],
  ["assumption-10", "northshore-1", "Forgings in 30 months from order", "Two vendor responses", "Helen Brooks", "2026-11-01", "2027-06-30", "Open", "The critical path moves to the turbine runners.", "risk-10"],
  ["assumption-11", "project-office-construction", "Arcbridge holds its 2026 rates to the end of 2028", "Master rental agreement, schedule B", "Omar Haddad", "2026-01-15", "2026-02-01", "Validated", "", "commitment-12"],
  ["assumption-12", "northshore-office-campus", "220 staff on the campus at the peak of site preparation", "Northshore 1 staffing plan, rev 2", "Andre Bouchard", "2027-03-15", "2027-06-30", "Open", "Every 15 more needs a toilet (standard-requirement-01); every 9.3 m² of office a person (requirement-northshore-107).", "requirement-northshore-101, requirement-northshore-107"],
  ["assumption-13", "northshore-office-campus", "Holding tanks pumped out twice a week", "Clearwater's sizing for 220 staff, 3 × 9,000 L tanks", "Grace Mensah", "2027-04-09", "2027-06-04", "Open", "A third pump-out a week adds about $61,600 a year.", "rfi-016, risk-14, commitment-13"],
  ["assumption-14", "project-office-construction", "The fleet's nine trailers cover 2027 without hiring more", "The fleet plan of 09APR2027", "Farah Siddiqui", "2027-04-09", "2027-06-30", "Open", "Two more office trailers from Arcbridge for northshore-office-campus's interim offices.", "risk-12, trailer-301, trailer-302"],
  ["assumption-15", "lakeview-expansion-site-office", "The expansion starts within a week of the warehouse's handover", "Lakeview Logistics' award letter", "Marc Tremblay", "2027-03-31", "2027-09-30", "Open", "Two idle trailers at $5,100 a month (risk-16).", "risk-16"],
  ...islandRecords.assumptions,
]);
export const commitments = R(["id", "project", "title", "vendor", "kind", "wbs", "budget", "value", "invoiced", "status", "awarded", "links"], [
  ["commitment-01", "riverside-tower-site-offices", "Call-up: two office trailers and a washroom trailer, 18 months", "organization-06", "Call-up", "construction-work-package-00.2", 112000, 104900, 12400, "Committed", "2027-03-30", "commitment-12, procurement-work-package-00-01, component-lower, component-upper, component-wash, trailer-101, trailer-102, trailer-103"],
  ["commitment-02", "riverside-tower-site-offices", "Call-up: portable toilets, four, with hand-wash, serviced weekly", "organization-16", "Call-up", "construction-work-package-00.2", 16000, 15840, 880, "Committed", "2027-03-30", "component-toilets, requirement-101, requirement-108, commitment-13"],
  ["commitment-03", "riverside-tower-site-offices", "Mobile crane, 60 t, two days with operator", "organization-07", "Purchase order", "construction-work-package-00.2", 9000, 7400, 0, "Committed", "2027-04-06", "procurement-work-package-00-02, component-crane"],
  ["commitment-04", "riverside-tower-site-offices", "Stair, landing and ramp fabrication", "organization-05", "Purchase order", "construction-work-package-00.2", 31300, 31300, 0, "On hold", "2027-04-02", "procurement-work-package-00-03, component-stair, component-ramp, potential-change-02"],
  ["commitment-05", "riverside-tower-site-offices", "Gravel pad and site grading", "organization-08", "Subcontract", "construction-work-package-00.1", 52000, 49800, 41300, "Committed", "2027-03-25", "component-pad"],
  ["commitment-06", "riverside-tower-site-offices", "Temporary power", "organization-04", "Subcontract", "construction-work-package-00.3", 30000, 28400, 0, "Committed", "2027-04-08", "engineering-work-package-00-electrical-01"],
  ["commitment-07", "riverside-tower", "Shoring and tiebacks", "organization-08", "Subcontract", "construction-work-package-01.1", 6400000, 6180000, 0, "Committed", "2027-04-01", "engineering-work-package-01-structural-01, rfi-007, potential-change-03"],
  ["commitment-08", "riverside-tower", "Mechanical: letter of intent", "organization-04", "Letter of intent", "riverside-tower.6", 24800000, 24100000, 0, "Pending", "", ""],
  ["commitment-09", "riverside-tower", "Window wall", "", "Tender", "construction-work-package-03.3", 31400000, 0, 0, "In tender", "", "engineering-work-package-03-architectural-01, risk-05"],
  ["commitment-10", "lakeview-warehouse", "Structural steel, second fabricator", "organization-05", "Purchase order", "", 1180000, 1226000, 980000, "Committed", "2027-05-10", "lesson-01"],
  ["commitment-11", "pipe-rack-pr-12", "Gate valve V-102", "", "Purchase order", "", 84000, 84000, 0, "Late", "2027-02-20", "risk-09, rfi-014"],
  ["commitment-12", "project-office-construction", "Master rental agreement: site trailers and washroom trailers, 2026 to 2029", "organization-06", "Master agreement", "", 1900000, 1840000, 612000, "Committed", "2026-01-15", "assumption-11, procedure-13, risk-11"],
  ["commitment-13", "project-office-construction", "Standing offer: portable toilets, hand-wash stations, pump-outs and washroom cleaning", "organization-16", "Standing offer", "", 420000, 400000, 96000, "Committed", "2026-03-01", "procedure-14, standard-requirement-02, standard-requirement-03, standard-requirement-04"],
  ["commitment-14", "project-office-construction", "Temporary works engineering retainer: the standard compound", "organization-03", "Subcontract", "", 240000, 226000, 151000, "Committed", "2026-02-01", "design-package-standard-compound, design-package-standard-stair-and-ramp"],
  ["commitment-15", "project-office-construction", "Standing offer: propane cylinders and exchanges, all sites", "organization-17", "Standing offer", "", 90000, 84000, 31000, "Committed", "2026-10-01", "procedure-12, lesson-09"],
  ["commitment-16", "northshore-office-campus", "Campus civil works: pad, parking and services", "", "Tender", "northshore-office-campus.2", 1950000, 0, 0, "In tender", "", "design-package-northshore-01"],
  ["commitment-17", "northshore-office-campus", "Modular offices: 24 modules, seven-year lease", "organization-18", "Lease", "northshore-office-campus.3", 4100000, 3880000, 0, "Pending", "", "procurement-work-package-northshore-2-01, potential-change-04, design-package-northshore-02"],
  ["commitment-18", "lakeview-site-office", "Call-up: office trailer and washroom trailer, Lakeview", "organization-06", "Call-up", "lakeview-site-office.2", 52000, 49600, 15200, "Committed", "2027-03-15", "commitment-12, trailer-201, trailer-202"],
  ["commitment-19", "lakeview-expansion-site-office", "Call-up: extend trailer-201 and trailer-202 nine months and re-site them", "organization-06", "Call-up", "lakeview-expansion-site-office.1", 52000, 46400, 0, "Pending", "", "commitment-12, decision-06, potential-change-05"],
  ["commitment-20", "sunfield-site-trailer", "Call-up: pump-outs for trailer-401's washroom, Guelph", "organization-16", "Call-up", "sunfield-site-trailer.2", 6000, 5400, 3600, "Committed", "2027-02-15", "commitment-13, trailer-401"],
  ["commitment-21", "glenridge-site-offices", "Call-up: Glenridge compound, four trailers", "organization-06", "Call-up", "glenridge-site-offices.2", 131000, 131000, 131000, "Closed", "2025-08-15", "commitment-12"],
  ...islandCost.commitments,
]);
export const actions = R(["id", "project", "title", "owner", "due", "status", "from", "links"], [
  ["action-01", "riverside-tower-site-offices", "requirement-201: redesign the stair for a 180 mm rise, or explain why not", "Luc Gagnon", "2027-04-09", "Open", "meeting-13", "requirement-201, rfi-002, component-stair"],
  ["action-02", "riverside-tower-site-offices", "requirement-203: raise the landing's guard to 1070 mm", "Luc Gagnon", "2027-04-09", "Open", "meeting-13", "requirement-203, rfi-003, component-stair"],
  ["action-03", "riverside-tower-site-offices", "requirement-301: lengthen the ramp or add a lift: it needs 16.5 m at 1 in 15", "Priya Raman", "2027-04-16", "Open", "meeting-13", "requirement-301, rfi-004, component-ramp"],
  ["action-04", "riverside-tower-site-offices", "requirement-101: two more toilets for the peak, or confirm the tower's crew", "Marc Tremblay", "2027-04-23", "Open", "meeting-13", "requirement-101, assumption-01, potential-change-01"],
  ["action-05", "riverside-tower-site-offices", "Issue the lift plan for the upper office, with the line's limit of approach marked", "Sam Okoro", "2027-04-20", "Open", "meeting-14", "requirement-105, procedure-03, procedure-04, activity-upper"],
  ["action-06", "riverside-tower-site-offices", "Spotter and goal posts on the north edge before the crane arrives", "Grace Mensah", "2027-04-20", "Open", "meeting-14", "procedure-04, safety-03"],
  ["action-07", "riverside-tower-site-offices", "Plate load tests at four cribs", "Marc Tremblay", "2027-04-26", "Open", "rfi-001", "rfi-001, requirement-206, assumption-04"],
  ["action-08", "riverside-tower", "Get the neighbour's encroachment agreement signed", "Daniel Kim", "2027-04-30", "Open", "meeting-12", "rfi-007, risk-03"],
  ["action-09", "riverside-tower", "Send the window wall tender addendum on embeds", "Aiko Tanaka", "2027-04-23", "Open", "meeting-12", "rfi-010, commitment-09"],
  ["action-10", "riverside-tower-site-offices", "Book the compound walk with the owner for 03MAY2027", "Priya Raman", "2027-04-26", "Done", "meeting-12", "activity-open"],
  ["action-11", "riverside-tower-site-offices", "Post the fire safety plan and muster point", "Grace Mensah", "2027-04-28", "Done", "meeting-14", "requirement-405"],
  ["action-12", "riverside-tower-site-offices", "Inspect the panel's working space when power is on", "Jen Walsh", "2027-04-28", "Open", "meeting-13", "requirement-406"],
  ["action-13", "pipe-rack-pr-12", "Approve an alternate source for V-102", "Omar Haddad", "2027-04-16", "Open", "meeting-11", "rfi-014, risk-09"],
  ["action-14", "sunfield-fourplex", "Close the 14 deficiencies", "Luc Gagnon", "2027-05-14", "Open", "", "punch-01, punch-02"],
  ["action-15", "riverside-tower-site-offices", "requirement-107: make one washroom trailer facility women-only, with its own lock and sign", "Marc Tremblay", "2027-04-23", "Open", "meeting-16", "requirement-107, standard-requirement-02, component-wash"],
  ["action-16", "project-office-construction", "Issue the standard compound rev 4: 180 mm risers, 1070 mm guard, switchback ramp, toilets sized to the host's peak", "Rui Costa", "2027-05-28", "Open", "meeting-16", "design-package-standard-compound, design-package-standard-stair-and-ramp, decision-05, standard-requirement-01, standard-requirement-05, standard-requirement-06, standard-requirement-07"],
  ["action-17", "northshore-office-campus", "requirement-northshore-107: price eight more modules from Modulink", "Andre Bouchard", "2027-04-30", "Open", "meeting-17", "requirement-northshore-107, potential-change-04, commitment-17"],
  ["action-18", "northshore-office-campus", "Size the holding tanks and apply for the sewage system permit", "Andre Bouchard", "2027-04-16", "Open", "meeting-17", "rfi-016, permit-07, submittal-09"],
  ["action-19", "project-office-construction", "Book trailer-201 and trailer-202 for the Lakeview expansion; no off-hire", "Farah Siddiqui", "2027-04-30", "Open", "meeting-16", "decision-06, commitment-19, trailer-201, trailer-202"],
  ["action-20", "sunfield-site-trailer", "Book trailer-401's removal for 28MAY2027, after the deficiency walk", "Luc Gagnon", "2027-05-07", "Open", "", "activity-sunfield-trailer-remove, trailer-401"],
  ["action-21", "project-office-construction", "Put the 2023 washroom amendments into the set-up and servicing procedures", "Grace Mensah", "2027-04-16", "Done", "meeting-16", "procedure-11, procedure-14, standard-requirement-02, standard-requirement-04"],
  ["action-22", "project-office-construction", "Pre-qualify a second trailer yard", "Omar Haddad", "2027-06-30", "Open", "meeting-16", "risk-11, lesson-01"],
  ...islandRecords.actions,
]);
export const meetings = R(["id", "project", "title", "kind", "on", "chair", "attendees", "status", "items"], [
  ["meeting-11", "pipe-rack-pr-12", "Pipe rack weekly #9", "Project", "2027-04-08", "Omar Haddad", "Omar Haddad, client engineer, Northgate Steel", "Issued", [["Info", "Valve V-102 is five weeks late at the supplier.", "commitment-11"], ["Action", "Approve an alternate source for V-102.", "action-13"], ["Info", "Module ship date at risk; float now 2 weeks.", "milestone-pipe-rack-pr-12-2, risk-09"]]],
  ["meeting-12", "riverside-tower", "Owner-architect-contractor meeting #12", "OAC", "2027-04-14", "Priya Raman", "Daniel Kim, Aiko Tanaka, Rui Costa, Priya Raman, Nadia Petrov", "Issued", [["Info", "Site offices on track to open 03MAY2027.", "activity-open"], ["Decision", "Shoring stays as designed if the encroachment agreement is signed by 30APR2027; rakers otherwise.", "decision-03"], ["Action", "Neighbour's encroachment agreement.", "action-08"], ["Action", "Window wall tender addendum on embeds.", "action-09"], ["Action", "Book the compound walk with the owner.", "action-10"]]],
  ["meeting-13", "riverside-tower-site-offices", "Design review: the compound against its requirements", "Design review", "2027-04-07", "Priya Raman", "Priya Raman, Rui Costa, Aiko Tanaka, Marc Tremblay, Luc Gagnon", "Issued", [["Info", "Four requirements not met as drawn: requirement-101, requirement-201, requirement-203, requirement-301. The model flags them; none is fixed until we decide. All four come from the standard's rev 3.", "requirement-101, requirement-201, requirement-203, requirement-301"], ["Action", "Stair at 180 mm risers.", "action-01"], ["Action", "Guard to 1070 mm.", "action-02"], ["Action", "Ramp: length or a lift.", "action-03"], ["Action", "Two more toilets, or confirm the crew.", "action-04"], ["Action", "Panel working space once power is on.", "action-12"]]],
  ["meeting-14", "riverside-tower", "Safety committee, April", "Safety", "2027-04-15", "Grace Mensah", "Grace Mensah, Sam Okoro, Marc Tremblay, worker reps", "Issued", [["Info", "The crane will work 3 m from a live 27.6 kV line; limiter at 32° of luff.", "requirement-105, procedure-04"], ["Action", "Lift plan with the limit of approach.", "action-05"], ["Action", "Spotter and goal posts on the north edge.", "action-06"], ["Action", "Post the fire safety plan.", "action-11"], ["Info", "One near miss: an unsecured gate swung in the wind.", "safety-02"]]],
  ["meeting-15", "riverside-tower-site-offices", "Pull plan: site offices to open", "Planning", "2027-04-19", "Priya Raman", "Trades in TaskIAP Interactive Planning", "Draft", [["Info", "Pulled from 03MAY2027 back to today in TaskIAP Interactive Planning; 9 commitments made.", "activity-open"], ["Decision", "The stair waits for engineering-work-package-00-structural-01 rev B; the ramp starts on the platform.", "decision-04"]]],
  ["meeting-16", "project-office-construction", "Project Office Construction portfolio review, April", "Portfolio", "2027-04-16", "Farah Siddiqui", "Farah Siddiqui, Marc Tremblay, Andre Bouchard, Luc Gagnon, Omar Haddad, Rui Costa, Grace Mensah", "Issued", [["Info", "riverside-tower-site-offices opens 03MAY2027. Four requirements not met as drawn, all from the standard's rev 3: the toilet count, the stair, the guard and the ramp.", "riverside-tower-site-offices, requirement-101, requirement-201, requirement-203, requirement-301"], ["Decision", "Rev 4 of the standard fixes the stair, guard and ramp and sizes toilets to the host's peak crew; every compound from northshore-office-campus on is built to it.", "decision-05"], ["Action", "Issue rev 4.", "action-16"], ["Info", "The 2023 washroom amendments: a women-only facility where five or more toilets are required, a clean-up facility with each single toilet, menstrual products at 20 workers for 3 months. Riverside needs a women-only facility.", "standard-requirement-02, standard-requirement-03, standard-requirement-04, requirement-107"], ["Action", "Women-only facility at Riverside.", "action-15"], ["Action", "Amendments into the procedures.", "action-21"], ["Info", "Fleet: nine trailers, six on site, two in the yard, one in repair. Lakeview keeps trailer-201 and trailer-202 for its expansion.", "trailer-201, trailer-202, trailer-302, risk-12"], ["Decision", "Keep the Lakeview trailers on the lot.", "decision-06"], ["Action", "Book them for the expansion.", "action-19"], ["Action", "A second trailer yard.", "action-22"], ["Info", "Northshore's campus is short of floor for 220 staff at 24 modules.", "requirement-northshore-107, action-17"]]],
  ["meeting-17", "northshore-office-campus", "Campus design review #2", "Design review", "2027-04-13", "Andre Bouchard", "Andre Bouchard, Rui Costa, Ravi Shah, Grace Mensah, Sam Okoro", "Issued", [["Info", "24 modules give 1,608 m²: 172 people at the Building Code's office load; 220 need 31 modules.", "requirement-northshore-107, assumption-12"], ["Action", "Price eight more modules.", "action-17"], ["Info", "No sanitary main: holding tanks, a Class 5 sewage system with its own permit.", "rfi-016, permit-07"], ["Action", "Size the tanks and apply for the permit.", "action-18"], ["Info", "The 44 kV line on the township road crosses the module delivery route; the lift plan keeps the 3 m limit.", "requirement-northshore-105"]]],
  ["meeting-18", "lakeview-site-office", "Site office walk, Lakeview", "Project", "2027-04-09", "Marc Tremblay", "Marc Tremblay, Paul Okafor (Clearwater), warehouse foreman", "Issued", [["Info", "The washroom trailer's tank alarm tripped twice in a week; pump-outs moved to twice weekly.", "issue-04, change-order-004"], ["Info", "Skirting loose on the office trailer's west side.", "punch-07"]]],
  ...islandRecords.meetings,
]);
export const requirements = R(["id", "project", "title", "source", "verify", "need", "have", "status", "from", "links"], [
  ["need-1", "riverside-tower-site-offices", "Everyone on site goes home safe", "Project charter", "Review", "", "", "Not met", ""],
  ["need-2", "riverside-tower-site-offices", "Anyone can reach and use the offices", "Project charter", "Review", "", "", "Not met", ""],
  ["need-3", "riverside-tower-site-offices", "The offices stand up, and people can get out", "Project charter", "Review", "", "", "Not met", ""],
  ["need-4", "riverside-tower-site-offices", "A secure compound that keeps its hazards apart", "Project charter", "Review", "", "", "Open", ""],
  ["requirement-101", "riverside-tower-site-offices", "Toilets for the tower's peak crew", "O. Reg. 213/91 s.29.1", "Analysis", "10 toilets", "8", "Not met", "need-1", "standard-requirement-01, component-wash, component-toilets, assumption-01, action-04"],
  ["requirement-102", "riverside-tower-site-offices", "A worker trained in first aid on each shift", "Reg. 1101 s.9", "Analysis", "1", "1", "Met", "need-1", "standard-requirement-12"],
  ["requirement-103", "riverside-tower-site-offices", "Guardrail at least 0.9 m", "O. Reg. 213/91 s.26.3", "Analysis", "900 mm", "1000 mm", "Met", "need-1", "component-stair"],
  ["requirement-104", "riverside-tower-site-offices", "Guardrail no higher than 1.1 m", "O. Reg. 213/91 s.26.3", "Analysis", "1100 mm", "1000 mm", "Met", "need-1", "component-stair"],
  ["requirement-105", "riverside-tower-site-offices", "The crane 3 m clear of the live line", "O. Reg. 213/91 s.188", "Analysis", "3000 mm", "7198 mm at rest", "Met", "need-1", "component-crane, component-line, rfi-005, procedure-04, standard-requirement-08"],
  ["requirement-201", "riverside-tower-site-offices", "Stair risers no higher than 180 mm", "OBC 3.4.6.8", "Analysis", "≤ 180 mm", "198 mm", "Not met", "need-3", "component-stair, rfi-002, action-01, standard-requirement-05"],
  ["requirement-202", "riverside-tower-site-offices", "Treads at least 280 mm", "OBC 3.4.6.8", "Analysis", "280 mm", "280 mm", "Met", "need-3", "component-stair, standard-requirement-05"],
  ["requirement-203", "riverside-tower-site-offices", "Exterior guard at least 1070 mm", "OBC 3.3.1.18", "Analysis", "1070 mm", "1000 mm", "Not met", "need-3", "component-stair, rfi-003, action-02, standard-requirement-06"],
  ["requirement-204", "riverside-tower-site-offices", "Exits from the upper office", "OBC 3.4.2.1", "Analysis", "1", "1", "Met", "need-3", "component-upper"],
  ["requirement-205", "riverside-tower-site-offices", "Stacked offices tied down for the wind", "OBC 4.1.7", "Analysis", "", "", "Open", "need-3", "rfi-006, component-upper, standard-requirement-13"],
  ["requirement-206", "riverside-tower-site-offices", "The pad carries the cribs: 75 kPa", "Geotechnical report GR-02", "Test", "", "", "Open", "need-3", "rfi-001, action-07, component-pad"],
  ["requirement-301", "riverside-tower-site-offices", "The ramp no steeper than 1 in 15", "AODA, O. Reg. 191/11 s.80.24", "Analysis", "1 in 15", "1 in 10.9", "Not met", "need-2", "component-ramp, rfi-004, action-03, standard-requirement-07"],
  ["requirement-302", "riverside-tower-site-offices", "Doors at least 850 mm clear", "OBC 3.8.3.3", "Analysis", "850 mm", "850 mm", "Met", "need-2"],
  ["requirement-303", "riverside-tower-site-offices", "A barrier-free stall in the washroom trailer", "OBC 3.8.2.3", "Inspection", "", "", "Met", "need-2", "rfi-012, component-wash"],
  ["requirement-401", "riverside-tower-site-offices", "An extinguisher at each trailer", "Ontario Fire Code 5.6", "Analysis", "3", "3", "Met", "need-4", "component-ext, standard-requirement-09"],
  ["requirement-402", "riverside-tower-site-offices", "3 m between trailers", "Owner's site standard SS-04", "Analysis", "3000 mm", "5380 mm", "Met", "need-4", "standard-requirement-10"],
  ["requirement-403", "riverside-tower-site-offices", "Propane 3 m from any trailer", "Owner's site standard SS-04", "Analysis", "3000 mm", "3080 mm", "Met", "need-4", "component-tank, standard-requirement-11"],
  ["requirement-404", "riverside-tower-site-offices", "Hoarding 1.8 m high", "Owner's site standard SS-04", "Analysis", "1800 mm", "1830 mm", "Met", "need-4", "component-fence"],
  ["requirement-405", "riverside-tower-site-offices", "A fire safety plan posted", "Ontario Fire Code 5.6", "Inspection", "", "", "Met", "need-4", "action-11"],
  ["requirement-406", "riverside-tower-site-offices", "1 m clear in front of the panel", "OESC Rule 2-308", "Inspection", "", "", "Open", "need-4", "action-12"],
  ["requirement-tower-01", "riverside-tower", "Building height within the zoning by-law's 82 m", "Zoning by-law (site-specific)", "Analysis", "≤ 82 m", "79.6 m", "Met", ""],
  ["requirement-tower-02", "riverside-tower", "Green standard, tier 1 energy", "Municipal green standard", "Analysis", "", "", "Open", "", "engineering-work-package-03-architectural-01"],
  ["requirement-tower-03", "riverside-tower", "412 suites, 15% three-bedroom", "Owner's brief", "Review", "62", "64", "Met", ""],
  ["requirement-107", "riverside-tower-site-offices", "A women-only washroom facility", "O. Reg. 213/91 s.29.1 (O. Reg. 61/23)", "Inspection", "1, as 10 toilets are required", "0 designated", "Open", "need-1", "standard-requirement-02, component-wash, action-15"],
  ["requirement-108", "riverside-tower-site-offices", "A clean-up facility with each portable toilet", "O. Reg. 213/91 s.29.2", "Inspection", "4", "4 (units with hand-wash)", "Met", "need-1", "standard-requirement-03, component-toilets, commitment-02"],
  ["requirement-109", "riverside-tower-site-offices", "Menstrual products in the washrooms", "O. Reg. 213/91 s.28.1", "Inspection", "", "", "Met", "need-1", "standard-requirement-04, commitment-13"],
  ["standard-requirement-01", "project-office-construction", "Toilets: one for each 15 workers or fewer, sized to the host job's peak crew", "O. Reg. 213/91 s.29.1", "Analysis", "⌈peak ÷ 15⌉", "rev 3: a fixed 8", "Revising", "", "design-package-standard-compound, requirement-101, requirement-northshore-101, requirement-lakeview-expansion-101, action-16"],
  ["standard-requirement-02", "project-office-construction", "A women-only facility wherever five or more toilets are required", "O. Reg. 213/91 s.29.1 (O. Reg. 61/23)", "Inspection", "1 at 5 or more", "rev 3: none designated", "Revising", "", "requirement-107, requirement-northshore-102, procedure-14"],
  ["standard-requirement-03", "project-office-construction", "A clean-up facility with each single-toilet facility", "O. Reg. 213/91 s.29.2", "Inspection", "1 each", "portable toilets ordered with hand-wash", "In the standard", "", "requirement-108, commitment-13"],
  ["standard-requirement-04", "project-office-construction", "Menstrual products where 20 or more workers work 3 months or more", "O. Reg. 213/91 s.28.1", "Inspection", "", "stocked under commitment-13", "In the standard", "", "requirement-109, procedure-14"],
  ["standard-requirement-05", "project-office-construction", "Stair risers no higher than 180 mm, treads at least 280 mm", "OBC 3.4.6.8", "Analysis", "≤ 180 mm, ≥ 280 mm", "rev 3: 198 mm", "Revising", "", "design-package-standard-stair-and-ramp, requirement-201, requirement-202, lesson-11"],
  ["standard-requirement-06", "project-office-construction", "Exterior guards at least 1070 mm", "OBC 3.3.1.18", "Analysis", "1070 mm", "rev 3: 1000 mm", "Revising", "", "design-package-standard-stair-and-ramp, requirement-203"],
  ["standard-requirement-07", "project-office-construction", "A barrier-free ramp no steeper than 1 in 15", "AODA, O. Reg. 191/11 s.80.24", "Analysis", "1 in 15", "rev 3: 1 in 10.9", "Revising", "", "design-package-standard-stair-and-ramp, requirement-301, requirement-northshore-104"],
  ["standard-requirement-08", "project-office-construction", "Cranes 3 m from lines of 750 V to 150 kV", "O. Reg. 213/91 s.188", "Analysis", "3000 mm", "lift plan per site", "In the standard", "", "requirement-105, requirement-northshore-105, procedure-04"],
  ["standard-requirement-09", "project-office-construction", "An extinguisher at each trailer", "Ontario Fire Code 5.6", "Inspection", "1 each", "1 each", "In the standard", "", "requirement-401"],
  ["standard-requirement-10", "project-office-construction", "3 m between trailers not joined by a fire separation", "Company site standard SS-04", "Analysis", "3000 mm", "5380 mm", "In the standard", "", "requirement-402"],
  ["standard-requirement-11", "project-office-construction", "Propane 3 m from any trailer, cylinders secured", "Company site standard SS-04, after CSA B149.1", "Inspection", "3000 mm", "3080 mm", "In the standard", "", "requirement-403, procedure-12, lesson-10"],
  ["standard-requirement-12", "project-office-construction", "A worker trained in first aid on each shift", "Reg. 1101", "Analysis", "1", "per site", "In the standard", "", "requirement-102"],
  ["standard-requirement-13", "project-office-construction", "Stacked offices tied down for the site's wind", "OBC 4.1.7, SB-1", "Analysis", "", "per site in rev 3", "Revising", "", "requirement-205, rfi-018"],
  ["requirement-northshore-101", "northshore-office-campus", "Toilets for 220 staff", "O. Reg. 213/91 s.29.1", "Analysis", "15 toilets", "16", "Met", "", "standard-requirement-01, assumption-12"],
  ["requirement-northshore-102", "northshore-office-campus", "Women-only facilities", "O. Reg. 213/91 s.29.1 (O. Reg. 61/23)", "Inspection", "at least 1", "one washroom per storey", "Met", "", "standard-requirement-02"],
  ["requirement-northshore-103", "northshore-office-campus", "A clean-up facility with each toilet", "O. Reg. 213/91 s.29.2", "Inspection", "16", "16 (a basin in each washroom)", "Met", "", "standard-requirement-03"],
  ["requirement-northshore-104", "northshore-office-campus", "Barrier-free route from parking to each module, ramps 1 in 15", "AODA, O. Reg. 191/11 s.80.24", "Analysis", "1 in 15", "", "Open", "", "standard-requirement-07, design-package-northshore-01"],
  ["requirement-northshore-105", "northshore-office-campus", "Module lifts 3 m clear of the 44 kV road line", "O. Reg. 213/91 s.188", "Analysis", "3000 mm", "", "Open", "", "standard-requirement-08, activity-northshore-ground"],
  ["requirement-northshore-106", "northshore-office-campus", "Access controlled at the gatehouse before the approval", "Owner's security standard (fictional)", "Inspection", "", "", "Open", "", "northshore-office-campus.4"],
  ["requirement-northshore-107", "northshore-office-campus", "Office floor for 220 at the Building Code's office load", "OBC Table 3.1.17.1", "Analysis", "2,046 m² (9.3 m² each)", "1,608 m² (24 modules)", "Not met", "", "assumption-12, action-17, potential-change-04, design-package-northshore-02"],
  ["requirement-lakeview-expansion-101", "lakeview-expansion-site-office", "Toilets for the expansion's peak crew of 30", "O. Reg. 213/91 s.29.1", "Analysis", "2 toilets", "3", "Met", "", "standard-requirement-01, trailer-202"],
  ["requirement-lakeview-expansion-102", "lakeview-expansion-site-office", "3 m between the re-sited trailers", "Company site standard SS-04", "Analysis", "3000 mm", "4200 mm", "Met", "", "standard-requirement-10"],
  ["requirement-lakeview-101", "lakeview-site-office", "Toilets for the warehouse's peak crew of 31", "O. Reg. 213/91 s.29.1", "Analysis", "3 toilets", "3", "Met", "", "standard-requirement-01, trailer-202"],
  ...islandRecords.requirements,
]);
export const packages = R(["id", "project", "title", "discipline", "firm", "rev", "status", "planned", "forecast", "cwp", "links"], [
  ["design-package-civil-01", "riverside-tower-site-offices", "Compound layout and civil", "Civil", "organization-03", "C", "Issued for construction", "2027-03-12", "2027-03-12", "construction-work-package-00.1", "engineering-work-package-00-civil-01"],
  ["design-package-structural-01", "riverside-tower-site-offices", "Stair, landing and ramp (temporary works)", "Structural", "organization-03", "B", "In revision", "2027-03-26", "2027-04-23", "construction-work-package-00.2", "engineering-work-package-00-structural-01, rfi-002, rfi-003, rfi-004"],
  ["design-package-electrical-01", "riverside-tower-site-offices", "Temporary power", "Electrical", "organization-03", "A", "Issued for construction", "2027-04-02", "2027-04-01", "construction-work-package-00.3", "engineering-work-package-00-electrical-01"],
  ["design-package-structural-10", "riverside-tower", "Shoring and tiebacks", "Structural", "organization-03", "C", "Issued for construction", "2027-03-31", "2027-03-31", "construction-work-package-01.1", "engineering-work-package-01-structural-01, rfi-007"],
  ["design-package-structural-20", "riverside-tower", "Foundations and core walls", "Structural", "organization-03", "B", "Issued for review", "2027-05-14", "2027-05-28", "construction-work-package-01.2", "engineering-work-package-01-structural-02, rfi-008"],
  ["design-package-structural-30", "riverside-tower", "Podium and transfer slab", "Structural", "organization-03", "A", "In design", "2027-08-27", "2027-08-27", "construction-work-package-02.1", "rfi-009"],
  ["design-package-architectural-01", "riverside-tower", "Window wall performance specification", "Architectural", "organization-02", "A", "Issued for tender", "2027-03-19", "2027-03-19", "construction-work-package-03.3", "engineering-work-package-03-architectural-01, rfi-010"],
  ["design-package-mechanical-01", "riverside-tower", "Mechanical: risers and central plant", "Mechanical", "organization-04", "0", "In design", "2027-07-30", "2027-08-13", "riverside-tower.6", ""],
  ["design-package-architectural-10", "riverside-tower", "Suite layouts, levels 4 to 24", "Architectural", "organization-02", "B", "Issued for review", "2027-06-11", "2027-06-11", "riverside-tower.7", "requirement-tower-03"],
  ["design-package-standard-compound", "project-office-construction", "The standard site office compound (the Xtrůd model)", "Temporary works", "organization-03", "3", "In revision", "2027-05-28", "2027-05-28", "", "standard-requirement-01, standard-requirement-02, standard-requirement-13, decision-05, action-16, commitment-14"],
  ["design-package-standard-stair-and-ramp", "project-office-construction", "Standard stair, landing and ramp detail", "Structural", "organization-03", "C", "In revision", "2027-05-14", "2027-05-28", "", "standard-requirement-05, standard-requirement-06, standard-requirement-07, design-package-structural-01, rfi-002, rfi-003, rfi-004"],
  ["design-package-northshore-01", "northshore-office-campus", "Campus site plan and civil", "Civil", "organization-03", "A", "In design", "2027-06-04", "2027-06-18", "construction-work-package-northshore-1.1", "engineering-work-package-northshore-1-civil-01, requirement-northshore-104, rfi-016"],
  ["design-package-northshore-02", "northshore-office-campus", "Modular office layout and structure, 24 modules", "Architectural", "organization-18", "B", "Issued for review", "2027-05-07", "2027-05-21", "construction-work-package-northshore-2.1", "engineering-work-package-northshore-2-architectural-01, requirement-northshore-107, rfi-015"],
  ["design-package-northshore-03", "northshore-office-campus", "Gatehouse and access control", "Electrical", "organization-03", "0", "In design", "2027-06-25", "2027-06-25", "northshore-office-campus.4", "requirement-northshore-106"],
  ["design-package-lakeview-expansion-01", "lakeview-expansion-site-office", "Re-siting layout, Lakeview east lot", "Civil", "organization-03", "A", "In design", "2027-08-27", "2027-08-27", "lakeview-expansion-site-office.1", "rfi-017, requirement-lakeview-expansion-102"],
  ...islandAwp.packages,
]);
export const inventory = R(["id", "project", "title", "unit", "ordered", "received", "issued", "location", "pwp", "po", "need", "status"], [
  ["inventory-01", "riverside-tower-site-offices", "Granular A", "t", 620, 620, 620, "Placed", "", "commitment-05", "2027-04-06", "Issued"],
  ["inventory-02", "riverside-tower-site-offices", "Timber cribs, 600 × 600", "ea", 12, 12, 12, "Placed", "", "commitment-05", "2027-04-14", "Issued"],
  ["inventory-03", "riverside-tower-site-offices", "Hoarding panels, 2.4 m", "ea", 50, 50, 38, "Laydown A", "", "", "2027-04-14", "Partly issued"],
  ["inventory-04", "riverside-tower-site-offices", "Stair and landing kit", "set", 1, 0, 0, "", "procurement-work-package-00-03", "commitment-04", "2027-04-23", "On hold"],
  ["inventory-05", "riverside-tower-site-offices", "Ramp kit, 12 m", "set", 1, 0, 0, "", "procurement-work-package-00-03", "commitment-04", "2027-04-23", "On hold"],
  ["inventory-06", "riverside-tower-site-offices", "Fire extinguishers, 5 kg ABC", "ea", 3, 3, 0, "Site office store", "", "", "2027-04-23", "Received"],
  ["inventory-07", "riverside-tower-site-offices", "Propane cylinder, 420 lb", "ea", 1, 0, 0, "", "", "", "2027-04-23", "On order"],
  ["inventory-08", "riverside-tower", "Soldier piles, HP 310 × 110", "t", 186, 0, 0, "", "", "commitment-07", "2027-05-10", "In transit"],
  ["inventory-09", "riverside-tower", "Tieback anchors, 7-strand", "ea", 240, 0, 0, "", "", "commitment-07", "2027-05-24", "On order"],
  ["inventory-10", "pipe-rack-pr-12", "Gate valve V-102, 8 inch, class 600", "ea", 1, 0, 0, "", "", "commitment-11", "2027-05-14", "Late"],
  ["inventory-11", "project-office-construction", "Hand-wash stations, two-basin, fleet spares", "ea", 6, 6, 4, "Yard, Vaughan", "", "commitment-13", "2027-04-19", "Partly issued"],
  ["inventory-12", "project-office-construction", "Fire extinguishers, 5 kg ABC, fleet spares", "ea", 12, 12, 7, "Yard, Vaughan", "", "", "2027-04-19", "Partly issued"],
  ["inventory-13", "project-office-construction", "Trailer stair kits, 180 mm risers (rev 4)", "set", 6, 0, 0, "", "", "commitment-14", "2027-06-01", "On order"],
  ["inventory-14", "project-office-construction", "Cylinder chains and wall brackets", "set", 20, 20, 9, "Yard, Vaughan", "", "commitment-15", "2027-04-19", "Partly issued"],
  ["inventory-15", "northshore-office-campus", "Granular A, campus pad and parking", "t", 0, 0, 0, "", "", "commitment-16", "2027-08-02", "Not ordered"],
  ["inventory-16", "northshore-office-campus", "Holding tanks, 9,000 L", "ea", 0, 0, 0, "", "procurement-work-package-northshore-1-01", "", "2027-08-16", "Not ordered"],
  ["inventory-17", "lakeview-expansion-site-office", "Timber cribs, 600 × 600, reused from lakeview-site-office", "ea", 8, 8, 0, "Lakeview, laydown", "", "", "2027-11-01", "Received"],
  ...islandAwp.inventory,
]);
export const lessons = R(["id", "project", "title", "happened", "learned", "category", "applied", "links"], [
  ["lesson-01", "lakeview-warehouse", "One fabricator is one point of failure", "The steel came three weeks late; a second fabricator recovered two of them at a 4% premium.", "Pre-qualify a second fabricator for any package on the critical path; carry the premium as a mitigation.", "Procurement", "riverside-tower shoring and window wall", "risk-01, risk-05, commitment-10"],
  ["lesson-02", "lakeview-warehouse", "Wind holds on roof sheets", "Four days lost to wind over 40 km/h on the roof.", "Plan roofing with a weather float; check the forecast in the look-ahead.", "Planning", "", ""],
  ["lesson-03", "sunfield-fourplex", "Price passive-house details at the start", "Airtightness details cost 6% more than carried; the blower door test passed first time.", "Carry the details in the first estimate; test early.", "Estimating", "opportunity-03", "opportunity-03"],
  ["lesson-04", "sunfield-fourplex", "Requirements checked in the model catch what reviews miss", "A stair riser over the code was caught in the model, not at inspection.", "Write the governing requirements into the model at concept; review the flags weekly.", "Design", "riverside-tower compound", "requirement-201, procedure-05"],
  ["lesson-05", "northshore-1", "Long-lead forgings set the path", "Turbine forgings came back at 30 months, not 24.", "Get vendor commitments before the schedule baseline.", "Procurement", "", "assumption-10, risk-10"],
  ["lesson-06", "pipe-rack-pr-12", "A late valve holds the whole module", "V-102 is five weeks late and the module can't ship without it.", "Treat tagged valves as critical-path procurement; expedite from award.", "Procurement", "", "risk-09"],
  ["lesson-07", "lakeview-warehouse", "Pull planning cut the steel-to-roof handoff", "The pull session found a 5-day overlap; the roof started a week early.", "Pull plan each phase with the trades in the room.", "Planning", "riverside-tower compound", "procedure-06"],
  ["lesson-08", "riverside-tower-site-offices", "Line voltage before the lift plan", "The lift plan waited a week for the line voltage.", "Ask the utility for the voltage at the locates request.", "Safety", "", "rfi-005, procedure-04"],
  ["lesson-09", "glenridge-site-offices", "Heating trailers on propane through a cold snap", "JAN2026: two cylinder exchanges a week, not one; propane came in $19,700 over.", "Size propane for the coldest month; put exchanges on one standing offer for every site.", "Estimating", "riverside-tower-site-offices, northshore-office-campus", "change-order-003, commitment-15"],
  ["lesson-10", "glenridge-site-offices", "Chain every cylinder", "A cylinder left unchained by the lunchroom trailer tipped in the wind.", "Chains and wall brackets go out with every cylinder; the set-up checklist checks them.", "Safety", "Every site", "safety-07, procedure-12, inventory-14"],
  ["lesson-11", "riverside-tower-site-offices", "Fix the standard, not each site", "Rev 3's toilet count, stair, guard and ramp failed four requirements at Riverside.", "Requirement flags go back into the standard model; each new compound starts from the fixed revision.", "Design", "northshore-office-campus (rev 4)", "decision-05, design-package-standard-compound, requirement-201"],
  ["lesson-12", "sunfield-site-trailer", "Plan the trailer's delivery path", "The float couldn't turn into the lot; trailer-401 was set from the street with a lane closure.", "Check the delivery path in the model with the truck's turning circle before the call-up.", "Planning", "lakeview-expansion-site-office", "procedure-11"],
  ...islandRecords.lessons,
]);
export const sops = R(["id", "project", "title", "owner", "rev", "effective", "review", "phase", "links"], [
  ["procedure-01", "", "Requests for information: raise, answer, close", "Priya Raman", "3", "2026-09-01", "2027-09-01", "All", "lesson-hi-03"],
  ["procedure-02", "", "Change management: PCO to change order", "Nadia Petrov", "2", "2026-09-01", "2027-09-01", "Construction", ""],
  ["procedure-03", "", "Critical lift planning", "Sam Okoro", "4", "2026-11-15", "2027-11-15", "Construction", "lesson-hi-03"],
  ["procedure-04", "", "Working near overhead power lines (O. Reg. 213/91 s.188)", "Grace Mensah", "2", "2027-01-10", "2028-01-10", "Construction", "lesson-hi-03"],
  ["procedure-05", "", "Requirements in the model: write, flag, decide", "Priya Raman", "1", "2027-03-01", "2028-03-01", "Design", "lesson-hi-08"],
  ["procedure-06", "", "Pull planning and the weekly work plan", "Tom Becker", "2", "2026-10-01", "2027-10-01", "Construction", "lesson-hi-06"],
  ["procedure-07", "", "IWP release: constraints cleared before the field", "Tom Becker", "1", "2027-02-01", "2028-02-01", "Construction", "installation-work-package-hi-general-1.1.02"],
  ["procedure-08", "", "Inspection and test plans", "Marc Tremblay", "3", "2026-08-01", "2027-08-01", "Construction", ""],
  ["procedure-09", "", "Commitments and authority limits", "Nadia Petrov", "2", "2026-09-01", "2027-03-01", "All", ""],
  ["procedure-10", "", "Lessons learned: capture at every milestone", "Priya Raman", "1", "2026-06-01", "2027-06-01", "All", ""],
  ["procedure-11", "", "Site office set-up: the standard compound, checked against the requirements library", "Farah Siddiqui", "4", "2027-04-16", "2028-04-16", "Construction", "activity-hi-site-offices"],
  ["procedure-12", "", "Propane on site: cylinders chained, 3 m from trailers, exchange log", "Grace Mensah", "2", "2026-03-01", "2027-03-01", "Construction", "lesson-hi-05, lesson-hi-04"],
  ["procedure-13", "", "Trailers: call-up, receiving inspection, off-hire", "Omar Haddad", "3", "2026-02-01", "2028-02-01", "All", "commitment-hi-06"],
  ["procedure-14", "", "Washroom servicing: pump-outs, cleaning log, women-only facility, menstrual products", "Grace Mensah", "1", "2027-04-16", "2028-04-16", "Construction", "interaction-hi-05"],
  ["procedure-15", "", "Relocating a compound: re-cribbing, re-inspection, permit amendment", "Marc Tremblay", "1", "2027-04-16", "2028-04-16", "Construction", "activity-hi-site-offices"],
  ["procedure-16", "", "Actions: agree, follow up, close", "Priya Raman", "1", "2027-04-19", "2028-04-19", "All", ""],
  ["procedure-17", "", "Risk management: identify, score, respond, review", "Nadia Petrov", "1", "2027-04-19", "2028-04-19", "All", ""],
]);
export const risks = R(["id", "project", "title", "cause", "effect", "owner", "p", "i", "cost", "days", "response", "status", "trend", "links"], [
  ["risk-01", "riverside-tower-site-offices", "The trailers come late", "One rental yard, a busy spring", "The crane waits; the job opens without offices", "Omar Haddad", 2, 3, 12000, 10, "A second yard on standby", "Closed", "down", "commitment-01, lesson-01"],
  ["risk-02", "riverside-tower-site-offices", "Wind stops the lift", "Spring fronts", "The upper office sets a day or more late", "Sam Okoro", 3, 2, 7400, 3, "Lift window 22APR2027 to 23APR2027; limiter and tag lines", "Watch", "flat", "activity-upper, rfi-006"],
  ["risk-03", "riverside-tower", "The neighbour won't sign for the tiebacks", "Encroachment under their lot", "Rakers in place of tiebacks: slower excavation", "Daniel Kim", 3, 5, 850000, 25, "Agreement by 30APR2027; raker design ready", "Open", "up", "rfi-007, action-08, potential-change-03"],
  ["risk-04", "riverside-tower", "Groundwater in the excavation", "Perched water at 6 m in BH-3", "Dewatering and a permit to take water", "Marc Tremblay", 3, 4, 420000, 15, "Monitoring wells in May", "Open", "flat", "construction-work-package-01.1"],
  ["risk-05", "riverside-tower", "Window wall lead time", "Two bidders, both busy", "Enclosure slips past the winter", "Nadia Petrov", 3, 4, 1200000, 30, "Award by August; pre-buy extrusions", "Open", "up", "commitment-09, lesson-01"],
  ["risk-06", "riverside-tower", "Steel and rebar prices", "Market", "Cost over the estimate", "Nadia Petrov", 3, 3, 410000, 0, "Lock rebar prices with the concrete trade", "Open", "flat", "assumption-05"],
  ["risk-07", "riverside-tower", "The tower cycle runs at 8 days, not 6", "Crew learning curve, winter", "Top-out 6 weeks late", "Tom Becker", 2, 5, 2100000, 30, "Jump forms; a heated enclosure", "Open", "flat", "assumption-09, activity-tower"],
  ["risk-08", "riverside-tower-site-offices", "Requirements not met hold the compound's occupancy", "Four flags open as drawn", "The offices can't be occupied on 03MAY2027", "Priya Raman", 3, 3, 24000, 5, "Actions action-01 to action-04 before 23APR2027", "Open", "down", "requirement-101, requirement-201, requirement-203, requirement-301"],
  ["risk-09", "pipe-rack-pr-12", "Valve V-102 late", "Supplier backlog", "The module can't ship", "Omar Haddad", 4, 4, 190000, 25, "Alternate supplier; expedite", "Open", "up", "commitment-11, rfi-014, lesson-06"],
  ["risk-10", "northshore-1", "Forgings over 30 months", "Few qualified vendors", "Critical path moves to the turbines", "Helen Brooks", 3, 5, 85000000, 180, "Reserve a forging slot now", "Open", "flat", "assumption-10, lesson-05"],
  ["risk-11", "project-office-construction", "One trailer yard supplies every site", "Arcbridge is our only source under commitment-12", "A busy spring leaves a job without offices", "Farah Siddiqui", 2, 4, 60000, 10, "Pre-qualify a second yard by June (action-22)", "Open", "flat", "commitment-12, lesson-01, action-22"],
  ["risk-12", "project-office-construction", "The fleet is two offices short in September", "trailer-301 and trailer-401 are the only spare offices; northshore-1's interim needs four", "northshore-1 mobilizes without offices for its first staff", "Farah Siddiqui", 4, 4, 38000, 14, "Reserve two from Arcbridge now; trailer-302 back from repair by August", "Open", "up", "assumption-14, trailer-301, trailer-302, activity-northshore-interim, issue-05"],
  ["risk-13", "project-office-construction", "Standard rev 4 late for Northshore", "Four requirement fixes and the tie-down question in one revision", "The campus is designed to rev 3's faults", "Rui Costa", 3, 3, 45000, 15, "Issue the stair detail first (design-package-standard-stair-and-ramp) and the rest by 28MAY2027", "Open", "flat", "design-package-standard-compound, action-16, rfi-018"],
  ["risk-14", "northshore-office-campus", "Holding tanks for 220 staff, for seven years", "No sanitary main (rfi-016)", "Pump-outs cost about $123,000 a year; a missed one closes washrooms", "Andre Bouchard", 4, 3, 140000, 0, "Three tanks with alarms; pump-outs on the standing offer (commitment-13)", "Open", "flat", "rfi-016, assumption-13, permit-07"],
  ["risk-15", "northshore-office-campus", "The campus isn't ready when Northshore mobilizes", "northshore-1 starts 01SEP2027; the campus is ready for 120 on 26NOV2027", "Up to 60 staff with nowhere to work for three months", "Andre Bouchard", 4, 4, 95000, 0, "Interim trailers from the fleet from 30AUG2027 (activity-northshore-interim)", "Open", "up", "activity-northshore-interim, risk-12, milestone-northshore-office-campus-3"],
  ["risk-16", "lakeview-expansion-site-office", "The expansion starts late; trailers sit idle", "Award letter only; contract not signed", "$5,100 a month for two idle trailers", "Marc Tremblay", 2, 2, 10200, 0, "Off-hire after four weeks idle", "Watch", "flat", "assumption-15"],
  ...islandRisks.risks,
]);
export const changes = R(["id", "project", "title", "kind", "reason", "value", "days", "status", "raised", "links"], [
  ["potential-change-01", "riverside-tower-site-offices", "Two more portable toilets for the tower's peak", "Potential change", "requirement-101: 10 needed for 140 workers (one for each 15), 8 rented; two more for 18 months", 7920, 0, "Pending", "2027-04-16", "requirement-101, action-04, commitment-02"],
  ["potential-change-02", "riverside-tower-site-offices", "Stair to 180 mm risers, 1070 mm guard, switchback ramp", "Potential change", "requirement-201, requirement-203 and requirement-301", 18600, 4, "Pending", "2027-04-16", "rfi-002, rfi-003, rfi-004, commitment-04"],
  ["potential-change-03", "riverside-tower", "Rakers in place of east tiebacks", "Potential change", "No encroachment agreement (rfi-007)", 850000, 25, "Draft", "2027-04-14", "rfi-007, risk-03, commitment-07"],
  ["change-order-001", "riverside-tower-site-offices", "200 A temporary service", "Change order", "rfi-011: sized for the tower crane", 6400, 0, "Approved", "2027-04-02", "rfi-011"],
  ["change-order-002", "lakeview-warehouse", "Second steel fabricator premium", "Change order", "Recovery of the late steel", 46000, -10, "Approved", "2027-05-20", "commitment-10, lesson-01"],
  ["change-order-003", "glenridge-site-offices", "Winter propane over the estimate", "Change order", "January's cold snap: two exchanges a week (lesson-09)", 19700, 0, "Approved", "2026-02-10", "lesson-09"],
  ["change-order-004", "lakeview-site-office", "Pump-outs twice weekly after the tank alarms", "Change order", "issue-04", 3600, 0, "Approved", "2027-04-12", "issue-04, commitment-13"],
  ["potential-change-04", "northshore-office-campus", "Eight more modules for 220 staff", "Potential change", "requirement-northshore-107: 31 modules needed at 9.3 m² a person; 32 keeps the two storeys even. Seven-year lease and setting.", 1050400, 0, "Pending", "2027-04-14", "requirement-northshore-107, action-17, commitment-17"],
  ["potential-change-05", "lakeview-expansion-site-office", "Re-site the Lakeview trailers in place of off-hire and new delivery", "Change order", "decision-06: two deliveries and two pick-ups saved", -5600, -5, "Approved", "2027-04-16", "decision-06, commitment-19"],
  ...islandCost.changes,
]);
export const submittals = R(["id", "project", "title", "from", "spec", "due", "status", "links", "reviewer"], [
  ["submittal-01", "riverside-tower-site-offices", "Stair and landing shop drawings", "organization-05", "Temporary works", "2027-04-21", "Waiting on design", "engineering-work-package-00-structural-01, commitment-04"],
  ["submittal-02", "riverside-tower-site-offices", "Ramp shop drawings", "organization-05", "Temporary works", "2027-04-21", "Waiting on design", "commitment-04"],
  ["submittal-03", "riverside-tower-site-offices", "Trailer anchorage", "organization-06", "Temporary works", "2027-04-20", "Submitted", "rfi-006"],
  ["submittal-04", "riverside-tower-site-offices", "Lift plan, upper office", "organization-07", "procedure-03", "2027-04-20", "Under review", "action-05"],
  ["submittal-05", "riverside-tower", "Shoring shop drawings", "organization-08", "31 50 00", "2027-04-26", "Under review", "engineering-work-package-01-structural-01"],
  ["submittal-06", "riverside-tower", "Concrete mix designs", "", "03 30 00", "2027-08-02", "Not yet due", ""],
  ["submittal-07", "riverside-tower", "Window wall mock-up", "", "08 44 13", "2027-11-15", "Not yet due", "rfi-010"],
  ["submittal-08", "northshore-office-campus", "Module structural drawings, sealed by an Ontario engineer", "organization-18", "Temporary works", "2027-05-21", "Not yet due", "design-package-northshore-02, rfi-015"],
  ["submittal-09", "northshore-office-campus", "Holding tank sizing and alarm details", "organization-16", "OBC Part 8", "2027-04-23", "Submitted", "rfi-016, permit-07"],
  ["submittal-10", "lakeview-expansion-site-office", "Re-cribbing layout", "organization-06", "Temporary works", "2027-09-10", "Not yet due", "rfi-017"],
  ...islandRecords.submittals,
]);
export const decisions = R(["id", "project", "title", "by", "on", "why", "links"], [
  ["decision-01", "riverside-tower-site-offices", "Concept: go", "Helen Brooks", "2027-02-15", "Offices on site from the first pour", ""],
  ["decision-02", "riverside-tower-site-offices", "Design: go, offices stacked", "Priya Raman", "2027-03-12", "The stack keeps the north half of the pad free for laydown", ""],
  ["decision-03", "riverside-tower", "Shoring as designed if the agreement is signed by 30APR2027", "Daniel Kim", "2027-04-14", "Tiebacks are faster; rakers are the fallback", "meeting-12, rfi-007"],
  ["decision-04", "riverside-tower-site-offices", "Stair waits for rev B; ramp starts on the platform", "Priya Raman", "2027-04-19", "Don't build what the requirements reject", "meeting-15, rfi-004"],
  ["decision-05", "project-office-construction", "The standard compound goes to rev 4 before Northshore", "Farah Siddiqui", "2027-04-16", "Rev 3 fails four requirements at Riverside; fix the standard once, not each site", "meeting-16, design-package-standard-compound, lesson-11"],
  ["decision-06", "lakeview-expansion-site-office", "Keep trailer-201 and trailer-202 on the Lakeview lot for the expansion", "Farah Siddiqui", "2027-04-16", "Saves two deliveries and two pick-ups ($5,600) and five days", "meeting-16, potential-change-05"],
  ["decision-07", "northshore-office-campus", "Two-storey modules, not stacked trailers, for the campus", "Andre Bouchard", "2027-03-19", "Seven years on site: a module lease beats trailer rent after year three", "commitment-17"],
  ...islandRecords.decisions,
]);
export const issues = R(["id", "project", "title", "owner", "raised", "status", "priority", "links"], [
  ["issue-01", "riverside-tower-site-offices", "The fabricator can't start until engineering-work-package-00-structural-01 rev B", "Luc Gagnon", "2027-04-16", "Open", "High", "engineering-work-package-00-structural-01, commitment-04, installation-work-package-00.2.04"],
  ["issue-02", "riverside-tower-site-offices", "Gate latch fails in high wind", "Marc Tremblay", "2027-04-15", "Resolved", "Medium", "safety-02, component-gate"],
  ["issue-03", "pipe-rack-pr-12", "Module ship date at risk", "Omar Haddad", "2027-04-08", "Open", "High", "risk-09, milestone-pipe-rack-pr-12-2"],
  ["issue-04", "lakeview-site-office", "The washroom trailer's tank alarm tripped twice in a week", "Marc Tremblay", "2027-04-07", "Resolved", "Medium", "change-order-004, trailer-202, meeting-18"],
  ["issue-05", "project-office-construction", "trailer-302's floor is soft at the door", "Omar Haddad", "2027-04-02", "Open", "Medium", "trailer-302, risk-12"],
  ...islandRecords.issues,
]);
export const safety = R(["id", "project", "title", "kind", "on", "by", "status", "links"], [
  ["safety-01", "riverside-tower-site-offices", "Crane will work near a live line: limit of approach marked", "Observation", "2027-04-12", "Sam Okoro", "Closed", "requirement-105, procedure-04"],
  ["safety-02", "riverside-tower-site-offices", "Near miss: the gate swung shut in the wind", "Near miss", "2027-04-14", "Marc Tremblay", "Closed", "issue-02, component-gate"],
  ["safety-03", "riverside-tower-site-offices", "Goal posts and spotter for the north edge", "Observation", "2027-04-16", "Grace Mensah", "Open", "action-06"],
  ["safety-04", "lakeview-warehouse", "Harness not tied off on the roof edge", "Observation", "2027-06-03", "Marc Tremblay", "Closed", ""],
  ["safety-05", "lakeview-warehouse", "Hand laceration, first aid only", "First aid", "2027-05-22", "Marc Tremblay", "Closed", ""],
  ["safety-06", "lakeview-site-office", "Ice on the office trailer's stair; salt bin added", "Observation", "2027-03-30", "Marc Tremblay", "Closed", "trailer-201"],
  ["safety-07", "glenridge-site-offices", "Near miss: an unchained propane cylinder tipped in the wind", "Near miss", "2026-11-04", "Luc Gagnon", "Closed", "lesson-10, procedure-12"],
  ["safety-08", "riverside-tower-site-offices", "Washroom trailer's barrier-free stall used for storage", "Observation", "2027-04-17", "Grace Mensah", "Open", "requirement-303, component-wash"],
  ...islandField.safety,
]);
export const punch = R(["id", "project", "title", "location", "trade", "status"], [
  ["punch-01", "sunfield-fourplex", "Upper east door closer adjustment", "Upper East", "Carpentry", "Open"],
  ["punch-02", "sunfield-fourplex", "Shutter track end stops missing", "South face", "Carpentry", "Open"],
  ["punch-03", "sunfield-fourplex", "Paint touch-up at the stair", "Stair", "Painting", "Closed"],
  ["punch-04", "glenridge-site-offices", "Re-sod the boulevard where the trailers stood", "Boulevard", "Landscaping", "Closed"],
  ["punch-05", "riverside-tower-site-offices", "Lower office door closer slams", "trailer-101", "Rental (Arcbridge)", "Open"],
  ["punch-06", "riverside-tower-site-offices", "Hand dryer in the washroom trailer not working", "trailer-103", "Rental (Arcbridge)", "Open"],
  ["punch-07", "lakeview-site-office", "Office trailer skirting loose on the west side", "trailer-201", "Rental (Arcbridge)", "Open"],
  ...islandField.punch,
]);
export const permits = R(["id", "project", "title", "authority", "applied", "issued", "expires", "status", "links"], [
  ["permit-01", "riverside-tower-site-offices", "Temporary building permit: stacked site offices", "organization-09", "2027-02-26", "2027-03-26", "2028-12-31", "Issued", "assumption-08"],
  ["permit-02", "riverside-tower-site-offices", "Hoarding on the public way", "organization-09", "2027-03-15", "2027-04-09", "2028-12-31", "Issued", ""],
  ["permit-03", "riverside-tower", "Shoring and excavation permit", "organization-09", "2027-03-29", "", "", "In review", "construction-work-package-01.1"],
  ["permit-04", "riverside-tower", "Crane swing over the neighbour (airspace)", "", "2027-04-05", "", "", "Waiting on agreement", "risk-03"],
  ["permit-05", "northshore-office-campus", "Site plan approval: project office campus", "organization-19", "2027-05-14", "", "", "To apply", "design-package-northshore-01"],
  ["permit-06", "northshore-office-campus", "Temporary building permit: 24 modules", "organization-19", "", "", "", "To apply", "design-package-northshore-02"],
  ["permit-07", "northshore-office-campus", "Sewage system permit: Class 5 holding tanks (OBC Part 8)", "organization-19", "", "", "", "To apply", "rfi-016, submittal-09, action-18"],
  ["permit-08", "lakeview-expansion-site-office", "Temporary building permit amendment: trailers re-sited", "organization-20", "", "", "", "To apply", "design-package-lakeview-expansion-01"],
  ["permit-09", "lakeview-site-office", "Temporary building permit: site office", "organization-20", "2027-03-08", "2027-03-19", "2027-10-31", "Issued", ""],
  ...islandRecords.permits,
]);
// ---------------------------------------------------------------- the trailer fleet, shared by Project Office Construction
// Each trailer is one record wherever it goes: which project has it, since and until when, and where it goes next.
export const fleet = R(["id", "project", "title", "kind", "size", "owner", "at", "since", "until", "rate", "status", "next", "links"], [
  ["trailer-101", "project-office-construction", "Office trailer, three offices (lower)", "Office", "3.66 × 18.3 m (12 × 60 ft)", "organization-06", "riverside-tower-site-offices", "2027-04-16", "2028-10-31", 1150, "On site", "Back to Arcbridge", "component-lower, commitment-01, punch-05"],
  ["trailer-102", "project-office-construction", "Office trailer, open plan (upper)", "Office", "3.66 × 18.3 m (12 × 60 ft)", "organization-06", "riverside-tower-site-offices", "2027-04-16", "2028-10-31", 1150, "On site", "Back to Arcbridge", "component-upper, commitment-01"],
  ["trailer-103", "project-office-construction", "Washroom trailer: 4 toilets, hand-wash, a barrier-free stall", "Washroom", "3.66 × 12.2 m (12 × 40 ft)", "organization-06", "riverside-tower-site-offices", "2027-04-16", "2028-10-31", 2400, "On site", "Back to Arcbridge", "component-wash, commitment-01, requirement-107, punch-06"],
  ["trailer-201", "project-office-construction", "Office trailer, two offices", "Office", "3.05 × 14.6 m (10 × 48 ft)", "organization-06", "lakeview-site-office", "2027-03-29", "2027-10-29", 2500, "On site", "lakeview-expansion-site-office from 01NOV2027, re-sited 40 m east", "commitment-18, decision-06, punch-07, safety-06"],
  ["trailer-202", "project-office-construction", "Washroom trailer: 2 toilets and a barrier-free stall", "Washroom", "2.44 × 6.1 m (8 × 20 ft)", "organization-06", "lakeview-site-office", "2027-03-29", "2027-10-29", 2600, "On site", "lakeview-expansion-site-office from 01NOV2027", "commitment-18, issue-04, requirement-lakeview-101, requirement-lakeview-expansion-101"],
  ["trailer-301", "project-office-construction", "Office trailer, two offices, owned", "Office", "3.05 × 14.6 m (10 × 48 ft)", "", "Yard, Vaughan", "2026-12-18", "", "", "In the yard", "northshore-office-campus interim offices, 23AUG2027", "risk-12, activity-northshore-interim"],
  ["trailer-302", "project-office-construction", "Office trailer, two offices, owned", "Office", "3.05 × 14.6 m (10 × 48 ft)", "", "Yard, Vaughan", "2026-12-18", "2027-08-06", "", "In repair", "northshore-office-campus interim offices, if the floor is fixed", "issue-05, risk-12"],
  ["trailer-401", "project-office-construction", "Office trailer with a washroom, owned", "Office", "3.05 × 9.75 m (10 × 32 ft)", "", "sunfield-site-trailer", "2027-02-22", "2027-05-28", "", "On site", "Yard, then northshore-office-campus interim offices", "commitment-20, action-20, lesson-12"],
  ["trailer-501", "project-office-construction", "Washroom and lunchroom trailer, owned", "Washroom", "3.66 × 18.3 m (12 × 60 ft)", "", "Yard, Vaughan", "2026-12-18", "", "", "In the yard", "northshore-office-campus interim, 23AUG2027", "risk-12"],
  ...islandField.fleet,
]);

// ---------------------------------------------------------------- estimating: the factors, the standard items, the offsite modules
// The factors every estimate of the company's is adjusted by, each with where it came from. Labour is the
// part weather, crew proficiency, location and the learning curve act on; the estimator corrections are what closed
// jobs say our estimates miss (actual ÷ estimate, by kind of cost).
export const factors = R(["id", "project", "title", "kind", "applies", "value", "basis", "links"], [
  ["factor-weather-winter", "", "Winter: December to March", "Weather", "labour hours", 1.25, "Cold, snow clearing and short days; the island's own records, 2024 to 2026", "lesson-hi-04"],
  ["factor-weather-shoulder", "", "Shoulder months: November and April", "Weather", "labour hours", 1.10, "Rain and frost; our own set-up records", ""],
  ["factor-weather-summer", "", "May to October", "Weather", "labour hours", 1.00, "The base", ""],
  ["factor-crew-experienced", "", "A crew that has set the standard compound before", "Crew proficiency", "labour hours", 0.90, "The site offices' move in April 2027 against the estimate", "lesson-hi-07"],
  ["factor-crew-mixed", "", "A mixed crew", "Crew proficiency", "labour hours", 1.00, "The base", ""],
  ["factor-crew-new", "", "A crew new to the standard compound", "Crew proficiency", "labour hours", 1.20, "The island's first site offices, 2024", ""],
  ["factor-estimator-rentals", "", "Estimator correction: rentals", "Estimator correction", "rentals", 1.00, "Four closed call-ups came in at their estimates", "commitment-hi-06"],
  ["factor-estimator-site-works", "", "Estimator correction: site works", "Estimator correction", "site works", 1.06, "Pads and grading came in 6% over on average", ""],
  ["factor-estimator-propane", "", "Estimator correction: propane", "Estimator correction", "heating", 1.48, "The site offices through the winter of 2026: $60,700 spent on a $41,000 estimate", "lesson-hi-04"],
  ["factor-estimator-labour", "", "Estimator correction: labour", "Estimator correction", "labour", 1.08, "Set-up labour came in 8% over on average", ""],
  ["factor-estimator-modules", "", "Estimator correction: factory modules (no history yet)", "Estimator correction", "modules", 1.10, "An allowance until the first modules are bought", "commitment-hi-05"],
  ["factor-location-toronto", "", "Location: Toronto", "Location", "labour and site works", 1.00, "The base", ""],
  ["factor-location-lake-shore", "", "Location: the lake shore (remote)", "Location", "labour and site works", 1.12, "Travel, trucking and a camp allowance", ""],
  ["factor-location-island", "", "Location: the island, by water", "Location", "labour and site works", 1.12, "Every load by barge or ferry, and the crews' marine shuttle", ""],
  ["factor-location-waterloo", "", "Location: Waterloo", "Location", "labour and site works", 0.98, "Local rates", ""],
  ["factor-location-guelph", "", "Location: Guelph", "Location", "labour and site works", 0.97, "Local rates", ""],
  ["factor-location-hamilton", "", "Location: Hamilton", "Location", "labour and site works", 0.98, "Local rates", ""],
  ["factor-learning-curve", "", "Repeat the standard: a 90% learning curve", "Learning curve", "labour on standard items", 0.90, "Each time the number built doubles, the labour for the next one is 90% of what it was", "standard-office-trailer-setup"],
  ["factor-escalation", "", "Escalation to the year of the work: 3% a year", "Escalation", "everything", 1.03, "Supplier quotes and the published index", ""],
  ["factor-contingency-concept", "", "Contingency at concept: 10%", "Contingency", "the subtotal", 0.10, "Company estimating procedure", ""],
  ["factor-contingency-design", "", "Contingency once the standard is adapted: 5%", "Contingency", "the subtotal", 0.05, "Company estimating procedure", ""],
]);
// the standard items the company repeats: built the same way each time, so each one costs less than the last
export const standards = R(["id", "project", "title", "unit", "first", "labour", "built", "links"], [
  ["standard-compound-design", "", "The standard compound design (new; adapting it to a site costs $12,000)", "site", 85000, 1, 4, ""],
  ["standard-office-trailer-setup", "", "Set and remove an office trailer: crane, cribs, tie-downs, stair", "trailer", 7800, 0.6, 9, "commitment-hi-06"],
  ["standard-office-module", "", "Office module, 3.66 × 18.3 m, factory-built to CSA A277", "module", 118000, 0.4, 0, "commitment-hi-05, organization-18"],
  ["standard-washroom-module", "", "Washroom module: 4 toilets, a women-only room, a barrier-free stall, hand-wash", "module", 96000, 0.45, 0, "commitment-hi-05"],
  ["standard-module-setting", "", "Set, join and weather-seal a module", "module", 9500, 0.6, 0, ""],
  ["standard-stair-ramp-kit", "", "Stair, landing and ramp kit, rev C (180 mm risers, 1070 mm guard)", "kit", 31300, 0.5, 1, "activity-hi-site-offices"],
  ["standard-hoarding-panel", "", "Hoarding panel, 2.4 m, set and removed", "panel", 195, 0.5, 210, ""],
]);
// the offsite modules: Northshore's campus, made in Modulink's factory in London, Ontario, certified to CSA A277 there
// (Ontario's standard for factory-built buildings), shipped, and set by the riggers in October and November
const MOD = [];
{ const add = (n, type, standard, floor, ship, set) => { for (let i = 0; i < n; i++) MOD.push([type, standard, floor, ship, set]); };
  add(9, "Office", "standard-office-module", "Ground", "2027-09-27", "activity-northshore-ground"); add(4, "Washroom", "standard-washroom-module", "Both", "2027-09-29", "activity-northshore-ground");
  add(2, "Lunchroom", "standard-office-module", "Ground", "2027-09-30", "activity-northshore-ground"); add(1, "First aid", "standard-office-module", "Ground", "2027-09-30", "activity-northshore-ground");
  add(8, "Office", "standard-office-module", "Upper", "2027-10-18", "activity-northshore-upper"); add(8, "Office", "standard-office-module", "Upper", "2027-10-25", "activity-northshore-upper"); }
export const modules = MOD.map(([type, standard, floor, ship, set], i) => ({ id: `module-northshore-${String(i + 1).padStart(2, "0")}`, project: "northshore-office-campus", title: `${type} module ${i + 1}${floor === "Both" ? " (one each storey)" : ""}`, type, standard, floor: floor === "Both" ? (i % 2 ? "Upper" : "Ground") : floor, factory: "organization-18",
  stage: i >= 24 ? "Waiting on approval" : "Shop drawings", ship, set, certified: "", links: i >= 24 ? "potential-change-04, design-package-northshore-02" : "design-package-northshore-02, commitment-17" }));

// earned value by project, month by month (planned value, earned value, actual cost, in dollars, cumulative)
export const evm = {
  "riverside-tower": [["2027-01", 600000, 600000, 620000], ["2027-02", 1400000, 1300000, 1380000], ["2027-03", 2600000, 2400000, 2510000], ["2027-04", 4100000, 3800000, 3950000]],
  "riverside-tower-site-offices": [["2027-02", 40000, 40000, 41000], ["2027-03", 150000, 142000, 148000], ["2027-04", 290000, 262000, 276000]],
  "northshore-office-campus": [["2027-03", 60000, 60000, 58000], ["2027-04", 140000, 128000, 131000]],
  "lakeview-site-office": [["2027-03", 18000, 18000, 17500], ["2027-04", 40000, 40000, 39200]],
  "sunfield-site-trailer": [["2027-02", 9000, 9000, 8800], ["2027-03", 17000, 17000, 16100], ["2027-04", 25000, 25000, 23900]],
  "harbour-island": [["2026-11", 3080000000, 3010000000, 3060000000], ["2026-12", 3210000000, 3130000000, 3190000000], ["2027-01", 3330000000, 3240000000, 3310000000],
    ["2027-02", 3450000000, 3340000000, 3430000000], ["2027-03", 3580000000, 3450000000, 3560000000], ["2027-04", 3700000000, 3560000000, 3680000000]],
};
// percent plan complete, week by week, from TaskIAP Interactive Planning's commitments (Riverside's site offices)
export const ppc = { "riverside-tower-site-offices": [["2027-03-22", 0.71], ["2027-03-29", 0.78], ["2027-04-05", 0.74], ["2027-04-12", 0.83]], "harbour-island": [["2027-03-22", 0.72], ["2027-03-29", 0.77], ["2027-04-05", 0.69], ["2027-04-12", 0.81]] };
// people on site by month (for the portfolio schedule)
export const headcount = { "riverside-tower": [12, 28, 44, 61, 75, 90, 118, 140, 132, 120], "northshore-1": [0, 0, 0, 0, 40, 85, 160, 240, 310, 380], "lakeview-warehouse": [18, 26, 31, 22, 14, 0, 0, 0, 0, 0], "sunfield-fourplex": [6, 2, 0, 0, 0, 0, 0, 0, 0, 0], "pipe-rack-pr-12": [14, 16, 16, 12, 8, 0, 0, 0, 0, 0],
  "riverside-tower-site-offices": [9, 1, 1, 1, 1, 1, 1, 1, 1, 2], "northshore-office-campus": [2, 3, 16, 22, 3, 2, 2, 2, 2, 2], "lakeview-site-office": [1, 1, 1, 1, 0, 0, 0, 0, 0, 0], "lakeview-expansion-site-office": [0, 0, 0, 0, 1, 1, 1, 1, 0, 0], "sunfield-site-trailer": [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  "harbour-island": [1271, 1111, 1107, 1113, 952, 952, 594, 638, 960, 990] };   // the island's: the peak of its schedule's crews in each two months
export const headcountMonths = ["2027-04", "2027-06", "2027-08", "2027-10", "2027-12", "2028-02", "2028-04", "2028-06", "2028-08", "2028-10"];
export { L };

export { library } from "./library-data.js";

// time against scope: who, on what (a work package or a general code), which day, how many hours. The demo's last week
// on the site offices and Riverside Tower, so the timesheet opens with something in it.
export const time = (() => {
  const out = [], who = [["Marc Tremblay", ["installation-work-package-00.1.03", "general-supervision"]], ["Sam Okoro", ["installation-work-package-00.2.01", "installation-work-package-00.2.02", "general-safety"]],
    ["Luc Gagnon", ["installation-work-package-00.2.04", "general-meetings"]], ["Jen Walsh", ["installation-work-package-00.3.01", "general-supervision"]]];
  const days = ["2027-04-12", "2027-04-13", "2027-04-14", "2027-04-15", "2027-04-16"]; let n = 1;
  for (const [p, scopes] of who) days.forEach((d, i) => { const a = scopes[i % scopes.length], b = scopes[(i + 1) % scopes.length];
    out.push({ id: `time-${String(n++).padStart(3, "0")}`, project: "riverside-tower-site-offices", person: p, scope: a, date: d, hours: 6 + (i % 2) * 0.5, note: "", status: "Submitted" });
    out.push({ id: `time-${String(n++).padStart(3, "0")}`, project: "riverside-tower-site-offices", person: p, scope: b, date: d, hours: i === 4 ? 1 : 2, note: i === 2 ? "Toolbox talk and the crane pre-lift meeting" : "", status: "Submitted" }); });
  const island = [["Marc Tremblay", ["installation-work-package-hi-general-1.1.02", "general-supervision"]], ["Sam Okoro", ["installation-work-package-hi-general-1.1.01", "installation-work-package-hi-general-1.1.02", "general-safety"]],
    ["Luc Gagnon", ["installation-work-package-hi-general-2.1.01", "general-meetings"]], ["Jen Walsh", ["installation-work-package-hi-general-1.1.03", "general-supervision"]]];
  n = 1;
  for (const [p, scopes] of island) days.forEach((d, i) => { const a = scopes[i % scopes.length], b = scopes[(i + 1) % scopes.length];
    out.push({ id: `time-hi-${String(n++).padStart(3, "0")}`, project: "harbour-island", person: p, scope: a, date: d, hours: 6 + (i % 2) * 0.5, note: "", status: "Submitted" });
    out.push({ id: `time-hi-${String(n++).padStart(3, "0")}`, project: "harbour-island", person: p, scope: b, date: d, hours: i === 4 ? 1 : 2, note: i === 2 ? "Toolbox talk and the pre-lift meeting for the second office trailer" : "", status: "Submitted" }); });
  return out;
})();
expectOn(rfis); expectOn(permits); expectOn(submittals); expectOn(commitments); expectOn(requirements); expectOn(issues); expectOn(wbs);
// PULSE's field reports, as phones would have sent them (decision 52), invented like the rest: where each GPS fix said it
// was (from site metres about its model's anchor) with how sure it was, and what a person confirmed each is about.
// [type, at, [x, y, accuracy] or null, level, location, title, about (an element of the model), a photo]
const reported = (list, site, project, model, tag) => list.map(([type, at, p, level, location, title, about, photo], i) => {
  const id = `${type}-${tag}-${i + 1}`, g = p && geoOf(site, p[0] * 1000, -p[1] * 1000);
  return { id, type, title, project, at, level, location, by: "PULSE demo", fix: g ? { latitude: +g[0].toFixed(7), longitude: +g[1].toFixed(7), accuracy: p[2], altitude: null, heading: null, time: at } : null,
    photo: photo ? { name: id + "-original.jpg" } : null, about: about ? [{ model, element: about, how: p ? "picked near" : "picked from the level's list" }] : [] };
});
// The site offices: by the stair, on the upper office, across the yard
export const fieldReports = [...reported([
  ["hazard", "2027-04-18T13:10:00Z", [20, -11, 4], "Ground", "At the foot of the stair", "Loose tread on the bottom step", "stair", 1],
  ["deficiency", "2027-04-17T15:40:00Z", [28, -8.5, 8], "Ground", "East of the stair", "Guard post not plumb", "", 1],
  ["as-found", "2027-04-02T11:05:00Z", [21, -12, 5], "Ground", "Stair footing", "Footing pads set on frost", "stair", 1],
  ["deficiency", "2027-04-16T09:20:00Z", [10, -5.5, 6], "Upper office", "Upper office, north window", "Window seal torn", "upper", 1],
  ["hazard", "2027-04-15T10:00:00Z", null, "Upper office", "Upper office door", "Door closer missing", "upper-door", 0],
  ["near-miss", "2027-04-18T08:30:00Z", [60, -40, 10], "Ground", "Laydown across the yard", "Pallet slid off the forks", "", 1],
  ["deficiency", "2027-04-19T14:00:00Z", [14, -6, 30], "Upper office", "Upper office", "Ceiling tile stained", "", 0],
], { latitude: 43.6455, longitude: -79.395 }, "riverside-tower-site-offices", "compound", "demo"),
// Harbour Island: in T1, at the T2 raft, the plant, the piers and the towers' laydown
...reported([
  ["hazard", "2027-04-18T13:10:00Z", [-90, -10, 6], "Level 12", "T1, east stair at level 12", "Stair handrail loose at the landing", "tower-t1", 1],
  ["deficiency", "2027-04-17T15:40:00Z", [-61, 5, 8], "Level 52", "T1, east face at level 52", "Curtain wall shim stack over 25 mm", "tower-t1", 1],
  ["as-found", "2027-04-02T11:05:00Z", [36, -4, 5], "Ground", "T2 raft, north-east corner", "Pile cut-off 40 mm low", "tower-t2", 1],
  ["deficiency", "2027-04-16T09:20:00Z", [-364, -95, 6], "Ground", "Wastewater plant, tank 3", "Coating holiday at a cassette rail anchor", "wastewater-plant", 1],
  ["hazard", "2027-04-15T10:00:00Z", null, "Deck", "Ferry pier 2, the pontoon", "Gangway chain missing at the pontoon end", "ferry-piers", 0],
  ["near-miss", "2027-04-18T08:30:00Z", [75, -105, 10], "Ground", "Towers' laydown, south of T2", "A bundle of rebar slid off the forks", "", 1],
  ["deficiency", "2027-04-19T14:00:00Z", [-104, -22, 30], "Level 8", "T1, suite 0804", "Ceiling tile stained under the balcony door", "tower-t1", 0],
], { latitude: 43.608, longitude: -79.356 }, "harbour-island", "harbour-island", "hi")];
