// Harbour Island's organizations, its people and its org chart: rows in the columns of data.js's tables, which spread them in. Made up, like the rest of the demonstration.
// Harbour Island: the island's client, the tunnel joint venture, the towers' general contractor and the marine contractor
export const orgs = [
  ["organization-21", "Harbour Island Development Corporation (fictional)", "Client", "Toronto", "Active client", "Dana Whitfield", "Owner of Harbour Island; one board a month."],
  ["organization-22", "Lakecross Tunnel Joint Venture", "Subcontractor", "Toronto", "Design-build joint venture", "Tomas Lindqvist", "The immersed-tube tunnel, design-build; casts the elements in the Hamilton dry dock (commitment-hi-01)."],
  ["organization-23", "Meridian Vertical Construction", "Subcontractor", "Toronto", "General contractor", "Aisha Benali", "General contractor for the five towers; owns the tower cranes (commitment-hi-02)."],
  ["organization-24", "Great Lakes Marine Works", "Subcontractor", "Hamilton", "Marine contractor", "Maya Chen", "Dredging, fill, piers, the breakwater, the floating crane and the jack-up barge for the turbines."],
];
// Harbour Island: the island's people, the company's own
export const contacts = [
  ["contact-dana-whitfield", "Dana Whitfield", "", "VP, development", "d.whitfield@example.com", "416-555-0131"],
  ["contact-ines-okafor", "Ines Okafor", "", "Area manager", "i.okafor@example.com", "416-555-0132"],
  ["contact-tomas-lindqvist", "Tomas Lindqvist", "", "Area manager", "t.lindqvist@example.com", "416-555-0133"],
  ["contact-aisha-benali", "Aisha Benali", "", "Area manager", "a.benali@example.com", "416-555-0134"],
  ["contact-rohan-mehta", "Rohan Mehta", "", "Area manager", "r.mehta@example.com", "416-555-0135"],
  ["contact-claire-dubois", "Claire Dubois", "", "Area manager", "c.dubois@example.com", "416-555-0136"],
  ["contact-jonas-weber", "Jonas Weber", "", "Area manager", "j.weber@example.com", "416-555-0137"],
  ["contact-maya-chen", "Maya Chen", "", "Area manager", "m.chen@example.com", "416-555-0138"],
  ["contact-owen-kavanagh", "Owen Kavanagh", "", "Area manager", "o.kavanagh@example.com", "416-555-0139"],
  ["contact-grace-mensah", "Grace Mensah", "", "Site services coordinator", "g.mensah@example.com", "416-555-0140"],
  // the people the island's RFIs go to, at the firms that answer them
  ["contact-hi-01", "Henrik Sorensen", "organization-22", "Design manager", "h.sorensen@example.com", "905-555-0141", "2027-04-16"],
  ["contact-hi-02", "Mei Lin", "organization-04", "Process engineer", "m.lin@example.com", "905-555-0142", "2027-03-29"],
  ["contact-hi-03", "Sofia Marino", "organization-21", "Environmental lead", "s.marino@example.com", "416-555-0143", "2027-04-06"],
  ["contact-hi-04", "Kwame Asante", "organization-02", "Terminal architect", "k.asante@example.com", "416-555-0144", "2027-03-08"],
];
// Harbour Island: a VP, development over the eight area managers (decision 142)
export const positions = [
  ["position-vp-development", "", "VP, development", "position-general-manager", "contact-dana-whitfield", "2024-01-08"],
  ["position-project-manager-hi-reclamation", "harbour-island", "Area manager, reclamation and seawall", "position-vp-development", "contact-ines-okafor", "2024-01-15"],
  ["position-project-manager-hi-tunnel", "harbour-island", "Area manager, shore tunnel", "position-vp-development", "contact-tomas-lindqvist", "2025-06-02"],
  ["position-project-manager-hi-towers", "harbour-island", "Area manager, towers", "position-vp-development", "contact-aisha-benali", "2025-10-06"],
  ["position-project-manager-hi-wastewater", "harbour-island", "Area manager, wastewater plant", "position-vp-development", "contact-rohan-mehta", "2026-02-01"],
  ["position-project-manager-hi-energy", "harbour-island", "Area manager, gas and district energy", "position-vp-development", "contact-claire-dubois", "2027-02-01"],
  ["position-project-manager-hi-renewables", "harbour-island", "Area manager, solar and wind", "position-vp-development", "contact-jonas-weber", "2026-11-02"],
  ["position-project-manager-hi-terminal", "harbour-island", "Area manager, marine terminal", "position-vp-development", "contact-maya-chen", "2025-10-06"],
  ["position-project-manager-hi-airfield", "harbour-island", "Area manager, airfield", "position-vp-development", "contact-owen-kavanagh", "2027-03-01"],
  // the general conditions: the site offices, the trailers, the office campus and the laydown, for every area
  ["position-project-manager-hi-general", "harbour-island", "Area manager, general conditions", "position-vp-development", "contact-marc-tremblay", "2027-03-01"],
  ["position-superintendent-hi-general", "harbour-island", "Site superintendent, general conditions", "position-project-manager-hi-general", "contact-sam-okoro", "2027-01-04"],
  ["position-field-engineer-hi-general", "harbour-island", "Field engineer", "position-superintendent-hi-general", "contact-jen-walsh", "2027-01-18"],
  ["position-safety-coordinator-hi-general", "harbour-island", "Safety coordinator", "position-superintendent-hi-general", "", ""],
  ["position-project-coordinator-hi-general", "harbour-island", "Project coordinator", "position-project-manager-hi-general", "contact-luc-gagnon", "2027-03-01"],
  ["position-site-services-hi-general", "harbour-island", "Site services coordinator", "position-project-manager-hi-general", "contact-grace-mensah", "2026-05-04"],
  ["position-logistics-hi-general", "harbour-island", "Logistics manager", "position-project-manager-hi-general", "contact-omar-haddad", "2026-03-02"],
  ["position-trailer-account-hi-general", "harbour-island", "Account manager, trailers", "position-logistics-hi-general", "contact-06", "2027-01-04"],
  ["position-campus-manager-hi-general", "harbour-island", "Project manager, office campus", "position-project-manager-hi-general", "contact-andre-bouchard", "2027-02-01"],
  ["position-module-engineer-hi-general", "harbour-island", "Project engineer, modules", "position-campus-manager-hi-general", "contact-15", "2027-04-05"],
  // design and planning for every area; the towers' designers answer to the design manager
  ["position-design-manager-hi", "harbour-island", "Design manager", "position-vp-development", "contact-priya-raman", "2026-11-02"],
  ["position-architect-hi-towers", "harbour-island", "Architect of record, towers", "position-design-manager-hi", "contact-02", "2026-11-02"],
  ["position-engineer-of-record-hi-towers", "harbour-island", "Engineer of record, towers", "position-design-manager-hi", "contact-03", "2026-11-02"],
  ["position-planner-hi", "harbour-island", "Planner", "position-vp-development", "contact-tom-becker", "2027-01-11"],
  // the towers' superintendent is vacant; the raft piling foreman reports to it
  ["position-superintendent-hi-towers", "harbour-island", "Superintendent, towers", "position-project-manager-hi-towers", "", ""],
  ["position-piling-foreman-hi-towers", "harbour-island", "Foreman, raft piling", "position-superintendent-hi-towers", "contact-18", "2027-03-15"],
  // Marc covers the marine terminal's handover as well
  ["position-construction-manager-hi-terminal", "harbour-island", "Construction manager, marine terminal", "position-project-manager-hi-terminal", "contact-marc-tremblay", "2027-04-12"],
];
// who held a position before its holder now: [position, holder, from, to, who recorded the change]
export const positionsPast = [["position-project-manager-hi-general", "contact-luc-gagnon", "2027-01-04", "2027-02-26", "Farah Siddiqui"]];
// time approval delegated from the general conditions' area manager (decision 59's grants): the first in date, the second lapsed
export const grants = [
  ["grant-hi-01", "position-project-manager-hi-general", "contact-andre-bouchard", "time approval", "harbour-island", "2027-04-12", "2027-04-30", "Marc Tremblay", "Marc is on the marine terminal's handover these three weeks."],
  ["grant-hi-02", "position-project-manager-hi-general", "contact-helen-brooks", "time approval", "harbour-island", "2027-03-01", "2027-03-31", "Marc Tremblay", "Marc's first month, spent with the towers' piling crews."],
];
// Harbour Island: the work the company is after on the island and beside it, and its last week with the island's firms
export const opportunities = [
  ["opportunity-hi-01", "Harbour Island phase 2: two towers on the west end", "organization-21", "Lead", 2600000000, 0.3, "2028-06-01", "Helen Brooks", "Keep T1 occupancy on 31MAR2028"],
  ["opportunity-hi-02", "A 3-storey school on the island, beside T5", "organization-13", "Prequalification", 38000000, 0.25, "2027-07-15", "Helen Brooks", "Submit prequalification by 07MAY2027"],
  ["opportunity-hi-03", "Ten years of island operations: the plant, district energy and the seawall", "organization-21", "Proposal", 420000000, 0.5, "2027-09-30", "Dana Whitfield", "Price the plant's operation with the membrane supplier's numbers"],
  ["opportunity-hi-04", "Marine terminal: the retail and cafe fit-out", "organization-21", "Negotiation", 6400000, 0.7, "2027-05-28", "Maya Chen", "Agree the tenant layout"],
];
export const interactions = [
  ["interaction-hi-01", "2027-04-16", "organization-03", "contact-03", "Email", "Priya Raman", "Asked for the T2 level 40 outrigger thickness before the jump form climbs.", "rfi-hi-02, submittal-hi-02"],
  ["interaction-hi-02", "2027-04-15", "organization-06", "contact-06", "Call", "Omar Haddad", "Two more office trailers for the tunnel portal from June; the Vaughan yard has them.", "commitment-hi-06"],
  ["interaction-hi-03", "2027-04-12", "organization-07", "contact-07", "Site visit", "Sam Okoro", "Walked the lift for the second office trailer; the lake cable's route marked before the outriggers go down.", "activity-hi-site-offices"],
  ["interaction-hi-04", "2027-04-13", "organization-18", "contact-15", "Call", "Andre Bouchard", "Modules are 14 weeks from order; the 32 for the office campus priced by 30APR2027.", "commitment-hi-05, activity-hi-campus-ground"],
  ["interaction-hi-05", "2027-04-16", "organization-16", "contact-13", "Meeting", "Grace Mensah", "Pump-outs twice weekly at the towers' peak; menstrual products stocked at every washroom under the standing offer.", "procedure-14"],
  ["interaction-hi-06", "2027-04-08", "organization-02", "contact-02", "Meeting", "Priya Raman", "T3's lobby: the second exit stair moves to the east core wall.", "requirement-hi-02, design-package-hi-02"],
];
