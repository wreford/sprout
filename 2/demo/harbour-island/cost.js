// Harbour Island's cost of a day, its commitments and its changes: rows in the columns of data.js's tables, which spread them in. Made up, like the rest of the demonstration.
// the cost of the site carrying on one more working day, by project (data.js's INDIRECT)
export const indirect = { "harbour-island-reclamation": 21000, "harbour-island-tunnel": 165000, "harbour-island-towers": 240000, "harbour-island-wastewater": 19000, "harbour-island-energy": 12000, "harbour-island-renewables": 26000, "harbour-island-terminal": 14000, "harbour-island-airfield": 31000 };
export const commitments = [
  ["commitment-hi-01", "harbour-island-tunnel", "Immersed-tube tunnel, design-build", "organization-22", "Subcontract", "harbour-island-tunnel.1", 1240000000, 1215000000, 826000000, "Committed", "2025-06-15", "activity-hi-tunnel-tube, potential-change-hi-01, inventory-hi-01"],
  ["commitment-hi-02", "harbour-island-towers", "Towers T1 to T5: general contract", "organization-23", "Subcontract", "harbour-island-towers.2", 4100000000, 4060000000, 1420000000, "Committed", "2025-11-02", "activity-hi-t2-structure, activity-hi-t4-structure, fleet-hi-02"],
  ["commitment-hi-03", "harbour-island-renewables", "Six 4 MW turbines: supply and commissioning", "", "Purchase order", "harbour-island-renewables.2", 150000000, 148000000, 44400000, "Late", "2026-09-01", "risk-hi-02, issue-hi-02, activity-hi-turbine-delivery, activity-hi-turbines-erect"],
  ["commitment-hi-04", "harbour-island-energy", "Gas main and energy centre", "", "Tender", "harbour-island-energy.1", 170000000, 0, 0, "In tender", "", "activity-hi-gas-tender, design-package-hi-03, submittal-hi-05"],
];
export const changes = [
  ["potential-change-hi-01", "harbour-island-tunnel", "Cross-passage 7: recovery after the flood", "Potential change", "Pumping, cleaning, a second gasket and three weeks of the marine crew (rfi-hi-01)", 4800000, 15, "Pending", "2027-03-05", "rfi-hi-01, issue-hi-01, risk-hi-01, decision-hi-02"],
  ["change-order-hi-01", "harbour-island-terminal", "Floating pontoon and a 24 m gangway", "Change order", "rfi-hi-06: the fixed gangway runs 1 in 9 at low water", 640000, 0, "Approved", "2027-03-12", "rfi-hi-06, activity-hi-pier-fenders"],
  ["potential-change-hi-02", "harbour-island-renewables", "Bubble curtain for monopile driving", "Potential change", "rfi-hi-05: the lake permit's noise limit at 750 m", 1900000, 5, "Draft", "2027-04-14", "rfi-hi-05, permit-hi-02, risk-hi-03"],
];
