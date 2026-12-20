# SITE: screening layers and imported GIS

SITE's existing map is the GIS workspace. Demo screening vectors use local Harbour Island site metres and the same geographic anchor as the model; native elevations and contours use stored synthetic terrain. Available layers include wetlands, broad habitat / species-at-risk screening, archaeology screening zones, roads, land use / zoning, utilities, water and site context. These are **fictional teaching geometry**, not authoritative delineations, protected species location records, archaeological findings, engineering surveys, planning approvals or work release.

Toggle layers, adjust opacity and inspect the selected map location with source/date and terrain context. Import valid WGS84 GeoJSON with source/custodian and source date; reject invalid geometry, projection/coordinate errors and out-of-model extents rather than silently moving or validating them. Imported user layers are kept in the shared project store under the model scope; export visible screening vectors as standard GeoJSON. Import is never proof that an environmental, heritage or zoning condition is met. Obtain current official mapping and qualified assessments for actual project decisions.

Screenings are derived lazily on entering the SITE map (no additional default seed rows or inflated project counts). This keeps the model and optional GIS layers usable together.
