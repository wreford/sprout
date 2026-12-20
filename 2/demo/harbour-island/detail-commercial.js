// Deterministic, additive fictional Harbour Island commercial/design register detail.
// Every topic below belongs to an existing activity and has its own distinct design clarification
// and supply review. No new activity, budget, requirement or field record is invented here.
// Existing principal tunnel and tower contracts retain their value; additional commitments are
// separate owner-side scopes, never subcontract lines that roll up twice under those contracts.
const PROJECT='harbour-island', TODAY='2027-04-19';
const shift=(date,days)=>new Date(Date.parse(date+'T00:00:00Z')+days*864e5).toISOString().slice(0,10);
const earlier=(a,b)=>a<b?a:b;
const link=(...xs)=>[...new Set(xs.filter(Boolean))].join(', ');
const mark=(kind,key)=>kind+'-hi-detail-'+key;
const org=n=>n?'organization-'+String(n).padStart(2,'0'):'';
const acts=n=>'activity-hi-'+n;
// activity, package title, discipline, responsible design firm, named reviewer, spec,
// two independently reviewed questions and their dispositions, two separate submittal packages.
const TOPICS=[
 ['reclaim-dredge','Borrow area dredging levels and acceptance survey','Marine',24,'Ines Okafor','35 20 00','Survey datum for the quarry-side borrow cut','Use the project control datum and the accepted pre-dredge control points.','Tolerance for the final dredge acceptance grid','Use the approved survey grid and flag isolated high spots separately.','Pre-dredge multibeam survey','Dredge acceptance survey'],
 ['reclaim-fill','Hydraulic fill placement and density testing','Civil',24,'Ines Okafor','31 23 00','Fill lot coverage at the north shoulder','Extend the test lot map to the north shoulder before acceptance.','Treatment of rejected gradation samples','Segregate the affected stockpile until the replacement lot passes.','Fill source characterization','Density lot map and test results'],
 ['seawall','Seawall toe, armour and crest details','Marine',24,'Ines Okafor','35 31 00','Toe rock transition at the southwest return','Use the accepted transition detail and identify the transition stones on the survey.','Crest survey at the terminal tie-in','Record the crest profile continuously through the terminal tie-in.','Armour stone source samples','Final seawall crest profile'],
 ['reclaim-surcharge','Wick drain grid and surcharge instrumentation','Geotechnical',24,'Ines Okafor','31 32 00','Settlement plate ID at the west tower zone','Map the duplicate tag to the existing installation register.','Wick drain records under the tower pad','Keep installation logs against the actual grid positions.','Wick drain installation records','Surcharge instrument baseline'],
 ['reclaim-closeout','Reclamation as-built and closeout drawing set','Civil',24,'Ines Okafor','01 78 39','Format of the final settlement survey deliverable','Include georeferenced points and a dated signed survey sheet.','As-built layer naming for the reclaimed edge','Keep original coordinate control and separate survey epochs.','Georeferenced closeout survey','Reclamation handover index'],
 ['tunnel-trench','Tube trench gravel bed and acceptance survey','Marine',22,'Henrik Sorensen','35 20 00','Bed survey at shore approach transition','Index the accepted approach cross-sections to chainage.','Gravel bed inspection submission frequency','Submit a signed inspection record for each accepted survey lot.','Gravel bed gradation results','Trench cross-section survey'],
 ['tunnel-casting','Tube casting yard reinforcement and cast-in interfaces','Structural',22,'Henrik Sorensen','03 30 00','Cast-in identification for remaining elements','Maintain element number on each cast-in schedule and inspection sheet.','Concrete cube report format for element lots','Index each result to its element and pour lot.','Cast-in embed and reinforcement schedule','Concrete pour traceability dossier'],
 ['tunnel-shore-portal','Shore portal architectural and civil interfaces','Civil',22,'Henrik Sorensen','03 30 00','Roadside parapet edge at the existing approach','Follow the approved approach alignment and record the tie-in survey.','Shore portal utility penetration register','Cross-reference the accepted sleeve schedule and service owner.','Approach alignment survey','Portal sleeve inspection records'],
 ['tunnel-ramp','Island ramp drainage and road deck finishes','Civil',22,'Henrik Sorensen','32 12 00','Ramp drainage outlet identification','Tag each outlet to the drainage inspection schedule.','Road finish transition at the portal expansion joint','Use the coordinated drawing for the joint and paving termination.','Ramp drainage product data','Road finish and joint samples'],
 ['tunnel-deck','Tube road deck ventilation and drainage interfaces','Mechanical',22,'Henrik Sorensen','23 31 00','Ventilation access opening tag conflict','Coordinate access opening tags with the mechanical equipment schedule.','Drainage inspection chamber cover coordination','Align chamber cover tags with the approved maintenance access plan.','Ventilation access shop drawings','Drainage chamber product data'],
 ['tunnel-systems','Tube power and gallery controls interface','Electrical',22,'Henrik Sorensen','26 05 00','Utility gallery cable label convention','Use the agreed cable and equipment tag schedule.','Controls panel interface list for ventilation','Issue a reconciled interface schedule for the controls review.','Gallery cable support drawings','Controls panel interface schedule'],
 ['tunnel-commission','Tunnel systems handover and functional test dossier','Commissioning',22,'Henrik Sorensen','01 91 13','Index sequence of system test certificates','Organize certificates by system and commissioning boundary.','Asset maintenance record handover fields','Include the approved asset tag, manual reference and warranty period.','Integrated functional test plan','Asset handover dossier'],
 ['rafts','Tower foundation pile caps and raft interface','Structural',3,'Rui Costa','31 62 00','Pile survey coordinate naming at T3 raft','Maintain the project survey control ID on pile schedule and results.','Foundation concrete test register structure','Separate results by raft pour lot and pile cap.','Pile survey reconciliation','Raft pour test plan'],
 ['t1-structure','T1 superstructure survey and final structural dossier','Structural',3,'Rui Costa','03 30 00','T1 concrete pour records for crown closes','File each pour against the approved level and structural lot.','Roof structural survey reference grid','Include the grid references endorsed on the final survey.','T1 crown concrete traceability','T1 roof survey completion dossier'],
 ['t1-cladding','T1 curtain wall panel and operable vent details','Envelope',2,'Aiko Tanaka','08 44 00','Curtain wall panel packing label format','Match panel label to the accepted floor elevation and panel schedule.','Operable vent glazing identification','Reconcile glazing and vent identifiers with coordinated elevations.','Curtain wall panel traceability sheets','Operable vent test certificates'],
 ['t2-finish','T2 fit-out coordination and services ceilings','Architectural',2,'Aiko Tanaka','09 51 00','Ceiling access panel IDs on typical floors','Align panel IDs with the serviceability schedule.','Room finish code mismatch in podium schedule','Use the coordinated room finish code register and supersede the old sheet.','Ceiling access panel shop drawings','Typical floor finish sample board'],
 ['t3-structure','T3 core formwork and structural frame coordination','Structural',3,'Rui Costa','03 11 00','Core survey instrument setup record','Use the agreed survey control references and recently verified points.','Formwork release inspection checklist revision','Use the current accepted checklist, including an identified sign-off point.','Core formwork coordination drawings','Structural survey checklist'],
 ['t5-structure','T5 reinforced concrete frame design criteria','Structural',3,'Rui Costa','03 30 00','Level reference convention for T5 structural sheets','Use common architectural and structural level identifiers.','T5 preliminary concrete lot numbering','Use unique level and placement-sequence identifiers.','Preliminary concrete supply data','T5 frame coordination submissions'],
 ['t1-fitout','T1 apartment doors and interior finishes','Architectural',2,'Aiko Tanaka','08 11 00','Door schedule room number correction','Map room numbers to the issued architectural schedule.','Finish mock-up acceptance reporting','Keep the signed sample identifiers with each accepted finish.','Door hardware schedule','Interior finish mock-up report'],
 ['t3-finish','T3 fit-out drawing coordination and room data','Architectural',2,'Aiko Tanaka','09 00 00','Mechanical room ceiling access clarification','Coordinate access zones against the agreed room data sheet.','Room numbering for podium tenant fit-out','Retain the issued numbering and attach the tenant mapping.','Room finish schedule','Service access coordination review'],
 ['wwtp-earthworks','Plant excavation survey and formation records','Civil',24,'Rohan Mehta','31 23 00','Formation lot survey at eastern tank row','Maintain separate survey lots for each tank formation.','Excavated material stockpile identification','Tag stockpiles to accepted material handling records.','Formation level survey','Material disposition log'],
 ['wwtp-build','Wastewater plant concrete tank structural interfaces','Structural',3,'Rui Costa','03 30 00','Tank wall joint drawing reference inconsistency','Retain the coordinated joint register and current drawing revision.','Tank access hatch insert identification','Check the approved equipment tag schedule before release.','Concrete tank structural lot records','Access hatch and embed register'],
 ['outfall','Outfall diffuser route and survey deliverables','Marine',24,'Maya Chen','33 31 00','Outfall survey coordinate control reference','Use project datum and attach a chainage schedule to the final survey.','Diffuser identification on asset register','Maintain each diffuser tag and its actual surveyed position.','Outfall route as-built survey','Diffuser traceability report'],
 ['wwtp-membranes','Wastewater cassette supports and process interfaces','Process',4,'Mei Lin','46 61 00','Membrane cassette tag sequence north tank','Use the approved cassette tag sequence; maintain the serial-number mapping.','Cassette vendor manual revision index','Submit the current revision set against the equipment list.','Cassette serial and warranty dossier','Membrane equipment interface register'],
 ['wwtp-electrical','Wastewater electrical panels and instrumentation','Electrical',4,'Mei Lin','26 24 00','Control panel cable tag convention','Follow the plant instrument index and current loop drawings.','Instrumentation calibration record IDs','Index calibration records to equipment tags and the applicable date.','Electrical panel shop drawings','Instrument calibration sheet set'],
 ['wwtp-commission','Plant commissioning readiness documentation','Commissioning',4,'Mei Lin','01 91 13','Process handover certificate indexing','Group certificates by accepted commissioning system boundaries.','Operator manual review sign-off','Record the operator comments and accepted manual revision.','Process commissioning system index','Operations manual review dossier'],
 ['gas-main','Gas main crossing interfaces and identification','Mechanical',0,'Claire Dubois','33 51 00','Utility route drawing reference at terminal crossing','Confirm the co-ordinated corridor drawing and maintain its revision reference.','Gas main equipment tag numbering','Retain the owner tag convention for all route interfaces.','Utility crossing co-ordination submission','Gas main traceability schedule'],
 ['energy-centre','District energy centre building and plant interfaces','Mechanical',4,'Hannah Lee','23 00 00','Energy centre plant room identifier mismatch','Reconcile architect and mechanical equipment names on the room schedule.','Plant delivery access route documentation','Use the accepted logistics route and attach equipment dimensions.','Energy centre equipment data sheets','Plant delivery interface register'],
 ['solar-piles','Solar support pile survey and racking interfaces','Civil',7,'Jonas Weber','31 62 00','Solar row foundation grid numbering','Use the agreed row and support grid with field-surveyed positions.','Racking pile inspection index','Identify each inspection lot by row and support location.','Solar support pile inspection plan','Solar row survey package'],
 ['solar-rows','Solar modules and mounting rail coordination','Electrical',7,'Jonas Weber','26 31 00','Module serial number registration format','Use row, string and module position in the installation record.','Mounting rail delivery lot numbering','Retain the packing lot against installed row identification.','Solar module serial register','Mounting rail product sheets'],
 ['solar-inverters','Solar inverter and transformer interfaces','Electrical',10,'Jen Walsh','26 32 00','Inverter ID correction on single-line index','Use the coordinated equipment index and current schematic revision.','Transformer delivery inspection forms','Record serial, transport condition and acceptance reference.','Inverter equipment data package','Transformer delivery inspection plan'],
 ['piers','Marine berth pile and deck as-builts','Marine',24,'Maya Chen','35 59 00','Pier pile identification at berth A','Reconcile final pile tags to surveyed deck positions.','Deck bearing inspection record lot','Use the deck segment and berth identification on inspections.','Pier pile survey dossier','Deck bearing inspection reports'],
 ['terminal-building','Ferry terminal customer fit-out and signage','Architectural',2,'Kwame Asante','10 14 00','Ferry hall wayfinding schedule location IDs','Use the current passenger circulation plan and sign-location register.','Terminal glazed door hardware schedule','Issue the coordinated hardware schedule against room labels.','Wayfinding sign sample set','Terminal door equipment register'],
 ['pier-fenders','Ferry berth fenders and bollard identification','Marine',24,'Maya Chen','35 59 00','Fender asset numbering at berth B','Use the approved berth and fender numbering convention.','Bollard inspection certificate format','Index each certificate against its installed asset tag.','Fender vendor inspection reports','Bollard asset data'],
 ['airfield-approval','Airfield design approval dossier and drawing index','Civil',0,'Owen Kavanagh','01 33 00','Airfield layout datum on review drawings','Use the survey control baseline identified in the current master plan.','Airfield stakeholder review record numbering','Use dated review responses with drawing references.','Airfield layout review submission','Stakeholder comment register'],
 ['runway','Runway pavement material and survey design','Civil',0,'Owen Kavanagh','32 12 00','Runway station reference on concept sheets','Maintain the common station numbering through subsequent reviews.','Pavement test lot reporting framework','Index the planned test lots by station and identified area.','Runway material characterization plan','Pavement survey control package'],
 ['air-terminal','Air terminal architectural interfaces','Architectural',2,'Aiko Tanaka','08 41 00','Air terminal glazing identification','Align glazing IDs with the reviewed architectural elevations.','Airport terminal room numbering format','Use the room data schedule for all drawings and handover assets.','Air terminal glazing review set','Room data schedule review'],
 ['quay-pad','Site office gravel pad and services survey','Civil',3,'Sam Okoro','31 23 00','Temporary pad survey grid naming','Use the existing site-office control grid.','Pad handover inspection record','Attach survey of the finished pad to the accepted checklist.','Gravel pad inspection records','Pad finished-grade survey'],
 ['site-power','Temporary office power and service interface','Electrical',10,'Jen Walsh','26 05 00','Lake cable label at the office service boundary','Keep the utility-owned circuit ID and the owner equipment ID separate.','Temporary service asset record format','Index the inspection reference and service drawing revision to each asset.','Temporary service equipment schedule','Site service handover sheets'],
 ['campus-ground','Modular campus ground-floor services and layout','Modular',18,'Ravi Shah','13 34 00','Module shipping label format for ground floor','Match factory shipping tags to the accepted campus grid.','Module service connection drawing index','Submit interfaces against each module type and corresponding site drawing.','Ground-floor module delivery schedule','Modular services interface set']
];
// Carefully selected actual unresolved matters (one per selected activity). All other review
// documents are resolved/approved; upcoming open items carry explicit clearance dates.
const OPEN=new Map([
 ['tunnel-deck',{rfi:1,clear:'2027-06-25'}],
 ['wwtp-electrical',{rfi:1,clear:'2027-04-28'}],
 ['solar-inverters',{sub:1,clear:'2027-05-12'}],
 ['campus-ground',{sub:1,clear:'2027-05-14'}],
 ['airfield-approval',{design:true,clear:'2027-04-28'}],
]);
const COMMERCIAL=[
 // Separate owner direct awards not included in principal tube or tower GC scope.
 // Budget amounts in CAD thousands. pct invoiced refers to value, not budget.
 ['reclaim-dredge','Owner dredge survey and quantities',24,'harbour-island-reclamation.1',3200,'Committed',1],
 ['reclaim-fill','Reclamation fill supply and placement contract',24,'harbour-island-reclamation.1',218000,'Committed',.88],
 ['seawall','Armour stone purchase and revetment placement',24,'harbour-island-reclamation.2',106000,'Committed',.91],
 ['reclaim-surcharge','Settlement instrumentation and monitoring',24,'harbour-island-reclamation.1',8500,'Committed',.82],
 ['reclaim-settlement','Independent geotechnical monitoring service',21,'harbour-island-reclamation.3',3300,'Committed',.53],
 ['reclaim-closeout','Reclamation as-built survey service',24,'harbour-island-reclamation.3',2800,'Committed',.20],
 ['tunnel-portal','Owner portal access works separate from tube elements',8,'harbour-island-tunnel.2',32000,'Committed',.38],
 ['tunnel-ramp','Owner ramp road finish supply',24,'harbour-island-tunnel.2',18000,'Committed',0],
 ['tunnel-systems','Owner utility gallery electrical interface',10,'harbour-island-tunnel.3',23000,'Committed',0],
 ['tunnel-commission','Independent tunnel asset acceptance support',21,'harbour-island-tunnel.3',4800,'Committed',0],
 ['wwtp-earthworks','Plant earthworks site preparation',24,'harbour-island-wastewater.1',22000,'Committed',1],
 ['wwtp-build','Plant tank civil construction',24,'harbour-island-wastewater.1',62000,'Committed',.60],
 ['wwtp-build','Plant process building architectural design',2,'harbour-island-wastewater.1',3200,'Committed',.80],
 ['wwtp-membranes','Membrane cassettes and process skids',4,'harbour-island-wastewater.1',48000,'Committed',.40],
 ['wwtp-membranes','Plant cassette support steel supply',5,'harbour-island-wastewater.1',7100,'Committed',.45],
 ['wwtp-electrical','Plant switchboards and instrumentation',4,'harbour-island-wastewater.1',18500,'Committed',.12],
 ['outfall','Outfall marine installation contract',24,'harbour-island-wastewater.2',26700,'Committed',.90],
 ['outfall','Independent outfall survey',24,'harbour-island-wastewater.2',1900,'Committed',1],
 ['wwtp-commission','Operator training and functional testing',4,'harbour-island-wastewater.3',5200,'Committed',0],
 ['wwtp-commission','Laboratory sampling services',21,'harbour-island-wastewater.3',1600,'Committed',0],
 ['solar-piles','Solar field foundation drilling',8,'harbour-island-renewables.1',9300,'Committed',.61],
 ['solar-rows','Owner-furnished solar module supply',21,'harbour-island-renewables.1',41000,'Committed',.55],
 ['solar-rows','Solar field racking steel',5,'harbour-island-renewables.1',14500,'Committed',.32],
 ['solar-rows','Solar field lifts and logistics',7,'harbour-island-renewables.1',2200,'Committed',.26],
 ['solar-inverters','Solar inverter and transformer supply',10,'harbour-island-renewables.2',10500,'Committed',.08],
 ['grid-connection','Grid interface engineering review',10,'harbour-island-renewables.2',2200,'Committed',0],
 ['piers','Berth pile and deck marine contract',24,'harbour-island-terminal.1',42000,'Committed',.99],
 ['breakwater','Terminal breakwater rock placement',24,'harbour-island-terminal.1',34000,'Committed',.98],
 ['pier-fenders','Berth bollards and fender supply',5,'harbour-island-terminal.1',7800,'Committed',.55],
 ['terminal-foundations','Terminal foundation piling contract',8,'harbour-island-terminal.2',9700,'Committed',1],
 ['terminal-building','Terminal frame steel',5,'harbour-island-terminal.2',11900,'Committed',.86],
 ['terminal-building','Terminal exterior envelope',2,'harbour-island-terminal.2',6800,'Committed',.46],
 ['terminal-building','Terminal mechanical and electrical fit-out',4,'harbour-island-terminal.2',16800,'Committed',.69],
 ['terminal-commission','Terminal operator acceptance support',21,'harbour-island-terminal.3',2400,'Committed',0],
 ['airfield-approval','Airfield concept survey and engineering',21,'harbour-island-airfield.1',8600,'Committed',.10],
 ['airfield-approval','Airfield design review services',2,'harbour-island-airfield.1',5400,'Committed',.07],
 ['airfield-fill','Airfield fill future procurement allowance',0,'harbour-island-airfield.2',95000,'In tender',0],
 ['runway','Runway pavement future procurement allowance',0,'harbour-island-airfield.2',48000,'Pending',0],
 ['airfield-lighting','Runway electrical equipment future procurement allowance',0,'harbour-island-airfield.2',9000,'Pending',0],
 ['air-terminal','Air terminal structure future procurement allowance',0,'harbour-island-airfield.3',36000,'In tender',0],
 ['helipad','Helipad finish future procurement allowance',0,'harbour-island-airfield.3',4200,'Pending',0],
 ['quay-pad','Temporary site services foundations',8,'harbour-island-general.1',900,'Committed',.91],
 ['site-offices','Site offices mobile crane call-off',7,'harbour-island-general.1',740,'Committed',.54],
 ['site-power','Temporary office utility connection',10,'harbour-island-general.1',1450,'Committed',.23],
 ['site-offices','Site washroom servicing (separate from trailer rent)',16,'harbour-island-general.1',520,'Committed',.22],
 ['site-offices','Site heating fuel supply',17,'harbour-island-general.1',340,'Committed',.31],
 ['campus-ground','Owner campus network and service connections (not module lease)',10,'harbour-island-general.2',1800,'Committed',0]
];
// Stock lots with physical counts; fully received stock is not a material hold even when not issued.
const STOCK=[
 ['reclaim-dredge','Dredge survey marker set','set',24,24,24,'Marine survey store'],
 ['seawall','Revetment crest marker posts','ea',180,180,180,'Seawall'],
 ['reclaim-closeout','Settlement instrument spare logger units','ea',12,12,5,'Reclamation survey store'],
 ['tunnel-casting','Cast-in identification tags, elements 15–18','ea',240,240,100,'Hamilton dry dock'],
 ['tunnel-shore-portal','Drainage inspection chamber covers','ea',18,18,18,'Shore portal'],
 ['tunnel-ramp','Ramp drainage outlet assemblies','ea',32,32,0,'Portal laydown'],
 ['tunnel-deck','Maintenance access hatch assemblies','ea',48,48,0,'Tunnel materials store'],
 ['tunnel-systems','Gallery cable identification kits','set',30,30,0,'Electrical store'],
 ['rafts','Raft reinforcement tags and survey markers','ea',250,250,154,'Towers south laydown'],
 ['t1-cladding','T1 curtain wall safety glazing kits','ea',168,168,121,'T1 cladding laydown'],
 ['t1-fitout','T1 apartment door hardware kits','set',840,840,390,'T1 fit-out store'],
 ['t2-finish','T2 ceiling access panels','ea',220,220,54,'T2 podium store'],
 ['t3-structure','T3 formwork inspection marker sets','set',22,22,6,'Towers south laydown'],
 ['wwtp-build','Plant tank access hatch sets','ea',24,24,16,'Plant store'],
 ['wwtp-membranes','Membrane cassette identification kits','set',160,160,72,'Plant membrane store'],
 ['wwtp-electrical','Electrical terminal marker strips','ea',300,300,60,'Plant electrical store'],
 ['solar-piles','Pile identification caps','ea',1800,1800,1140,'East laydown'],
 ['solar-rows','Solar rail connector packs','set',1500,1500,730,'East laydown'],
 ['solar-inverters','Inverter connection accessory packs','set',16,16,0,'Protected electrical laydown'],
 ['piers','Berth identification plates','ea',42,42,42,'Marine terminal'],
 ['pier-fenders','Fender asset tags and anchor hardware kits','set',12,12,7,'Marine terminal store'],
 ['terminal-building','Terminal wayfinding sign modules','ea',86,86,62,'Terminal fit-out store'],
 ['site-power','Office service cabinet accessories','set',6,6,2,'Site offices'],
 ['campus-ground','Owner IT-service connection kits','set',16,10,0,'North-east site store']
];
// Distinct fictional permits/acceptances around the real activity interfaces; historic
// approvals remain visible without introducing a hold. Future submissions are explicitly pending.
const PERMITS=[
 ['reclaim-dredge','Borrow area access approval',24],['reclaim-dredge','Pre-dredge survey acceptance',21],
 ['reclaim-fill','Fill placement work release',21],['seawall','Revetment work-area access release',21],
 ['reclaim-surcharge','Surcharge instrumentation work release',21],['reclaim-closeout','Final documentary closeout acceptance',21],
 ['tunnel-trench','Tube trench survey acceptance',21],['tunnel-casting','Casting yard issued work authorization',22],
 ['tunnel-shore-portal','Shore portal building inspection release',9],['tunnel-ramp','Island ramp work-area authorization',22],
 ['tunnel-deck','Tube permanent works access authorization',22],['tunnel-systems','Utility gallery service interface consent',10],
 ['t1-structure','Tower T1 structural permit amendment',9],['t1-cladding','T1 façade inspection authorization',9],
 ['t2-finish','T2 interior fit-out permit',9],['t3-structure','T3 superstructure permit',9],
 ['rafts','Tower foundation inspection authorization',9],['t1-fitout','T1 interior building permit',9],
 ['wwtp-earthworks','Plant earthworks site release',21],['wwtp-build','Wastewater plant building permit',9],
 ['outfall','Outfall construction work-area release',21],['wwtp-membranes','Plant restricted work-area access authorization',21],
 ['wwtp-electrical','Plant electrical service inspection authorization',10],['solar-piles','Solar field foundation work release',21],
 ['solar-rows','Solar field installation work release',21],['piers','Marine berth construction work-area release',21],
 ['terminal-building','Marine terminal building permit',9],['pier-fenders','Berth fender installation work release',24],
 ['quay-pad','Temporary office pad site authorization',21],['site-power','Temporary office service connection authorization',10],
 ['campus-ground','Modular office campus building permit',9,'In review']
];
// Historic resolved or presently open issue descriptions are deliberately separate from risk scenarios.
// They describe a measured/documented event, not a generic repeat of the underlying risk.
const ISSUES=[
 ['reclaim-dredge','Two adjacent survey points carried the same label','Resolved'],
 ['reclaim-fill','One fill receipt omitted its quarry lot number','Resolved'],
 ['seawall','Crest survey lacked a south-return cross section','Resolved'],
 ['reclaim-surcharge','Settlement plate logs initially used different date formats','Resolved'],
 ['tunnel-trench','Shore transition survey omitted the reference chainage','Resolved'],
 ['tunnel-casting','Cast-in tag register missing two element lot identifiers','Resolved'],
 ['tunnel-shore-portal','One utility sleeve inspection sheet was duplicated','Resolved'],
 ['t1-structure','T1 roof survey used an outdated drawing reference','Resolved'],
 ['t1-cladding','Cladding packing list omitted two panel identifiers','Resolved'],
 ['t2-finish','Podium room schedule did not match the issued finish codes','Resolved'],
 ['wwtp-earthworks','Formation survey identified an unlabelled test lot','Resolved'],
 ['wwtp-build','Tank hatch asset tags differed from drawing schedule','Resolved'],
 ['outfall','Final diffuser register omitted one survey position','Resolved'],
 ['wwtp-membranes','Vendor manuals arrived without current revision list','Resolved'],
 ['solar-piles','Two solar pile tags were transposed on a delivery sheet','Resolved'],
 ['piers','Berth B pile survey had a duplicate ID','Resolved'],
 ['terminal-building','Terminal sign-location schedule misses a tenant corridor','Open','2027-05-05'],
 ['pier-fenders','Fender packing list compared against wrong berth revision','Resolved'],
 ['quay-pad','Temporary pad inspection missed a gravel receipt reference','Resolved'],
 ['site-power','Utility cabinet equipment label awaits field reconciliation','Open','2027-04-25']
];
// Additional commercial change events are variations/credits, not new commitments.
// Closed/rejected entries carry no approved cost; pending amounts are small relative to
// the existing owner's estimate. Approved variations below are explicit net-zero scope
// transfers only, so the existing approved-change total remains unchanged.
const CHANGES=[
 ['reclaim-dredge','Supplementary borrow survey format','Acceptance survey reformatted under contract administration',0,'Approved'],
 ['reclaim-fill','Alternative fill receipt barcode format','Supplier switched to agreed digital labels; no scope change',0,'Approved'],
 ['seawall','Revise crest survey delivery format','Accepted as-built format substitution',0,'Approved'],
 ['reclaim-surcharge','Separate settlement logger report','No extra scope; reissued instrumentation report',0,'Approved'],
 ['tunnel-trench','Gravel bed inspection record update','Record format agreed within principal contract',0,'Approved'],
 ['tunnel-casting','Additional element tag reconciliation','Potential additional vendor traceability review',18000,'Pending'],
 ['tunnel-shore-portal','Shore portal drawing index cleanup','Existing documentation obligation; no additional price',0,'Rejected'],
 ['tunnel-ramp','Additional ramp drainage access inspection','Owner to review requested extra inspections',24000,'Pending'],
 ['tunnel-systems','Gallery cable label schedule revision','Equivalent label scheme accepted with no change in quantities',0,'Approved'],
 ['t1-structure','T1 structural closeout survey index','Correction to documentation already included in contract',0,'Rejected'],
 ['t1-cladding','Additional cladding panel protection during staging','Proposed temporary protection for the owner review',32000,'Pending'],
 ['t2-finish','Podium finish schedule coordination','No price revision; resolve specification discrepancy in current scope',0,'Approved'],
 ['wwtp-build','Plant hatch tag documentation update','Correction of existing as-built deliverables',0,'Rejected'],
 ['wwtp-membranes','Cassette manual review format','No-cost equipment dossier clarification',0,'Approved'],
 ['wwtp-electrical','Additional calibration record export','Optional structured data deliverable under review',14000,'Pending'],
 ['solar-piles','Solar foundation tag reconciliation','Claim declined as existing contract obligation',0,'Rejected'],
 ['solar-rows','Solar rail inspection register revision','Equivalent records accepted within scope',0,'Approved'],
 ['piers','Berth pile ID correction','Existing survey deliverable correction; no extra payment',0,'Rejected'],
 ['terminal-building','Wayfinding sample reissue','Potential additional wayfinding sample production',12000,'Pending'],
 ['site-power','Temporary service label format','Label change within already authorized scope',0,'Approved']
];
export function expandCommercial(db){
 const out={packages:[],rfis:[],submittals:[],issues:[],inventory:[],permits:[],changes:[],commitments:[]};
 const activity=new Map(db.activities.filter(a=>a.project===PROJECT).map(a=>[a.id,a]));
 const wbs=new Map(db.wbs.map(a=>[a.id,a]));
 const take=k=>{const a=activity.get(acts(k));if(!a)throw new Error('Detail missing activity '+k);return a};
 const id=(prefix,k,i)=>mark(prefix,k+(i?'-'+i:''));
 const pkg=k=>id('design-package',k);
 const rfi=(k,i)=>id('rfi',k,i);
 const sub=(k,i)=>id('submittal',k,i);
 const topicKeys=new Set(TOPICS.map(t=>t[0]));
 const primaryPo=new Map();
 const relatedPo=k=>primaryPo.get(k)||(/^t[1-5]-|^rafts$/.test(k)?'commitment-hi-02':k.startsWith('tunnel-')?'commitment-hi-01':k.startsWith('gas-')||k.startsWith('energy-')?'commitment-hi-04':k.startsWith('campus-')?'commitment-hi-05':k==='site-offices'?'commitment-hi-06':'');
 // Budget record fields follow the existing registers (CAD; no automatic change to WBS).
 COMMERCIAL.forEach(([k,title,v,w,b,status,fraction],i)=>{
  const a=take(k);const cid=id('commitment',k,i+1),budget=b*1000;
  primaryPo.set(k,primaryPo.get(k)||cid);
  const committed=status==='Committed',value=committed?Math.round(budget*.97):0,invoiced=committed?Math.round(value*fraction):0;
  const kind=committed?(v===7||v===16||v===17?'Call-up':/supply|equipment|switchboards|cassettes/i.test(title)?'Purchase order':'Subcontract'):'Tender';
  out.commitments.push({id:cid,project:PROJECT,title,vendor:org(v),kind,wbs:w,budget,value,invoiced,status,awarded:committed?earlier(shift(a.start,-42),shift(TODAY,-7)):'',links:link(a.id,topicKeys.has(k)?pkg(k):''),...(committed?{}:{expected:shift(a.start,-45)})});
 });
 for(const [k,title,discipline,firm,to,spec,q1,a1,q2,a2,s1,s2] of TOPICS){
  const a=take(k),open=OPEN.get(k)||{},p=id('design-package',k),cwp=wbs.get(a.wbs)?.type==='IWP'?wbs.get(a.wbs).parent:a.wbs;
  const planned=earlier(shift(a.start,-35),shift(TODAY,-10)),closedDue=earlier(shift(a.start,-7),shift(TODAY,-4));
  const future=a.start>TODAY;
  const clear=open.clear;
  const packageStatus=open.design?'In design':future?'Issued for tender':'Issued for construction';
  const basisRequirement=k.startsWith('tunnel-')?'requirement-hi-01':/^t[1-5]-/.test(k)?'requirement-hi-02':'';
  // Links are reciprocal within the new set; open RFI holds are activity-specific, not
  // broad component links to unrelated activities. No invented requirement IDs.
  out.packages.push({id:p,project:PROJECT,title,discipline,firm:org(firm)||org(21),rev:open.design?'A':'B',status:packageStatus,planned,forecast:open.design?clear:planned,cwp,links:link(a.id,rfi(k,1),rfi(k,2),sub(k,1),sub(k,2),basisRequirement)});
  for(const [i,q,answer] of [[1,q1,a1],[2,q2,a2]]){
   const isOpen=Boolean(open.rfi===i),due=isOpen?clear:shift(closedDue,-i);
   const on=isOpen?shift(TODAY,-i*2-3):shift(due,-15-i*3);
   out.rfis.push({id:rfi(k,i),project:PROJECT,title:q,question:q+' — confirm the current accepted record or disposition for '+title.toLowerCase()+'.',...(isOpen?{}:{answer}),discipline,raised:a.owner,to,on,due,status:isOpen?'Open':'Closed',court:isOpen?'Designer':'—',cost:isOpen?'TBD':'No',days:0,links:link(a.id,p,sub(k,i),isOpen?'':basisRequirement),...(isOpen?{expected:clear,answerHours:2}:{})});
  }
  for(const [i,submission] of [[1,s1],[2,s2]]){
   const isOpen=Boolean(open.sub===i),due=isOpen?clear:shift(closedDue,i-4);
   out.submittals.push({id:sub(k,i),project:PROJECT,title:submission,from:org(firm)||org(21),spec,rev:isOpen?1:2,submitted:isOpen?shift(TODAY,-4):shift(due,-12),due,reviewed:isOpen?'':shift(due,-1),status:isOpen?'Under review':'Approved',links:link(a.id,p,rfi(k,i)),reviewer:to,...(isOpen?{expected:clear}:{})});
  }
 }
 let idx=0;
 for(const [k,title,status,clear] of ISSUES){
  const a=take(k),isOpen=status==='Open';idx++;
  out.issues.push({id:id('issue',k,idx),project:PROJECT,title,owner:a.owner,raised:isOpen?shift(TODAY,-6):earlier(shift(a.finish,-7),shift(TODAY,-8)),status,priority:isOpen?'Medium':'Low',links:link(a.id,topicKeys.has(k)?rfi(k,2):''),...(isOpen?{expected:clear}:{})});
 }
 idx=0;
 for(const [k,title,unit,ordered,received,issued,location] of STOCK){
  const a=take(k);idx++;
  const need=received<ordered?'2027-05-28':earlier(a.start,TODAY);
  const po=relatedPo(k);
  out.inventory.push({id:id('inventory',k,idx),project:PROJECT,title,unit,ordered,received,issued,location,po,need,status:issued===ordered?'Issued':issued>0?'Partly issued':received===ordered?'Received':'On order',links:link(a.id,po,topicKeys.has(k)?sub(k,1):''),...(received<ordered?{expected:need}:{})});
 }
 idx=0;
 for(const [k,title,authority,form='Issued'] of PERMITS){
  const a=take(k);idx++;
  const applied=earlier(shift(a.start,-65),shift(TODAY,-18)),issued=form==='Issued'?earlier(shift(a.start,-18),shift(TODAY,-5)):'';
  out.permits.push({id:id('permit',k,idx),project:PROJECT,title,authority:org(authority),applied,issued,expires:issued?shift(a.finish,90):'',status:form,links:link(a.id,topicKeys.has(k)?pkg(k):''),...(form!=='Issued'?{expected:'2027-05-31'}:{})});
 }
 idx=0;
 for(const [k,title,reason,value,status] of CHANGES){
  const a=take(k);idx++;
  const raised=status==='Pending'?shift(TODAY,-7):earlier(shift(a.finish,-10),shift(TODAY,-10));
  out.changes.push({id:id(status==='Approved'?'change-order':'potential-change',k,idx),project:PROJECT,title,kind:status==='Approved'?'Change order':'Potential change',reason,cause:status==='Pending'?'owner request':'RFI',basis:status==='Pending'?'Illustrative vendor review allowance; not yet approved.':'No incremental scope or cost accepted.',value,days:0,status,raised,submitted:shift(raised,2),decided:status==='Pending'?'':shift(raised,7),links:link(a.id,topicKeys.has(k)?rfi(k,2):'',relatedPo(k))});
 }
 return out;
}
