// (2.0's copy of 1.0's workspace/data.js, made 13DEC2026, and 2.0's own from then: decision 105)
// The demonstration data: one fictional company and its one project, Harbour Island (decision 148), written so every
// record has a reason to exist and points at the others it touches. The island's own rows are in harbour-island/, spread
// in below; this file holds the company's: its firms and people, its procedures, its estimating factors and standard
// items, the trailer fleet and the office campus's modules, all at work on the island. Every name, company and number is
// invented; the regulations cited are real and quoted as a planner would, to be checked against the edition in force.
// The demo is told as of one day, so its ages and lates hold still.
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

// ---------------------------------------------------------------- the project (one, in no portfolio)
// A record with no project belongs to the whole company.
export const portfolios = [];
export const projects = R(["id", "title", "client", "kind", "city", "phase", "budget", "forecast", "start", "finish", "pm", "health", "summary", "portfolio", "host"], islandRecords.projects);
// the cost of the site carrying on for one more working day (supervision, offices, equipment on hire): what a late
// finish costs in the forecast, and an early one saves. Illustrative.
for (const p of projects) if (islandCost.indirect[p.id]) p.indirect = islandCost.indirect[p.id];
// what a day of delay costs, in parts, each a range with its basis: site time-related costs (always counted), liquidated
// damages and lost revenue or generation (each counted only when switched on). Illustrative figures.
const tr = (v, basis) => ({ on: true, low: Math.round(v * 0.8), likely: v, high: Math.round(v * 1.25), per: "working day", basis });
for (const p of projects) if (p.indirect) p.delay = { time: tr(p.indirect, "Site supervision, offices and equipment on hire for one more working day (the project's indirect rate, illustrative)") };
for (const p of projects) p.hourRate = 120;   // an engineer's hour, for what clearing an item takes (illustrative)
export const milestones = R(["id", "project", "wbs", "title", "date", "done"], islandSchedule.milestones);   // wbs: the area it marks

// ---------------------------------------------------------------- people and organizations (the CRM)
export const orgs = R(["id", "name", "type", "city", "relationship", "owner", "notes"], [
  ["organization-02", "Halden Architects", "Consultant", "Toronto", "Design team", "Priya Raman", "Architect of record for the five towers."],
  ["organization-03", "Marrow Structural", "Consultant", "Toronto", "Design team", "Priya Raman", "Structural engineer of record for the towers; also the temporary works for the site offices."],
  ["organization-04", "Brightline Mechanical", "Subcontractor", "Mississauga", "Preferred", "Nadia Petrov", "Mechanical for T1 and T2; letter of intent for T3."],
  ["organization-05", "Northgate Steel", "Supplier", "Hamilton", "Approved", "Omar Haddad", "Structural steel for the marine terminal and the podium transfer trusses."],
  ["organization-06", "Arcbridge Rentals", "Supplier", "Vaughan", "Master agreement", "Omar Haddad", "Site trailers and washroom trailers under the master rental agreement (commitment-hi-06); one trailer yard, in Vaughan."],
  ["organization-07", "Talon Crane", "Subcontractor", "Concord", "Approved", "Sam Okoro", "Mobile cranes with operators for the site offices and the solar field; lift plans."],
  ["organization-08", "Keel Shoring", "Subcontractor", "Toronto", "Approved", "Aisha Benali", "Piling for the tower rafts and shoring at the tunnel's island portal."],
  ["organization-09", "City building department", "Authority", "Toronto", "Authority having jurisdiction", "Priya Raman", "Building permits and inspections for the towers and the site offices."],
  ["organization-10", "Local hydro utility", "Utility", "Toronto", "Utility", "Jen Walsh", "Owns the 27.6 kV lake cable that feeds the site offices until the tunnel's gallery is energized."],
  ["organization-13", "Harbourfront School Board", "Prospect", "Toronto", "Prospect", "Helen Brooks", "A 3-storey school on the island, beside T5; prequalification open."],
  ["organization-16", "Clearwater Sanitation", "Supplier", "Brampton", "Standing offer", "Grace Mensah", "Portable toilets, hand-wash stations, pump-outs and washroom cleaning across the island, under one standing offer."],
  ["organization-17", "Northway Propane", "Supplier", "Cambridge", "Standing offer", "Omar Haddad", "Propane cylinders and exchanges for the site offices' heating."],
  ["organization-18", "Modulink Structures", "Supplier", "London", "Proposal", "Andre Bouchard", "Two-storey modular offices; leasing 32 modules for the island's office campus (commitment-hi-05)."],
  ...islandPeople.orgs,
]);
export const contacts = R(["id", "name", "org", "role", "email", "phone", "last", "born"], [
  ["contact-02", "Aiko Tanaka", "organization-02", "Architect of record, the towers", "a.tanaka@example.com", "416-555-0102", "2027-04-16"],
  ["contact-03", "Rui Costa", "organization-03", "Engineer of record, the towers", "r.costa@example.com", "416-555-0103", "2027-04-16"],
  ["contact-04", "Hannah Lee", "organization-04", "Project manager", "h.lee@example.com", "905-555-0104", "2027-04-09"],
  ["contact-05", "Victor Silva", "organization-05", "Sales", "v.silva@example.com", "905-555-0105", "2027-04-02"],
  ["contact-06", "Erin Walsh", "organization-06", "Account manager", "e.walsh@example.com", "905-555-0106", "2027-04-15"],
  ["contact-07", "Ben Morrow", "organization-07", "Lift engineer", "b.morrow@example.com", "905-555-0107", "2027-04-12"],
  ["contact-08", "Lina Haddad", "organization-08", "Project manager", "l.haddad@example.com", "416-555-0108", "2027-04-13"],
  ["contact-09", "Plans examiner", "organization-09", "Plans examiner", "permits@example.com", "416-555-0109", "2027-03-22"],
  ["contact-10", "Utility planner", "organization-10", "Distribution planner", "utility@example.com", "416-555-0110", "2027-04-05"],
  ["contact-12", "Facilities director", "organization-13", "Facilities director", "facilities@example.com", "416-555-0112", "2027-03-30"],
  ["contact-13", "Paul Okafor", "organization-16", "Service manager", "p.okafor@example.com", "905-555-0113", "2027-04-16"],
  ["contact-14", "Megan Doyle", "organization-17", "Account manager", "m.doyle@example.com", "519-555-0114", "2027-03-18"],
  ["contact-15", "Ravi Shah", "organization-18", "Project engineer", "r.shah@example.com", "519-555-0115", "2027-04-13"],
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
  ...islandPeople.positions,
]);
// who held a position before its holder now: [position, holder, from, to, who recorded the change]
export const positionsPast = islandPeople.positionsPast;
// A delegation, recorded (decision 59's grant: what, where, until when, by whom; taken back by ending it): from a
// position, to a contact, honoured while today is within its dates. The second has lapsed.
export const grants = R(["id", "from", "to", "what", "project", "starts", "ends", "by", "note"], islandPeople.grants);
export const opportunities = R(["id", "title", "org", "stage", "value", "chance", "close", "owner", "next"], islandPeople.opportunities);
export const interactions = R(["id", "on", "org", "contact", "kind", "by", "summary", "links"], islandPeople.interactions);

// ---------------------------------------------------------------- the work breakdown: WBS with AWP's hierarchy
// Level 1 the project, level 2 the elements of the work (aligned with UniFormat II's major groups), then Advanced Work
// Packaging: construction work areas (CWA), each split into construction work packages (CWP, one discipline's scope in
// one area), fed by engineering work packages (EWP) and procurement work packages (PWP), and executed as installation
// work packages (IWP, one crew's week or two), released to the field only when their constraints are cleared.
export const wbs = R(["id", "parent", "name", "type", "discipline", "owner", "budget", "status", "seq", "notes"], islandAwp.wbs);
// each element belongs to the project at the root of its branch
for (const w of wbs) { let x = w; for (let i = 0; x.parent && i < 12; i++) x = wbs.find(y => y.id === x.parent) || {}; w.project = x.id || w.id; }

// ---------------------------------------------------------------- the schedules, and the model (6D)
export const activities = R(["id", "project", "name", "wbs", "start", "finish", "pct", "crew", "size", "float", "critical", "owner", "xtrud", "after", "with"], islandSchedule.activities);
// the baseline: the dates first agreed (each activity's row carries what it waits for, after and with); the change log
// keeps how a date moved, as the quay pad's did on 08APR2027
for (const a of activities) { a.bstart = a.start; a.bfinish = a.finish; }
// what FMC (the forecast) needs beyond the dates: an activity's range in working days (fastest, slowest; without one
// it assumes 90% and 140% of the planned length, and says how many it assumed), a fixed length (a rental term), and
// the weather that stops its kind of work (wind for crane lifts, rain for earthworks and outdoor concrete, cold for
// pours). Illustrative, like everything here.
for (const a of activities) Object.assign(a, islandSchedule.fmc[a.id] || {});
// what the open items' owners have said about when they'll clear, and what clearing them takes: the cost of not acting
// prices waiting on them from these (forecast.js). Illustrative, like everything here.
const EXPECT = {
  "rfi-hi-01": { expected: "2027-04-30", answerHours: 6, note: "the JV's designer answers after element 14's second leak test" },
  "rfi-hi-02": { expected: "2027-04-26", answerHours: 2 },
  "submittal-hi-02": { expected: "2027-05-03", answerHours: 3, note: "the jump form re-set follows rfi-hi-02's answer" },
  "submittal-hi-06": { expected: "2027-04-28", answerHours: 2 },
  "permit-hi-02": { expected: "2027-06-11", answerCost: 2500, note: "the lake permit's review is running six weeks; a pre-consultation could shorten it" },
  "commitment-hi-04": { expected: "2027-05-28", answerHours: 4, note: "award when the tender closes" },
  "commitment-hi-05": { expected: "2027-05-14", answerHours: 3, note: "Modulink's price by 30APR2027, then two weeks to sign" },
};
const expectOn = list => { for (const r of list) if (EXPECT[r.id]) { const { note, ...x } = EXPECT[r.id]; Object.assign(r, x); } };
// the forecast's results, one record a project, written by FMC and read by everything else
export const forecasts = [];
// the island, element by element, as Xtrůd's model has it (#harbour-island): 3D (the component), 4D (the activity
// that installs it), 5D (what it costs, from the model's own estimate); its 6D is the rest of the project about it, the
// records that link to it. The lifecycle fields (who looks after it, service, carbon, at the end) are kept as plain data.
export const components = R(["id", "project", "name", "part", "ifc", "wbs", "activity", "cost", "tag", "maintainer", "until", "service", "carbon", "end"], islandAwp.components);

// ---------------------------------------------------------------- the registers
const RFI = ["id", "project", "title", "question", "answer", "discipline", "raised", "to", "on", "due", "status", "court", "cost", "days", "links"];
export const rfis = R(RFI, islandRecords.rfis);
export const assumptions = R(["id", "project", "title", "basis", "owner", "made", "verify", "status", "ifwrong", "links"], islandRecords.assumptions);
export const commitments = R(["id", "project", "title", "vendor", "kind", "wbs", "budget", "value", "invoiced", "status", "awarded", "links"], islandCost.commitments);
export const actions = R(["id", "project", "title", "owner", "due", "status", "from", "links"], islandRecords.actions);
export const meetings = R(["id", "project", "title", "kind", "on", "chair", "attendees", "status", "items"], islandRecords.meetings);
export const requirements = R(["id", "project", "title", "source", "verify", "need", "have", "status", "from", "links"], islandRecords.requirements);
export const packages = R(["id", "project", "title", "discipline", "firm", "rev", "status", "planned", "forecast", "cwp", "links"], islandAwp.packages);
export const inventory = R(["id", "project", "title", "unit", "ordered", "received", "issued", "location", "pwp", "po", "need", "status"], islandAwp.inventory);
export const lessons = R(["id", "project", "title", "happened", "learned", "category", "applied", "links"], islandRecords.lessons);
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
export const risks = R(["id", "project", "title", "cause", "effect", "owner", "p", "i", "cost", "days", "response", "status", "trend", "links"], islandRisks.risks);
export const changes = R(["id", "project", "title", "kind", "reason", "value", "days", "status", "raised", "links"], islandCost.changes);
export const submittals = R(["id", "project", "title", "from", "spec", "due", "status", "links", "reviewer"], islandRecords.submittals);
export const decisions = R(["id", "project", "title", "by", "on", "why", "links"], islandRecords.decisions);
export const issues = R(["id", "project", "title", "owner", "raised", "status", "priority", "links"], islandRecords.issues);
export const safety = R(["id", "project", "title", "kind", "on", "by", "status", "links"], islandField.safety);
export const punch = R(["id", "project", "title", "location", "trade", "status"], islandField.punch);
export const permits = R(["id", "project", "title", "authority", "applied", "issued", "expires", "status", "links"], islandRecords.permits);
// ---------------------------------------------------------------- the trailer fleet, and the island's marine plant
// Each trailer is one record wherever it goes: where on the island it stands (the project, or an area of it), since and
// until when, and where it goes next. The site offices' three stay to the island's last day; the solar field's two come off
// hire when the inverters are in; the company's own four wait in the yard or move with the work.
export const fleet = R(["id", "project", "title", "kind", "size", "owner", "at", "since", "until", "rate", "status", "next", "links"], [
  ["trailer-101", "harbour-island", "Office trailer, three offices (lower)", "Office", "3.66 × 18.3 m (12 × 60 ft)", "organization-06", "harbour-island", "2024-04-08", "2031-06-30", 1150, "On site", "Back to Arcbridge", "activity-hi-site-offices, commitment-hi-06"],
  ["trailer-102", "harbour-island", "Office trailer, open plan (upper)", "Office", "3.66 × 18.3 m (12 × 60 ft)", "organization-06", "harbour-island", "2024-04-08", "2031-06-30", 1150, "On site", "Back to Arcbridge", "activity-hi-site-offices, commitment-hi-06, submittal-hi-03"],
  ["trailer-103", "harbour-island", "Washroom trailer: 4 toilets, hand-wash, a barrier-free stall", "Washroom", "3.66 × 12.2 m (12 × 40 ft)", "organization-06", "harbour-island", "2024-04-08", "2031-06-30", 2400, "On site", "Back to Arcbridge", "activity-hi-site-offices, commitment-hi-06, procedure-14"],
  ["trailer-201", "harbour-island", "Office trailer, two offices", "Office", "3.05 × 14.6 m (10 × 48 ft)", "organization-06", "harbour-island-renewables", "2027-02-22", "2027-10-29", 2500, "On site", "Back to Arcbridge", "activity-hi-solar-rows, commitment-hi-06"],
  ["trailer-202", "harbour-island", "Washroom trailer: 2 toilets and a barrier-free stall", "Washroom", "2.44 × 6.1 m (8 × 20 ft)", "organization-06", "harbour-island-renewables", "2027-02-22", "2027-10-29", 2600, "On site", "Back to Arcbridge", "activity-hi-solar-rows, commitment-hi-06"],
  ["trailer-301", "harbour-island", "Office trailer, two offices, owned", "Office", "3.05 × 14.6 m (10 × 48 ft)", "", "Yard, Vaughan", "2026-12-18", "", "", "In the yard", "The tunnel's island portal from 07JUN2027", "interaction-hi-02"],
  ["trailer-302", "harbour-island", "Office trailer, two offices, owned", "Office", "3.05 × 14.6 m (10 × 48 ft)", "", "Yard, Vaughan", "2026-12-18", "2027-08-06", "", "In repair", "The tunnel's island portal, once the floor is fixed", "interaction-hi-02"],
  ["trailer-401", "harbour-island", "Office trailer with a washroom, owned", "Office", "3.05 × 9.75 m (10 × 32 ft)", "", "harbour-island-terminal", "2026-02-02", "2027-07-05", "", "On site", "The yard, after the first ferry", "activity-hi-first-ferry"],
  ["trailer-501", "harbour-island", "Washroom and lunchroom trailer, owned", "Washroom", "3.66 × 18.3 m (12 × 60 ft)", "", "Yard, Vaughan", "2026-12-18", "", "", "In the yard", "The office campus's riggers from 04OCT2027", "activity-hi-campus-ground"],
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
// the offsite modules: the island's office campus, to be made in Modulink's factory in London, Ontario, certified to CSA
// A277 there (Ontario's standard for factory-built buildings), shipped by barge, and set by the riggers in October and
// November; each waits on the lease's approval (commitment-hi-05)
const MOD = [];
{ const add = (n, type, standard, floor, ship, set) => { for (let i = 0; i < n; i++) MOD.push([type, standard, floor, ship, set]); };
  add(9, "Office", "standard-office-module", "Ground", "2027-09-27", "activity-hi-campus-ground"); add(4, "Washroom", "standard-washroom-module", "Both", "2027-09-29", "activity-hi-campus-ground");
  add(2, "Lunchroom", "standard-office-module", "Ground", "2027-09-30", "activity-hi-campus-ground"); add(1, "First aid", "standard-office-module", "Ground", "2027-09-30", "activity-hi-campus-ground");
  add(8, "Office", "standard-office-module", "Upper", "2027-10-18", "activity-hi-campus-upper"); add(8, "Office", "standard-office-module", "Upper", "2027-10-25", "activity-hi-campus-upper"); }
export const modules = MOD.map(([type, standard, floor, ship, set], i) => ({ id: `module-hi-${String(i + 1).padStart(2, "0")}`, project: "harbour-island", title: `${type} module ${i + 1}${floor === "Both" ? " (one each storey)" : ""}`, type, standard, floor: floor === "Both" ? (i % 2 ? "Upper" : "Ground") : floor, factory: "organization-18",
  stage: "Waiting on approval", ship, set, certified: "", links: "commitment-hi-05" }));

// earned value by project, month by month (planned value, earned value, actual cost, in dollars, cumulative)
export const evm = {
  "harbour-island": [["2026-11", 3035600000, 2965600000, 3015600000], ["2026-12", 3165600000, 3085600000, 3145600000], ["2027-01", 3285600000, 3195600000, 3265600000],
    ["2027-02", 3405600000, 3295600000, 3385600000], ["2027-03", 3535600000, 3405600000, 3515600000], ["2027-04", 3655600000, 3515600000, 3635600000]],
};
// percent plan complete, week by week, from TaskIAP Interactive Planning's commitments
export const ppc = { "harbour-island": [["2027-03-22", 0.72], ["2027-03-29", 0.77], ["2027-04-05", 0.69], ["2027-04-12", 0.81]] };
// people on site by month (for the portfolio schedule)
export const headcount = { "harbour-island": [1244, 1081, 1077, 1085, 924, 924, 566, 630, 960, 990] };   // the peak of the schedule's crews in each two months
export const headcountMonths = ["2027-04", "2027-06", "2027-08", "2027-10", "2027-12", "2028-02", "2028-04", "2028-06", "2028-08", "2028-10"];
export { L };

export { library } from "./library-data.js";

// time against scope: who, on what (a work package or a general code), which day, how many hours. The demo's last week
// on the site offices, so the timesheet opens with something in it.
export const time = (() => {
  const out = [], days = ["2027-04-12", "2027-04-13", "2027-04-14", "2027-04-15", "2027-04-16"];
  let n = 1;
  const island = [["Marc Tremblay", ["installation-work-package-hi-general-1.1.02", "general-supervision"]], ["Sam Okoro", ["installation-work-package-hi-general-1.1.01", "installation-work-package-hi-general-1.1.02", "general-safety"]],
    ["Luc Gagnon", ["installation-work-package-hi-general-2.1.01", "general-meetings"]], ["Jen Walsh", ["installation-work-package-hi-general-1.1.03", "general-supervision"]]];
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
// Harbour Island: in T1, at the T2 raft, the plant, the piers and the towers' laydown
export const fieldReports = reported([
  ["hazard", "2027-04-18T13:10:00Z", [-90, -10, 6], "Level 12", "T1, east stair at level 12", "Stair handrail loose at the landing", "tower-t1", 1],
  ["deficiency", "2027-04-17T15:40:00Z", [-61, 5, 8], "Level 52", "T1, east face at level 52", "Curtain wall shim stack over 25 mm", "tower-t1", 1],
  ["as-found", "2027-04-02T11:05:00Z", [36, -4, 5], "Ground", "T2 raft, north-east corner", "Pile cut-off 40 mm low", "tower-t2", 1],
  ["deficiency", "2027-04-16T09:20:00Z", [-364, -95, 6], "Ground", "Wastewater plant, tank 3", "Coating holiday at a cassette rail anchor", "wastewater-plant", 1],
  ["hazard", "2027-04-15T10:00:00Z", null, "Deck", "Ferry pier 2, the pontoon", "Gangway chain missing at the pontoon end", "ferry-piers", 0],
  ["near-miss", "2027-04-18T08:30:00Z", [75, -105, 10], "Ground", "Towers' laydown, south of T2", "A bundle of rebar slid off the forks", "", 1],
  ["deficiency", "2027-04-19T14:00:00Z", [-104, -22, 30], "Level 8", "T1, suite 0804", "Ceiling tile stained under the balcony door", "tower-t1", 0],
], { latitude: 43.608, longitude: -79.356 }, "harbour-island", "harbour-island", "hi");
