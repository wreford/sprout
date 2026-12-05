#note : "Sprout's batteries-included library (ring 3): construction and project work. It runs inside the extended library's cell (ext.sp), so it sees every name in rings 1 and 2 and nothing above; a page runs inside this file's cell. Its words come as the catalogue is settled (docs/SPROUT-LIBRARY.md), each when a second app needs it. Each word's #note ends with an example and what it gives, and the suite runs every one."

#is-late : "is-late [record, today]: still open, and its due date (kept as 2026-12-05) has passed. Example: is-late [[status : \"open\", due : \"2026-12-01\"], \"2026-12-05\"] gives true"
is-late : [r today | r status = "open" and (r due < today)]

#made-up : "the made-up project every demonstration app shares: us (the general contractor), the consultants, and the people at each. Synthetic: no real firm or person. Example: made-up consultants 2 gives Brant Structural"
made-up : [
  us : "Harbourline Builders"
  consultants : ["Lakeshore Architects", "Brant Structural", "Kestrel Mechanical", "Ridgeway Electrical"]
  people : [[name : "Dana Okafor", company : "Harbourline Builders"], [name : "Luc Tremblay", company : "Harbourline Builders"], [name : "Mira Castellano", company : "Lakeshore Architects"], [name : "Owen Brant", company : "Brant Structural"], [name : "Sana Qureshi", company : "Kestrel Mechanical"], [name : "Theo Lindqvist", company : "Ridgeway Electrical"]]
]
