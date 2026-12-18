// Harbour Island's safety records, its punch list and its marine fleet: rows in the columns of data.js's tables, which spread them in. Made up, like the rest of the demonstration.
export const safety = [
  ["safety-hi-01", "harbour-island", "Near miss: a ballast hose let go on element 14's deck", "Near miss", "2027-03-30", "Tomas Lindqvist", "Closed", "activity-hi-tunnel-tube"],
  ["safety-hi-02", "harbour-island", "T2 level 36: perimeter screen gap over 150 mm at the jump form", "Observation", "2027-04-13", "Aisha Benali", "Open", "activity-hi-t2-structure"],
  ["safety-hi-03", "harbour-island", "First aid: a cut hand on a racking rail, solar row 3", "First aid", "2027-04-07", "Jonas Weber", "Closed", "activity-hi-solar-rows"],
];
// Harbour Island: T1's deficiencies
export const punch = [
  ["punch-hi-01", "harbour-island", "T1 level 12 corridor: sprinkler head cover plates missing", "T1 level 12", "Mechanical", "Open"],
  ["punch-hi-02", "harbour-island", "T1 podium lobby: terrazzo cracked at the expansion joint", "T1 lobby", "Finishes", "Open"],
  ["punch-hi-03", "harbour-island", "T1 level 52: curtain wall shim stack over 25 mm, plate detail to fit", "T1 level 52", "Curtain wall", "Open"],
  ["punch-hi-04", "harbour-island", "T1 level 8, suite 0804: balcony door drags on the sill", "T1 level 8", "Glazing", "Closed"],
  ["punch-hi-05", "harbour-island", "T1 parking P2: floor drain set high, water ponds", "T1 P2", "Concrete", "Open"],
  ["punch-hi-06", "harbour-island", "T1 roof: davit base bolts not torqued and tagged", "T1 roof", "Steel", "Done"],
  ["punch-hi-07", "harbour-island", "T1 level 12 stair: nosing loose at the landing", "T1 level 12", "Steel", "Closed"],
];
// Harbour Island: the island's marine fleet, shared by its areas (at: the area that has it)
export const fleet = [
  ["fleet-hi-01", "harbour-island", "Floating crane, 1,200 t", "Crane", "90 × 36 m barge, 1,200 t at 30 m", "organization-24", "harbour-island-tunnel", "2025-11-02", "2027-08-27", 1900000, "On site", "harbour-island-renewables: turbine foundations on alternate weeks from 03MAY2027", "activity-hi-tunnel-tube, activity-hi-turbine-foundations"],
  ["fleet-hi-02", "harbour-island", "Tower crane TC-4, luffing, 64 tonne-metres", "Crane", "Jib 55 m, climbing", "organization-23", "harbour-island-towers", "2026-06-01", "2027-11-05", 86000, "On site", "T4 from JAN2028, after the rafts", "activity-hi-t2-structure, activity-hi-t4-structure, commitment-hi-02"],
  ["fleet-hi-03", "harbour-island", "Jack-up barge for the turbines", "Barge", "Four legs, 60 m; an 800 t crane", "organization-24", "Yard, Hamilton", "2027-04-01", "2028-05-26", 2550000, "Reserved", "harbour-island-renewables from 04OCT2027, if the turbines come", "activity-hi-turbines-erect, risk-hi-02, submittal-hi-03"],
];
