// Fictional Harbour Island design criteria and planning records, as of 19 April 2027.
// These are project-specific demonstration criteria, not building-code or regulatory advice.
// Keep the stable area/slot IDs: an open record may be linked elsewhere or reviewed in Triage.
// Each topic has one exact schedule activity and an optional physical component; cross-links
// connect the requirement, risk, assumption and decision without inventing another project.
const areas = [
  { name:"Reclamation and seawall", owner:"Ines Okafor", base:100,
    requirements:[
      ["crest","seawall","seawall","Retain crest elevation at the completed seawall","Inspection","Crest at +5.0 m relative to site datum","Completion survey records +5.08 m minimum","Met",""],
      ["fill","reclaim-fill","island-fill","Reclaimed platform finished grade","Inspection","Finished platform at +3.0 m relative to site datum","54 ha completion survey confirms target grade","Met",""],
      ["dredge","reclaim-dredge","island-fill","Dredged footprint acceptance","Inspection","Survey confirms contract excavation footprint before fill","Completed hydrographic survey accepted before placement","Met",""],
      ["surcharge","reclaim-surcharge","island-fill","Tower zone preload release","Analysis","Surcharge release based on settlement observations","Engineer reviewed the final settlement trend before release","Met",""],
      ["monitor","reclaim-settlement","island-fill","Settlement monitoring coverage","Inspection","Read all designated settlement plates monthly until September 2027","Two April readings not yet entered in the monitoring log","Open","2027-04-26"],
      ["threshold","reclaim-settlement","island-fill","Survey trend escalation criterion","Review","Escalate any post-handover plate trend over 5 mm/month for engineering review","Monthly reporting template is agreed; trend review pending","Open","2027-04-21"],
      ["asbuilt","reclaim-closeout","","Reclamation as-built surface handover","Review","Georeferenced survey surfaces indexed by area and date","Draft survey package assembled; final file naming review pending","Revising","2027-05-12"],
      ["drainage","reclaim-closeout","","Surface drainage acceptance record","Inspection","Each completed drainage outfall identified and surveyed","Two discharge points await final joint inspection","Open","2027-05-14"],
      ["wall","reclaim-closeout","seawall","Revetment maintenance baseline","Review","Indexed baseline photographs and survey reference for spring inspections","West and south runs indexed; north run awaiting index check","Open","2027-05-07"]
    ],
    risks:[
      ["monitor","Localized settlement above the assumed trend","Heterogeneous fill and differing drainage paths","Additional survey and local remedial grading","Open",3,4,4200000,15,"Review plate trends weekly; agree localized repair options before podium handovers","up"],
      ["wall","Armour movement after lake storms","Seasonal storms can disturb exposed revetment sections","Local repair and temporary exclusion area","Watch",2,3,1100000,4,"Walk revetment after major storms; retain stone-laying contingency","flat"],
      ["asbuilt","Survey data rejected at handover","Inconsistent local survey references between contractors","Reconversion and delayed closeout","Open",2,2,180000,5,"Validate coordinates on control points before transmittal","down"],
      ["drainage","Drainage outlets not accepted","Two final outlet checks remain","Reinspection and local corrections","Watch",2,2,240000,3,"Complete joint check with Island operations and track photographs","flat"],
      ["surcharge","Rework of completed preload zone","Settlement trend during preload had been uncertain","Reprocessing and extended surcharge","Closed",1,4,3200000,15,"Engineer accepted preload release in December 2025; continue separate settlement monitoring","down"]
    ],
    assumptions:[
      ["monitor","All settlement plates remain accessible during tower work","Inspection routes and plate locations issued to the area supervisors","2027-03-15","2027-04-24","Open","Provide temporary alternative survey points if plates are obstructed"],
      ["threshold","Monthly surveys are adequate between rainfall and load milestones","Geotechnical review calendar and current plate trends","2027-03-20","2027-04-21","Open","Increase frequency and arrange engineering review"],
      ["asbuilt","Contractor survey files use the agreed horizontal datum","Survey index and prior submissions use the project reference system","2027-03-30","2027-05-05","Open","Reproject source surveys and check all control points"],
      ["drainage","Completed drainage outlets remain clear of stockpiles","Walkdown plan and storage layout dated March","2027-03-16","2027-04-14","Open","Move storage and reinspect drainage paths"],
      ["wall","Spring revetment inspection can be walked from land","Completion photos and access route agreed at handover","2027-01-12","2027-04-28","Open","Arrange marine access for any inaccessible face"],
      ["fill","Finished grade conforms to the released survey baseline","Completion survey and accepted fill quantities","2026-06-15","2026-09-30","Validated","Issue local grade correction where future surveys differ"],
      ["surcharge","Preload release criterion was achieved across the tower zone","Engineer’s December 2025 acceptance and plate readings","2025-11-20","2025-12-19","Validated","Reassess the affected foundation zone rather than extending accepted release automatically"]
    ],
    decisions:[
      ["monitor","Keep settlement monitoring with the reclamation area through September","2027-03-24","A single responsible owner gives the tower teams a consistent baseline and escalation path"],
      ["asbuilt","Use one survey coordinate reference in the closeout index","2027-04-06","Avoid multiple uncontrolled coordinate transforms during model handover"],
      ["wall","Start the spring revetment walk from the land side","2027-04-11","The accessible route avoids booking a vessel unless the walk identifies an inaccessible section"],
      ["drainage","Require a joint inspection for the two unaccepted outlets","2027-04-14","Construction and operations need to agree the same asset handover condition"]
    ]
  },
  { name:"Shore tunnel", owner:"Tomas Lindqvist", base:200,
    requirements:[
      ["joint","tunnel-tube","tunnel-tube","Element 15–18 joint acceptance","Test","Two project-specified leak tests before each adjacent passage is opened","Second-test review outstanding for the element 15 release","Not met","2027-04-26", "rfi-hi-01, submittal-hi-01, decision-hi-02"],
      ["cast","tunnel-casting","tunnel-tube","Element 15 dimensional acceptance before launch","Inspection","Accept measured geometry against the signed casting drawing","Casting records and dimensional survey under review","Open","2027-04-23","submittal-hi-01"],
      ["bed","tunnel-trench","tunnel-tube","Trench bed level acceptance","Inspection","Hydrographic survey matches signed bedding tolerances","Pre-placement survey accepted at trench completion","Met",""],
      ["passage","tunnel-cross-passages","tunnel-tube","Cross-passage 7 recovery hold point","Review","Engineer disposition and documented acceptance before reopening affected work","Disposition open pending the response on the failed joint","Not met","2027-04-26","rfi-hi-01, issue-hi-01"],
      ["portal","tunnel-cofferdam-open","tunnel-portal","Island portal transition readiness","Review","Portal survey, temporary works acceptance and interface release signed before opening","Temporary works release package in progress","Open","2027-06-10"],
      ["drain","tunnel-deck","tunnel-tube","Tunnel drainage functional acceptance","Test","Every designated sump operates in the commissioning test sequence","Sump installation and commissioning test plan not yet complete","Open","2027-11-05"],
      ["vent","tunnel-deck","tunnel-tube","Ventilation system functional integration","Test","All project-defined ventilation modes demonstrated against approved test scripts","Test scripts awaiting final system integrator review","Open","2027-11-08"],
      ["scada","tunnel-systems","tunnel-tube","Tunnel systems point-to-point acceptance","Test","Every safety-case interface has a reconciled I/O point list and test result","Draft control-point schedule under design review","Open","2027-11-05"],
      ["open","tunnel-commission","tunnel-portal","Traffic opening dossier complete","Review","Operator acceptance, commissioning records and required approvals signed before opening","Dossier index issued; most commissioning results await autumn tests","Open","2027-11-29","activity-hi-tunnel-open"]
    ],
    risks:[
      ["joint","Element 15 release misses the immersion slot","Acceptance-document reviewers and marine slot booking can fall out of sequence even if the element passes its tests","Additional marine standby due to review timing; excludes the separate joint-leak recovery risk","Open",3,4,3600000,8,"Pre-book review attendance; hold the launch until acceptance is documented","up"],
      ["portal","Portal transition interface mismatch","Two work fronts reference independently surveyed tie-ins","Local interface redesign and a later ramp start","Open",2,4,4500000,10,"Run combined survey review before the cofferdam opening milestone","flat"],
      ["drain","Drainage test requires another commissioning shift","Wet test sequence and temporary supplies not yet confirmed","Local test repeat and specialist standby","Watch",2,3,480000,3,"Reserve repeat-test slots and confirm temporary services early","flat"],
      ["scada","Controls mapping rework late in autumn","Separate package point lists are still in revision","Repeat interface testing and delayed system turnover","Open",3,3,880000,6,"Reconcile point list at integrated design review and freeze interface identifiers","up"],
      ["bed","Bedding survey rejected before first placement","Hydrographic records might not have matched the agreed reference","Would have required remobilization","Closed",1,3,1300000,5,"Trench bedding accepted before placement in 2026","down"]
    ],
    assumptions:[
      ["cast","Casting records arrive with the element 15 dimensional survey","Supplier transmittal schedule and April submittal target","2027-04-03","2027-04-23","Open","Hold launch acceptance review and rebook inspectors"],
      ["joint","A reserved immersion window remains available after joint review","Marine spread look-ahead and two remaining launch opportunities","2027-04-10","2027-04-27","Open","Re-sequence the marine crew without bypassing release checks"],
      ["portal","Shore and island survey networks share the approved control","Both portal teams reference the issued survey control index","2027-03-27","2027-05-26","Open","Reconcile independent measurements before opening the interface"],
      ["drain","Temporary water and power are available for wet testing","Commissioning services outline and site-services allocation","2027-04-05","2027-10-18","Open","Arrange alternative supplies; no untested acceptance"],
      ["vent","Ventilation supplier specialists are available during November tests","Supplier planning meeting and preliminary resources","2027-03-30","2027-09-30","Open","Confirm replacement slots or revise commissioning sequence"],
      ["scada","The final point list can be frozen before panel testing","Systems integration workshop established a common identifier format","2027-04-07","2027-07-30","Open","Escalate open interfaces and revise the commissioning forecast"],
      ["bed","Bedding survey supports the signed placement profile","Engineer accepted trench survey at completion","2026-05-29","2026-06-26","Validated","Re-survey any disturbed area before subsequent work if conditions change"],
      ["passage","A single recorded joint test is enough to release passage work","Earlier passage work was opened before its second test; flood in February disproved the allowance","2027-01-20","2027-02-16","Invalidated","Require both recorded tests and the engineer’s disposition before release"]
    ],
    decisions:[
      ["cast","Keep dimensional survey in the element launch release package","2027-04-05","A completed casting record alone cannot establish that the interfaces match"],
      ["joint","Reserve a joint reinspection slot without releasing element 15","2027-04-14","Protect the marine schedule but preserve the project's acceptance hold"],
      ["portal","Run one combined portal interface survey review","2027-04-12","Both construction fronts need the same set of tie-in coordinates"],
      ["scada","Freeze shared control point identifiers before integrated tests","2027-04-18","Prevent duplicate and missing tags when different packages are connected"]
    ]
  },
  { name:"Towers and podium", owner:"Aisha Benali", base:300,
    requirements:[
      ["raft","rafts","tower-t3","T3 raft pile cut-off acceptance","Inspection","Approved pile cut-off survey and starter bar disposition before raft release","Submittal requires revision and resubmission","Not met","2027-04-28","submittal-hi-06, assumption-hi-03"],
      ["t1core","t1-structure","tower-t1","T1 structural topping-out records","Review","All completed floor pour records and survey index transferred","T1 topping-out review records accepted in February","Met",""],
      ["outrigger","t2-structure","tower-t2","T2 level 40 outrigger design consistency","Review","Formwork and issued structural drawings show the same required wall geometry","900 mm and 1,100 mm drawings differ; answer outstanding","Not met","2027-04-26","rfi-hi-02, submittal-hi-02, action-hi-02"],
      ["t3core","t3-structure","tower-t3","T3 core coordination release","Analysis","Coordinated core penetration and sleeve drawing accepted before affected pour","Interface model in review; structural disposition pending","Open","2027-05-05"],
      ["t1wall","t1-cladding","tower-t1","T1 curtain wall anchor adjustment","Inspection","Shims within 25 mm; above this, approved alternative detail on site","SK-311 issued; affected level 48–56 inspection still to close","Revising","2027-04-27","rfi-hi-03, punch-hi-03"],
      ["t1fit","t1-fitout","tower-t1","T1 suite sample-room acceptance","Demonstration","Signed owner finish and services sample before repetitive fit-out turnover","Sample-room inspection booked; commissioning interface outstanding","Open","2027-05-14"],
      ["t2fit","t2-finish","tower-t2","T2 facade-to-services interface release","Review","Coordinated edge detail and service access accepted for repeated floors","A coordination model exists; issue for construction awaits review","Open","2027-06-18"],
      ["t4","t4-structure","tower-t4","T4 construction-stage engineering review","Analysis","Engineer accepts construction-stage load cases before structure mobilization","Design assumptions issued for review; analysis not complete","Open","2027-12-08"],
      ["t5","t5-structure","tower-t5","T5 service penetration and structural coordination","Review","All planned core openings have one controlled drawing reference","Early services routing model under development","Open","2028-04-28"]
    ],
    risks:[
      ["outrigger","T2 outrigger detail forces a jump-form re-set","Structural drawing discrepancy at level 40","Additional formwork modification and crew standby","Open",4,4,2300000,7,"Get engineer disposition before the form climbs; protect alternative crew work","up"],
      ["raft","T3 cut-off survey requires pile-head rework","Raft submittal is not yet accepted","Local pile-head correction and deferred pour","Open",4,4,3100000,9,"Complete joint survey and resolve accepted starter bar detailing","up"],
      ["t1wall","Curtain-wall adjustment recurs on adjacent floors","Slab edge tolerance exceeded on several upper levels","Additional installation and inspection effort","Watch",3,3,1450000,5,"Survey each release zone before dispatching that floor’s panels","down"],
      ["t4","Specialist formwork and crane availability overlap other towers","T4 mobilization follows other vertical work and relies on a shared market","Procurement premium or later workface start","Watch",2,4,5200000,15,"Compare crane and formwork commitments against the 2028 mobilization plan","flat"],
      ["t1fit","Late suite sample-room approval causes repetitive rework","Owner finishes and services integration not yet signed","Replacement finishes in released areas","Open",2,3,650000,4,"Limit repetitive release to agreed sample configurations","flat"]
    ],
    assumptions:[
      ["raft","Geotechnical pile records remain traceable to T3 cut-off points","Survey grid and pile as-built register from the piling subcontractor","2027-04-03","2027-04-23","Open","Reconcile mismatched IDs before raft release"],
      ["outrigger","Existing jump form can accommodate the engineer’s selected wall detail","Vendor preliminary adjustment allowance","2027-04-12","2027-04-26","Open","Obtain engineered formwork modification and resequence the crew"],
      ["t3core","MEP penetrations remain within the reserved core zones","Concept coordination model and current services routes","2027-03-27","2027-05-05","Open","Resolve affected openings with engineer before the next release"],
      ["t1wall","Original shim allowance covers all surveyed T1 upper-floor deviations","Initial 25 mm anchor shim allowance; later survey identified up to 32 mm deviation","2027-02-22","2027-03-29","Invalidated","Use the documented alternative disposition and inspect affected locations"],
      ["t1fit","Owner sample-room representatives attend the May review","Fit-out review schedule with documented attendee requests","2027-04-06","2027-05-07","Open","Book an alternate review without releasing repeat finishes first"],
      ["t4","The shared crane market can supply T4’s planned mobilization","2027 equipment enquiries only; not a purchase order","2027-04-10","2027-10-29","Open","Compare alternative crane sequencing and schedule contingencies"],
      ["t1core","T1 topping-out survey covers the completed superstructure","February structural handover index","2027-02-10","2027-02-26","Validated","Reconcile any later correction as a new controlled survey revision"]
    ],
    decisions:[
      ["outrigger","Keep the level 40 formwork release on hold for the engineer’s answer","2027-04-14","An assumed dimension cannot substitute for the controlled drawing"],
      ["t1wall","Apply SK-311 only within its accepted survey envelope","2027-04-12","Prevent field improvisation outside the disposition"],
      ["t1fit","Accept one sample room before releasing repetitive suite finishes","2027-04-04","Early owner review avoids repeating a defect hundreds of times"],
      ["raft","Use pile-by-pile reconciled survey identification for T3 release","2027-04-17","A single register will tie the disposition to the physical foundation"]
    ]
  },
  { name:"Wastewater and outfall", owner:"Rohan Mehta", base:400,
    requirements:[
      ["found","wwtp-earthworks","wastewater-plant","Plant foundation acceptance package","Review","Foundation inspection and survey index complete","Foundation completion package accepted in May 2026","Met",""],
      ["tank","wwtp-build","wastewater-plant","Membrane tank coating release","Inspection","Coating inspections follow rail and anchor installation accepted by design","Rails-first detail agreed; final coating inspection sequence being planned","Open","2027-06-18","rfi-hi-04"],
      ["tight","wwtp-build","wastewater-plant","Tank integrity acceptance","Test","Every process tank completes the specified integrity test before process commissioning","Tank test plan reviewed; remaining construction and tests outstanding","Open","2027-07-23"],
      ["outfall","outfall","outfall","Outfall alignment and diffuser as-built record","Inspection","900 m outfall alignment and diffuser configuration surveyed against the released design","Installation completion survey accepted December 2026","Met",""],
      ["modules","wwtp-membranes","wastewater-plant","Membrane cassette serial and position register","Inspection","All installed cassettes reconciled against supplier serial numbers and tank location","Installed cassettes identified; remaining delivery register to be reconciled","Open","2027-06-08","submittal-hi-04"],
      ["control","wwtp-electrical","wastewater-plant","Process instrumentation loop check","Test","Every controlled process instrument has a signed loop-check result","Installation commenced; final point list and test completion outstanding","Open","2027-07-12"],
      ["sludge","wwtp-commission","wastewater-plant","Seed sludge acceptance and delivery booking","Review","Supplier booking and plant intake acceptance documented before seeding","Delivery enquiry started; booking not confirmed","Open","2027-06-30","action-hi-05"],
      ["process","wwtp-commission","wastewater-plant","Membrane plant performance run","Test","Complete the project-defined performance run under the approved test plan","Operating criteria agreed preliminarily; test results not yet available","Open","2027-08-30"],
      ["operate","wwtp-service","wastewater-plant","Wastewater operator turnover","Review","Operator training, maintenance plan and acceptance documentation complete","Training dates pencilled in; turnover package pending","Open","2027-08-30"]
    ],
    risks:[
      ["tank","Coating inspection fails at rail anchor locations","Multiple embedded interfaces require consistent completion sequence","Localized coating repair and repeat inspection","Watch",2,3,650000,5,"Confirm accepted rail and anchor detail before coating; retain repair access","flat"],
      ["modules","Membrane cassette delivery sequence slips","Imported supplier lots are being released in stages","Installation team standby or resequencing","Open",3,3,920000,8,"Confirm serial/lot shipping plan and review transport milestones weekly","up"],
      ["control","Instrumentation identifiers differ from the final control list","Electrical and process packages have independent item schedules","Loop check repeats and system turnover delay","Open",2,3,380000,4,"Coordinate final list and perform early point reconciliation","flat"],
      ["sludge","Seed sludge booking misses the planned August commissioning start","Supplier availability and intake arrangements unconfirmed","Delayed biological start-up","Open",3,4,740000,10,"Confirm delivery and acceptance conditions by June; identify alternate supplier","up"],
      ["outfall","Outfall alignment deviates from survey tolerance","Completed construction had an initial as-built survey risk","Would require survey or corrective works","Closed",1,3,900000,6,"Completion survey accepted; preserve record in the plant turnover dossier","down"]
    ],
    assumptions:[
      ["tank","Coating contractor and rail installer can stage their work without overlap conflict","Accepted rails-first RFI and remaining tank sequence","2027-03-18","2027-05-14","Open","Replan tank handoff and inspection slots"],
      ["tight","Temporary test water and drainage can support integrity tests","Project testing services outline","2027-03-31","2027-06-25","Open","Arrange alternate permitted supply and disposal before tests"],
      ["modules","Supplier lot references match the plant asset numbering system","Approved-as-noted cassette shop drawing and draft asset register","2027-03-16","2027-05-07","Open","Reconcile duplicate or missing serial labels"],
      ["control","Process commissioning team can attend electrical loop tests","Commissioning responsibility schedule","2027-04-05","2027-06-30","Open","Reserve alternate qualified technicians and revise test calendar"],
      ["sludge","Suitable seed sludge is available in the first week of August","Preliminary supplier enquiry, no booking yet","2027-04-08","2027-06-30","Open","Switch source under approved acceptance criteria or defer seeding"],
      ["process","Performance run can use the planned temporary commissioning utilities","Draft start-up services schedule","2027-04-11","2027-07-23","Open","Confirm alternate services and adjust the performance run"],
      ["outfall","Completion survey is adequate for the operator's asset mapping","Accepted December survey and diffuser record","2026-11-09","2026-12-18","Validated","Re-survey any section found incomplete during turnover"]
    ],
    decisions:[
      ["tank","Complete rail installation and its inspection before tank coating release","2027-03-29","This follows the documented design response and avoids penetrations through accepted coating"],
      ["modules","Track cassettes by both supplier serial and installed location","2027-04-12","A serial list without location cannot support reliable maintenance"],
      ["sludge","Hold a confirmed supplier booking before scheduling the first seeding day","2027-04-14","Protect the start-up sequence without assuming an unconfirmed delivery"],
      ["operate","Invite operations to review turnover records before the performance run","2027-04-18","Early review reduces the chance of missing maintenance and training deliverables"]
    ]
  },
  { name:"Gas and district energy", owner:"Claire Dubois", base:500,
    requirements:[
      ["tender","gas-tender","gas-main","Gas main tender design scope aligned","Review","Tender scope identifies all trench interfaces, tests and material responsibilities","Design package HI-03 in revision; scope review underway","Revising","2027-04-30","design-package-hi-03, commitment-hi-04"],
      ["route","gas-main","gas-main","Independent gas trench alignment","Analysis","Main runs in its designated trench rather than the traffic tunnel","Concept alignment beside tube model; detailed survey release pending","Open","2027-07-16","submittal-hi-05"],
      ["trace","gas-main","gas-main","Gas main material traceability","Inspection","Each spool and field joint traceable to approved material and inspection records","Procurement specification drafted; actual installation records not started","Open","2027-12-10"],
      ["test","gas-main","gas-main","Gas main pre-service acceptance","Test","All approved integrity tests and acceptance records closed before service release","Test responsibilities included in draft tender; results not yet available","Open","2027-12-17"],
      ["station","gas-station","gas-main","Pressure reduction station control handover","Test","Approved commissioning checks complete and accepted by the operator","Station layout in concept review; control test plan pending","Open","2027-12-10"],
      ["loads","energy-centre","energy-centre","District energy capacity basis","Analysis","Peak heating and cooling load schedule reconciled across all five towers","T1–T3 preliminary loads available; T4–T5 design not finalized","Open","2027-08-20"],
      ["access","energy-centre","energy-centre","Maintainable plant layout","Review","Document equipment replacement routes and service access in the coordinated plant model","Plant envelope model issued; access review not completed","Open","2027-08-06"],
      ["loops","energy-loops","energy-centre","Distribution loop handover index","Review","Each building connection identified, tested and recorded against issued loop drawings","Concept routes allocated; site connection records await construction","Open","2028-02-04"],
      ["service","energy-service","energy-centre","District energy operator acceptance","Demonstration","Operator accepts the project-defined service readiness tests and training","Readiness criteria agreed in outline; tests and training pending","Open","2028-02-28"]
    ],
    risks:[
      ["tender","Gas tender includes ambiguous temporary works scope","Design package is still in revision and trench interfaces span packages","Claim for excluded interfaces or award delay","Open",3,3,1750000,4,"Reconcile tender scope with civil and marine interfaces before award","up"],
      ["route","Utility corridor survey changes the proposed gas alignment","Detailed survey at the island transition is not yet accepted","Local routing redesign and trench rework","Open",2,4,2600000,8,"Confirm corridor survey and route interfaces before construction release","flat"],
      ["trace","Material delivery records cannot be matched to spool identifiers","Tender suppliers use differing item numbering systems","Quarantine and documentation recovery before acceptance","Watch",2,2,270000,3,"Specify traceability format at procurement and check each delivery lot","flat"],
      ["loads","T4 and T5 revised loads require central plant adjustments","Office and suite demand assumptions are at concept level","Equipment procurement change or additional capacity","Watch",3,4,4800000,12,"Update load matrix at design freezes and reserve review before award","up"],
      ["loops","Tower-service connections are inaccessible at loop tie-in","Civil works and tower finishes overlap future interface dates","Temporary access or resequencing of connections","Watch",2,3,840000,5,"Review building readiness before loop work package releases","flat"]
    ],
    assumptions:[
      ["tender","Tender pricing includes shared trench interface obligations","Draft request for quotation and work-breakdown descriptions","2027-04-06","2027-04-28","Open","Resolve bid qualifications and revise the procurement forecast"],
      ["route","The independent utility corridor remains within its reserved envelope","Concept model and utility allocation drawing","2027-03-22","2027-06-30","Open","Update route and interface surveys before trench release"],
      ["trace","Suppliers can provide the requested item-level traceability","Preliminary vendor documentation responses","2027-04-08","2027-07-16","Open","Require alternate records or replace the untraceable lot"],
      ["station","Vendor lead time supports the station construction sequence","Budget quotations; final order not yet placed","2027-04-07","2027-06-15","Open","Review alternate suppliers and adjust the station forecast"],
      ["loads","T4 office cooling profile remains within concept plant allocation","Preliminary tower occupancy and office-use assumptions","2027-03-30","2027-08-13","Open","Revise capacity basis and obtain a formal design decision"],
      ["access","Replacement access can be retained in the plant envelope","Early equipment layout and building volume model","2027-04-11","2027-07-30","Open","Change coordinated plant layout before procurement release"],
      ["loops","Building connection locations remain consistent through design freeze","Coordination matrix from utilities workshop","2027-04-14","2027-09-17","Open","Reconcile affected tie-in design and construction sequence"]
    ],
    decisions:[
      ["tender","Combine civil interface review with gas tender evaluation","2027-04-10","Resolve package boundaries before comparing bid totals"],
      ["route","Retain the separate gas trench basis in the coordinated corridor model","2027-03-27","Future design and construction teams need an explicit interface allocation"],
      ["loads","Use a tower-by-tower load matrix for plant review","2027-04-12","One undifferentiated peak load masks the effect of tower design changes"],
      ["access","Include major equipment replacement access in the design review","2027-04-17","A plant that fits in its model must also be maintainable after handover"]
    ]
  },
  { name:"Solar and grid", owner:"Jonas Weber", base:600,
    requirements:[
      ["pile","solar-piles","solar-field","Solar racking foundation acceptance","Inspection","Accepted installation survey and pile inspection for each released rack zone","Forty-five percent of racking foundations in work; release index being updated","Open","2027-06-22"],
      ["layout","solar-rows","solar-field","Solar array nominal capacity allocation","Analysis","Nominal 12 MW project allocation distributed across identified array rows","Twelve-megawatt concept allocation; final module schedule awaiting procurement","Open","2027-05-21"],
      ["shade","solar-rows","solar-field","Shading and row layout coordination","Analysis","Validate array spacing against approved yield and access assumptions","Row envelopes are modelled; final shading review outstanding","Open","2027-05-28"],
      ["inspect","solar-rows","solar-field","Module serial and row location register","Inspection","Every installed module batch linked to location and supplier acceptance record","Thirty percent installation progress; index under development","Open","2027-09-03"],
      ["inverter","solar-inverters","solar-field","Inverter enclosure coordination","Review","Supplier enclosure access and cable routing reviewed in the coordination model","Concept equipment layout awaiting vendor dimensions","Open","2027-06-04"],
      ["cables","solar-inverters","solar-field","Collector circuit documentation","Review","Every collector circuit has an approved route and controlled termination schedule","Draft collector schedule; final route review pending","Open","2027-09-24"],
      ["gridpermit","grid-connection","","Lake export cable permit release","Review","Required external permission documented before cable installation","Lake permit is in review, not yet issued","Not met","2027-10-15","permit-hi-02"],
      ["gridcheck","grid-connection","","Grid connection test readiness","Test","Utility-approved test plan and accepted interface documentation before connection","Design meetings commenced; integrated acceptance tests not yet available","Open","2028-04-21"],
      ["turnover","grid-connection","","Renewables maintenance handover","Review","Asset schedule, warranty records and operator training accepted","Maintenance index in outline; completion depends on construction and commissioning","Open","2028-04-27"]
    ],
    risks:[
      ["pile","Rack foundation installation rates fall below planned production","Variable fill conditions and limited layout access","Additional crew shifts and local layout correction","Watch",3,3,850000,6,"Review measured pile productivity weekly and protect access zones","flat"],
      ["layout","Selected module changes reduce allocated capacity or require layout adjustment","Supplier module schedule not yet committed","Row redesign and procurement adjustment","Open",2,3,1200000,6,"Complete module selection against the available area before repetitive installation","up"],
      ["inverter","Supplier enclosure dimensions clash with reserved service locations","Final vendor dimensions remain unconfirmed","Local layout rework before electrical installation","Watch",2,2,240000,3,"Reconcile enclosure outline and service routes at vendor review","flat"],
      ["gridpermit","Export cable permit is not issued before construction release","External review is in progress without an issue date","Marine installation window delayed","Open",3,5,2900000,15,"Engage permit reviewer, maintain submission checklist and plan alternate marine window","up"],
      ["gridcheck","Utility acceptance tests require another booked outage","Utility interface test calendar not confirmed","Additional specialist attendance or later connection","Watch",2,4,820000,7,"Agree test window and repeat-test provisions well before commissioning","flat"]
    ],
    assumptions:[
      ["pile","Survey set-out remains available across all planned rack zones","Released rack layout and foundation survey record","2027-03-16","2027-04-27","Open","Re-establish survey control before the affected zone proceeds"],
      ["layout","Selected module output and count achieve the 12 MW nominal allocation","Preliminary module schedule and site allocation","2027-03-26","2027-05-14","Open","Reassess actual module schedule and approved row count"],
      ["shade","Adjacent reserved developments do not materially change shading assumptions","Concept shading study and tower envelope model","2027-04-02","2027-05-21","Open","Repeat the yield review against updated geometry"],
      ["inspect","Supplier lot labels can be carried into the operator asset index","Procurement quality checklist","2027-04-07","2027-05-28","Open","Create reconciled location references during receipt inspection"],
      ["cables","Collector routes remain accessible during module installation","Preliminary route allocation and construction sequence","2027-04-10","2027-06-11","Open","Coordinate revised access with rack installation releases"],
      ["gridpermit","Permit review can complete before the planned export cable window","Application submitted in January; review ongoing","2027-04-11","2027-09-24","Open","Reschedule marine spread and revise the connection forecast"],
      ["gridcheck","Utility can reserve the required connection test attendance","Preliminary project interface meeting","2027-04-12","2027-12-17","Open","Engage utility scheduler for a revised window"]
    ],
    decisions:[
      ["pile","Release solar foundations by inspected row group","2027-04-06","Avoid counting incomplete or unaccepted zones as available work"],
      ["layout","Confirm the procurement module schedule before freezing capacity allocation","2027-04-12","Installed capacity must be grounded in the actual module selection"],
      ["gridpermit","Keep export cable installation conditional on permit release","2027-04-14","A submission in review is not permission to proceed"],
      ["gridcheck","Add utility attendance and repeat-test window to the interface schedule","2027-04-18","Test readiness requires both completed equipment and an available external reviewer"]
    ]
  },
  { name:"Marine terminal", owner:"Maya Chen", base:700,
    requirements:[
      ["piers","piers","ferry-piers","Ferry pier as-built structural acceptance","Review","Structural completion and survey package accepted for both piers","Pier structural handover package accepted November 2026","Met",""],
      ["break","breakwater","breakwater","Breakwater profile completion","Inspection","Surveyed breakwater footprint reconciled with the signed design","Hydrographic completion profile accepted January 2027","Met",""],
      ["slab","terminal-foundations","marine-terminal","Terminal foundation turnover","Review","Completed foundation and slab inspection index transferred to building contract","Foundation completion index accepted October 2026","Met",""],
      ["gangway","pier-fenders","ferry-piers","Gangway geometry over agreed water range","Analysis","Accessible slope at or flatter than 1 in 12 across specified operating water range","24 m floating gangway rev C concept accepted; installed verification due","Open","2027-05-10","rfi-hi-06, change-order-hi-01"],
      ["fenders","pier-fenders","ferry-piers","Fender installation acceptance","Inspection","All positions and installation acceptance records agree with released pier detail","Sixty percent of marine fittings installed; remaining checks pending","Open","2027-05-12"],
      ["building","terminal-building","marine-terminal","Passenger route and fit-out acceptance","Inspection","Operator accepts passenger circulation and agreed sample finishes","Operator walk completed April 16; follow-up list remains to be reviewed","Open","2027-05-12","action-hi-06"],
      ["wayfind","terminal-building","marine-terminal","Terminal wayfinding and information review","Demonstration","All passenger routes and transfer points have agreed wayfinding","Sign schedule drafted; location review outstanding","Open","2027-05-21"],
      ["trial","terminal-commission","marine-terminal","Operator readiness demonstration","Demonstration","Operator completes planned berth, terminal and transfer readiness exercise","Operator walk completed; commissioning exercise planned for June","Open","2027-06-29"],
      ["ferry","first-ferry","marine-terminal","Passenger service readiness acceptance","Review","Operator and owner accept the commissioning dossier before first scheduled service","Readiness index prepared; final acceptance not yet available","Open","2027-07-02"]
    ],
    risks:[
      ["gangway","Gangway acceptance differs from the modelled operating range","Floating pontoon geometry and actual water level may differ from design assumptions","Further survey or adjustment before passenger use","Watch",2,4,430000,4,"Verify the installed geometry across the agreed range before acceptance","flat"],
      ["fenders","Fender hardware arrives with missing installation records","Multiple supplier shipments and inspection packages","Local installation pause and inspection recovery","Open",2,2,135000,2,"Confirm hardware and certificates at receipt","flat"],
      ["building","Operator walk identifies fit-out changes late in construction","Terminal building is eighty-five percent complete and operational review recently held","Localized alteration and inspection rework","Watch",3,3,650000,5,"Agree a ranked action list and separate essential readiness items","up"],
      ["trial","Commissioning exercise needs a repeat vessel slot","Berth, crew and terminal availability must coincide","Delayed acceptance and a repeat exercise","Open",2,4,370000,4,"Reserve an alternate slot and confirm participant availability in advance","flat"],
      ["break","Completed breakwater profile rejected by the survey reviewer","Initial acceptance depended on reconciled marine surveys","Would have delayed marine closeout","Closed",1,3,780000,5,"Completion survey accepted January 2027","down"]
    ],
    assumptions:[
      ["piers","Pier as-built record gives usable locations for later fitting inspections","Accepted November pier completion survey","2026-10-30","2026-11-27","Validated","Survey any location with inconsistent fitting records"],
      ["gangway","Original fixed gangway meets the project slope target at low water","Early fixed-gangway concept; RFI identified a 1 in 9 slope at low water","2027-01-19","2027-02-22","Invalidated","Change to the rev C floating configuration and verify the installed geometry"],
      ["fenders","Remaining supplier hardware reaches site before fitting completion","Latest supplier delivery sequence","2027-04-07","2027-04-26","Open","Review available approved replacement logistics"],
      ["building","April operator walk does not introduce extensive additional fit-out scope","Operator visit and April project review","2027-04-08","2027-04-21","Open","Record requested changes and revise delivery forecast"],
      ["wayfind","Owner branding and route signage details remain stable through sign order","Draft terminal signage schedule","2027-04-12","2027-05-07","Open","Confirm approval before placing final signage order"],
      ["trial","Operator can provide vessel and crew in the June commissioning period","Operator readiness discussion in April","2027-04-08","2027-05-26","Open","Book alternate slot and update sequence"],
      ["ferry","Terminal acceptance can be obtained before scheduled first ferry","June commissioning plan and operator programme","2027-04-14","2027-06-30","Open","Review passenger-service date; do not open before accepted readiness"]
    ],
    decisions:[
      ["gangway","Retain the rev C floating gangway acceptance basis","2027-03-12","The documented RFI response resolves the fixed gangway design mismatch"],
      ["building","Convert the operator walk observations into a readiness action list","2027-04-17","Separate essential passenger readiness from discretionary finish requests"],
      ["trial","Reserve a second operator exercise slot","2027-04-13","A repeat test should not depend on a new emergency vessel booking"],
      ["ferry","Require an accepted operator dossier before passenger-service release","2027-04-18","Construction completion alone does not establish service readiness"]
    ]
  },
  { name:"Airfield", owner:"Owen Kavanagh", base:800,
    requirements:[
      ["approval","airfield-approval","airfield-fill","Aerodrome approval pathway documented","Review","Approval responsibilities and submission milestones accepted before construction release","Certification permit currently To apply; early approval planning in progress","Open","2027-06-18","permit-hi-03"],
      ["survey","airfield-fill","airfield-fill","Airfield fill survey reference","Review","Survey control and existing condition baseline accepted before fill mobilisation","Concept alignment exists; final survey package not yet accepted","Open","2028-02-11"],
      ["fill","airfield-fill","airfield-fill","Airfield fill construction acceptance basis","Analysis","Project geotechnical criteria and verification plan accepted before placement","Design basis in development; construction scheduled for March 2028","Open","2028-02-25"],
      ["length","runway","runway","Runway geometric length allocation","Analysis","Project concept includes 1,200 m paved runway allocation","Model runway extent shows concept length of 1,200 m","Met",""],
      ["grade","runway","runway","Runway delivered surface acceptance","Inspection","Installed geometry and surface survey accepted against final issued design","Concept geometry only; actual construction not started","Open","2029-02-16"],
      ["lighting","airfield-lighting","runway","Airfield electrical asset acceptance","Test","All approved lighting and other electrical test records indexed for operator review","Concept lighting scope in programme; detailed tests await design","Open","2029-03-23"],
      ["terminal","air-terminal","air-terminal","Air terminal operational layout review","Review","Operator circulation, service access and handover requirements coordinated in design","Terminal envelope represented; detailed layout not released","Open","2028-08-31"],
      ["heli","helipad","helipad","Helipad design envelope allocation","Analysis","40 m square site allocation retained in concept model","Model shows a 40 m by 40 m concept allocation; no regulatory acceptance implied","Met",""],
      ["certify","airfield-certify","air-terminal","Aerodrome certification dossier readiness","Review","Complete applicable authority submissions and operator acceptance before first flight","Application and detailed design remain ahead; no certificate issued","Open","2029-04-30"]
    ],
    risks:[
      ["approval","Approval programme requires an additional evidence round","Environmental and aerodrome approval path not yet finalized","Longer design release and possible planning re-sequence","Open",3,5,2600000,20,"Agree submission ownership and review sequence with qualified advisers","up"],
      ["fill","Airfield extension encounters ground conditions outside concept assumptions","Future extension is outside the completed island footprint","Additional investigation and potentially revised foundation design","Watch",2,4,7500000,20,"Complete planned geotechnical and survey investigations before release","flat"],
      ["grade","Runway surface acceptance requires localized correction","Long future pavement work depends on fill settlement and final survey","Local remedial works before acceptance","Watch",2,3,1900000,8,"Plan intermediate survey reviews and allow for acceptance checks","flat"],
      ["lighting","Electrical package lead time crosses its installation window","Detailed vendor selection and procurement not yet scheduled","Late completion of electrical testing","Watch",2,3,560000,8,"Identify long-lead items during design and align procurement milestones","flat"],
      ["certify","Certification review takes longer than programme allowance","External approval depends on multiple future technical submissions","First planned flight delayed","Watch",2,4,920000,10,"Maintain submission register and book reviews against milestones","flat"]
    ],
    assumptions:[
      ["approval","Environmental and aerodrome workstreams can run partly in parallel","Concept regulatory interface schedule only","2027-04-03","2027-06-30","Open","Re-sequence submissions and construction release milestones"],
      ["survey","Survey control can be extended to the airfield footprint","Existing project survey network and extension concept","2027-04-06","2027-11-30","Open","Establish additional control points and reconcile datasets"],
      ["fill","Borrow material remains available for the planned extension","Reclamation area concept history; new source not secured","2027-04-10","2027-12-15","Open","Confirm alternate source and revisit fill transport cost"],
      ["length","Runway 1,200 m concept allocation remains owner’s planning basis","Released concept model and listed programme activity","2027-03-15","2027-04-13","Validated","Reassess site layout if approved design requires a different allocation"],
      ["lighting","Supplier electrical lead times remain compatible with 2029 installation","No purchase order yet; early market allowance","2027-04-12","2028-07-28","Open","Re-plan procurement packages and realistic installation sequence"],
      ["terminal","Air terminal envelope remains clear of competing land allocations","Concept site coordination drawing","2027-04-05","2028-02-11","Open","Review competing uses and revise the coordinated site model"],
      ["certify","Authority and operator review dates can be booked around the planned tests","Preliminary programme only; dates not reserved","2027-04-18","2028-12-15","Open","Update certification and first-flight forecast"]
    ],
    decisions:[
      ["approval","Maintain separate authority submission and construction activity tracking","2027-04-05","A planned construction date is not a regulatory clearance"],
      ["survey","Use the island survey reference for the airfield extension baseline","2027-04-11","This keeps the extension and existing model spatially consistent"],
      ["length","Retain the 1,200 m conceptual runway allocation pending competent review","2027-04-14","Protect the planning footprint without claiming aerodrome acceptance"],
      ["certify","Keep first flight conditional on documented certification and operator acceptance","2027-04-18","Programme milestones cannot replace the actual external acceptance process"]
    ]
  },
  { name:"General conditions and site logistics", owner:"Marc Tremblay", base:900,
    requirements:[
      ["pad","quay-pad","","New quay pad handover","Review","Accepted grading and services trench interface report before site-office placement","Pad completion recorded April 13; handover documentation accepted","Met",""],
      ["office","site-offices","","Site office relocation checklists","Inspection","Every trailer location has checked access, services and accepted set-up record","Relocation forty percent complete; remaining checklists to be signed","Open","2027-04-29"],
      ["access","site-offices","","Office stair and ramp interface acceptance","Inspection","Accept the installed route against the issued accessibility design","Access arrangement planned; final inspection pending","Open","2027-04-28"],
      ["power","site-power","","Site office temporary power handover","Test","Temporary installations accepted by competent persons before use","Services installation scheduled from April 19; acceptance not yet recorded","Open","2027-04-28"],
      ["water","site-power","","Office water and holding tank service acceptance","Review","Named service provider, documented pump-out arrangements and connections accepted","Service offer exists; final connection and service review pending","Open","2027-04-28"],
      ["campdesign","campus-ground","","Office campus modular allocation","Review","32 leased modules scheduled and coordinated against the campus layout","Module lease commitment pending; layout concept issued","Open","2027-05-07","commitment-hi-05"],
      ["campbase","campus-ground","","Ground-floor modular installation release","Inspection","Each released module location has surveyed foundation and accepted service interface","October installation planned; foundation release package not yet available","Open","2027-09-24"],
      ["campupper","campus-upper","","Upper-floor module interface release","Review","Accept ground-floor structure and coordinated upper-module interfaces before installation","Upper module sequence planned; acceptance records future","Open","2027-10-22"],
      ["transfer","campus-upper","","Office campus operational handover","Review","Occupant route, service readiness and maintenance documentation accepted before use","Operator handover checklist being drafted","Open","2027-11-10"]
    ],
    risks:[
      ["office","Relocation schedule competes with site traffic","New pad and site roads serve several construction teams","Interrupted module movements and equipment standby","Watch",3,3,95000,3,"Book relocation windows and confirm access with the superintendent","flat"],
      ["power","Utility route information delays temporary office services","Existing lake cable and other services require verified interfaces","Deferred connection or alternative temporary supply","Open",2,4,180000,4,"Obtain verified service information and competent acceptance before release","flat"],
      ["water","Holding-tank servicing cannot meet peak demand","Occupancy and servicing frequency may exceed the base estimate","Extra pump-outs and unplanned service costs","Watch",3,2,68000,0,"Confirm servicing frequency with actual occupancy and the standing offer","up"],
      ["campdesign","Module supplier misses the reserved October delivery slot","Lease is not committed and lead-time estimate remains provisional","Office relocation and temporary hire extension","Open",3,4,780000,10,"Finalize commercial review and confirm supplier reservation","up"],
      ["campupper","Upper modules cannot be released on the planned calendar","Ground floor acceptance and upper interface records must align","Additional supervision and temporary hire","Watch",2,3,230000,5,"Track ground-floor handover as a specific predecessor and review release documents","flat"]
    ],
    assumptions:[
      ["pad","New quay pad completes by April 9","Original programme finish; actual pad completion was April 13","2027-03-20","2027-04-09","Invalidated","Revise office relocation look-ahead to actual handover"],
      ["office","Office relocation windows can be booked without affecting major deliveries","Logistics plan and current site look-ahead","2027-04-10","2027-04-21","Open","Rebook conflicting transport movements"],
      ["access","The released stair and ramp arrangement fits the actual installed landing","Issued access layout and relocation arrangement","2027-04-12","2027-04-26","Open","Obtain revised accepted access arrangement before use"],
      ["power","Utility interface information is available before temporary service work","Site-services coordination plan and prior enquiry","2027-04-13","2027-04-18","Open","Hold affected connection and arrange accepted alternate supply"],
      ["water","Peak sewage service demand can be met under the standing offer","Supplier April meeting and recent servicing estimate","2027-04-15","2027-04-30","Open","Adjust service frequency and confirm capacity"],
      ["campdesign","Supplier can deliver the 32-module configuration on the quoted lead time","Supplier preliminary 14-week quotation; contract pending","2027-04-13","2027-05-07","Open","Evaluate alternate module allocation and hire extension"],
      ["campupper","Ground-floor interface acceptance can complete before upper-module mobilisation","Installation sequence and preliminary module release dates","2027-04-14","2027-10-15","Open","Reschedule upper-module delivery and crews"]
    ],
    decisions:[
      ["office","Book office relocation movements in the shared logistics look-ahead","2027-04-14","Avoid treating the relocation as an isolated activity on busy site roads"],
      ["power","Retain a temporary-services acceptance hold before occupancy","2027-04-14","Being physically placed does not mean an office has accepted utilities"],
      ["campdesign","Require an approved supplier capacity and delivery basis before lease award","2027-04-17","Preliminary quotations alone do not establish confirmed October availability"],
      ["campupper","Release upper-module installation against ground-floor acceptance","2027-04-18","A clear handover between levels makes the installation sequence explicit"]
    ]
  }
];

const project="harbour-island";
const id=(kind,area,slot)=>kind+"-hi-"+String(area.base+slot+1);
const parts=value=>String(value||"").split(/\s*,\s*/).filter(Boolean);
const unique=values=>[...new Set(values.filter(Boolean))];
export function expandAssurance(db){
  const out={requirements:[],risks:[],assumptions:[],decisions:[]};
  const activityIds=new Set(db.activities.map(r=>r.id));
  const componentIds=new Set(db.components.map(r=>r.id));
  const baseIds=new Set(Object.values(db).filter(Array.isArray).flatMap(rs=>rs.map(r=>r.id)));
  for(const area of areas){
    const requirements=new Map(area.requirements.map((r,index)=>[r[0],id("requirement",area,index)]));
    const risks=new Map(area.risks.map((r,index)=>[r[0],id("risk",area,index)]));
    const assumptions=new Map(area.assumptions.map((r,index)=>[r[0],id("assumption",area,index)]));
    const decisions=new Map(area.decisions.map((r,index)=>[r[0],id("decision",area,index)]));
    const topic=new Map(area.requirements.map(r=>[r[0],r]));
    const anchor=(key)=>{
      const row=topic.get(key);
      if(!row)throw Error("Missing assurance topic: "+area.name+" / "+key);
      const [,act,component,,,,,,,related]=row;
      const a="activity-hi-"+act,c=component?"component-hi-"+component:"";
      if(!activityIds.has(a)||c&&!componentIds.has(c))throw Error("Unknown assurance activity/component: "+a+" / "+c);
      for(const link of parts(related))if(!baseIds.has(link))throw Error("Unknown assurance relation: "+link);
      return [a,c,...parts(related)];
    };
    const links=(key,skip)=>unique([...anchor(key),...[[requirements,"requirements"],[risks,"risks"],[assumptions,"assumptions"],[decisions,"decisions"]].filter(([,k])=>k!==skip).map(([map])=>map.get(key))]).join(", ");
    for(const [key,,,title,verify,need,have,status,expected] of area.requirements){
      const req={id:requirements.get(key),project,title,source:"Harbour Island illustrative project criteria — "+area.name,verify,need,have,owner:area.owner,status,links:links(key,"requirements")};
      if(expected)req.expected=expected;
      out.requirements.push(req);
    }
    for(const [key,title,cause,effect,status,p,i,cost,days,response,trend] of area.risks)out.risks.push({id:risks.get(key),project,title,cause,effect,status,p,i,cost,days,response,trend,owner:area.owner,links:links(key,"risks")});
    for(const [key,title,basis,made,verify,status,ifwrong] of area.assumptions)out.assumptions.push({id:assumptions.get(key),project,title,basis,made,verify,status,ifwrong,owner:area.owner,links:links(key,"assumptions")});
    for(const [key,title,on,why] of area.decisions)out.decisions.push({id:decisions.get(key),project,title,on,why,by:area.owner,links:links(key,"decisions")});
  }
  return out;
}
