// Fictional field detail, deliberately anchored to the existing Harbour Island
// model and schedule. No photos, measurement certificates, approvals or actual
// site safety clearances are represented by these synthetic observations.
import {geoOf} from '../../../engine/geo.js';
const P='harbour-island';
const id=(kind,key,n)=>kind+'-hi-field-'+key+(n?'-'+String(n).padStart(2,'0'):'');
const day=n=>new Date(Date.UTC(2027,3,n)).toISOString().slice(0,10);
const join=xs=>[...new Set(xs.filter(Boolean))].join(', ');
// Each workfront: model element, activity, lead, place, level, representative
// site-coordinate, discipline, review day, four report/lesson pairs, four punch
// notes, and one or two safety observations. Specific observations are curated
// rather than generated counts with interchangeable numbering.
const fronts=[
['t1-facade','tower-t1','t1-cladding','Aisha Benali','T1 east elevation','Level 50',[-70,2],'Glazing',2,[
 ['deficiency','Anchor packout at east bay E7 exceeds the detail allowance','Set out slab edges before ordering bracket lengths.'],
 ['as-found','Gasket splice at E9 lies across the sill drainage route','Keep splice locations clear of each designed drainage point.'],
 ['progress','North elevation panels staged in level order; east bay awaiting detail','Sequence deliveries by actual installed bay, not floor alone.'],
 ['rfi','Sill end-dam detail omits the return at the corner mullion','Review corner details as a separate mock-up before repetitive installation.']],
 ['Sealant bead discontinuous at E5 jamb','Spandrel cover cap scratched at E3','Sill drain protection tape still attached at E8','Mullion cap end plug omitted at E11'],
 ['Loose packing timber at façade access gate','Floor opening cover lacks a legible identification tag']],
['t1-interiors','tower-t1','t1-fitout','Priya Raman','T1 south suite corridor','Level 8',[-105,-20],'Finishes',3,[
 ['deficiency','Suite 0811 skirting ends short of the door frame','Review finish junctions from actual substrate dimensions.'],
 ['as-found','Temporary protection remains over returned access panels','Schedule protection removal explicitly before inspection.'],
 ['inspection','Suite corridor mock-up reviewed; ceiling access dimension needs confirmation','Check maintainability with the operations representative before closing ceilings.'],
 ['delivery','Door hardware cartons staged by suite but labels omit handing','Require door handing in the packing manifest.']],
 ['Paint overspray on suite 0810 hinges','Access panel label missing at 0815','Door threshold seal discontinuous at 0818','Ceiling tile edge damaged outside 0809'],
 ['Loose extension lead crosses corridor access']],
['t1-mechanical','tower-t1','t1-fitout','Ravi Shah','T1 plant riser west','Level 10',[-105,4],'Mechanical',4,[
 ['rfi','Riser valve handle clearance conflicts with cable ladder','Model service access rather than physical envelope alone.'],
 ['deficiency','Sprinkler branch support tag omits installation date','Use the same inspection identifier from shop drawing to installed support.'],
 ['progress','Riser insulation crews have clear access below level 10','Reserve service riser access for the designated trade window.'],
 ['as-found','Unmarked drain connection found behind the service chase','Check the actual service route before enclosing the chase.']],
 ['Pipe identification arrow missing','Unsealed sleeve edge visible in mechanical corridor','Valve identification plate not attached','Riser access panel hinge binds'],
 ['Temporary pipe rack protrudes into marked walkway','Unsecured test hose beside stair landing']],
['t2-jump','tower-t2','t2-structure','Aisha Benali','T2 jump form south','Level 38',[5,-42],'Concrete',5,[
 ['progress','Level 38 core cages handed to survey; level 40 detail unresolved','Keep formwork changes separate from the normal repetition sequence.'],
 ['hazard','Loose stop block found at jump-form access deck','Include retained components in the pre-climb housekeeping review.'],
 ['rfi','Outrigger cage splice schedule differs between two sheets','Issue one coordinated cage schedule before fabrication.'],
 ['as-found','Slab edge set-out mark obscured by a temporary brace','Maintain independent survey reference marks through formwork changes.']],
 ['Temporary form identification mark faded','Starter bar cover spacer displaced at south wall','Deck grout residue at access platform','Tie-hole patch omitted on previous lift'],
 ['Loose stop block at jump-form access deck','Unsecured material at the hoist landing']],
['t2-fitout','tower-t2','t2-finish','Priya Raman','T2 lower service floor','Level 5',[17,-29],'Mechanical',6,[
 ['rfi','Transfer beam sleeve layout differs from installed service setting-out','Check approved sleeve coordinates against the service route before rough-in.'],
 ['deficiency','Cable tray temporary bracket has no inspection reference','Attach traceable inspection references to temporary supports.'],
 ['as-found','Partitions delivered before service route release','Gate finish material delivery to confirmed service coordination.'],
 ['delivery','Firestop sleeves arrived without installation lot manifest','Link lot certificates to receiving records at delivery.']],
 ['Door frame protection torn at service corridor','Pipe sleeve identification absent at grid 4','Temporary tray bracket remains after permanent support fitted','Ceiling hanger thread protection missing'],
 ['Unfixed cable tray offcuts at the corridor turn']],
['t3-core','tower-t3','t3-structure','Stephen Osei','T3 north core','Level 7',[112,9],'Concrete',7,[
 ['as-found','Core wall kicker surface contains standing water','Capture pre-pour substrate conditions before calling inspection.'],
 ['progress','Core starter mesh assembled at north face; final inspection pending','Separate physical completion from inspection status.'],
 ['deficiency','Cover block rotation visible at the lower core wall','Include spacer orientation in pre-pour inspection.'],
 ['hazard','Rebar ends exposed near the ladder landing','Review access routes as reinforcement work advances.']],
 ['Core wall form number unclear near grid C','Rebar cap displaced at north core','Form panel joint protection torn','Landing surface contains cured mortar splash'],
 ['Rebar ends exposed near ladder landing','Temporary ladder opening partly obstructed by form ties']],
['tower-rafts','tower-t2','rafts','Stephen Osei','T2 raft south-east','Ground',[32,-51],'Concrete',8,[
 ['as-found','Survey bench near raft gate disturbed after material movement','Protect secondary survey marks against equipment traffic.'],
 ['inspection','Raft pour inspection packet missing signed bar delivery certificate','Keep receiving documents attached to the pour dossier.'],
 ['deficiency','Pile head marking at P37 partially erased after cleaning','Repeat pile identity on the inspection worksheet before cleaning.'],
 ['progress','East-side cage staging progressed; access strip retained','Include clear access in laydown and reinforcement sequencing.']],
 ['Pile head identifier unreadable at P41','Concrete laitance remains at construction joint','Starter protective wrapping torn at east side','Raft access marker obscured by pallet'],
 ['Rebar bundle stored across the designated survey crossing']],
['tunnel-casting','tunnel-tube','tunnel-casting','Tomas Lindqvist','Element 15 inspection station, island end','Deck',[1,410],'Concrete',9,[
 ['inspection','Element 15 casting review awaiting batch traceability sheet','Keep casting inspection documents separate from acceptance conclusions.'],
 ['delivery','Joint seal crates received with packing marks; certificate not yet reviewed','Request test certificates before transport release.'],
 ['deficiency','Temporary access hatch frame tag scratched and illegible','Retain temporary opening identifiers through fabrication.'],
 ['as-found','Joint protection strips separated at one corner during handling','Inspect seal protection before and after each movement.']],
 ['Hatch identification plate unreadable','Joint edge protective strip lifted','Inspection access cover handhold missing identification','Deck drainage low point retains wash water'],
 ['Deck hose left across inspection walkway','Temporary hatch cover not identified']],
['tunnel-cross','tunnel-tube','tunnel-cross-passages','Tomas Lindqvist','Cross-passage 7, island reach','Deck',[5,760],'Mechanical',10,[
 ['as-found','Damp witness mark remains at joint near passage 7','Record seepage condition separately from seal acceptance.'],
 ['rfi','Second seal detail requires final interface dimension confirmation','Resolve joint tolerance chain across structural and marine teams.'],
 ['progress','Passage inspection access cleared; repair disposition still open','Show access readiness and technical readiness separately.'],
 ['hazard','Temporary lighting support interferes with emergency walkway envelope','Check temporary services against permanent egress envelopes.']],
 ['Witness mark identification tape incomplete','Temporary lighting bracket projects toward access','Joint inspection index missing at station board','Cable sleeve temporary cap unsecured'],
 ['Temporary lighting frame narrows access','Water hose routed across inspection passage']],
['tunnel-portal','tunnel-portal','tunnel-portal','Henrik Sorensen','Island portal west wall','Ground',[-17,221],'Concrete',11,[
 ['progress','West portal wall form shutters staged for next lift','Confirm hold points before sequencing the next shutter delivery.'],
 ['deficiency','Form panel identification mismatches inspection sheet at W4','Match form identifiers on field sheets at the point of use.'],
 ['inspection','Portal wall inspection package awaiting survey attachment','Include dimensional verification in the same inspection package.'],
 ['near-miss','Unrestrained light material moved in wind beside portal fence','Include wind exposure in housekeeping reviews.']],
 ['Form panel tag W5 missing','Access ramp edge protection label damaged','Drain sump guard fastening not visible','Temporary bracing paint mark obscured'],
 ['Wind moved packaging beside portal fence','Access gate sign partly hidden by bracing']],
['wwtp-membranes','wastewater-plant','wwtp-membranes','Rohan Mehta','Wastewater tank bank south','Ground',[-365,-110],'Mechanical',12,[
 ['deficiency','Rail base anchor coating protection incomplete at tank 1','Review coating continuity after mechanical interfaces are installed.'],
 ['inspection','Tank 1 rail alignment review pending calibration reference','Attach calibration references to dimensional review records.'],
 ['delivery','Membrane cassette frame packaging wet at receiving point','Separate packaging damage observations from product condition conclusions.'],
 ['progress','Cassette rail staging organized by tank and installation order','Use tank sequence to drive internal transport and staging.']],
 ['Rail base identification tag missing','Tank edge coating touch-up area not marked','Cassette storage cover torn','Drain cap temporary identifier missing'],
 ['Temporary hose crosses tank access deck','Loose packing straps at cassette staging']],
['wwtp-electrical','wastewater-plant','wwtp-electrical','Mei Lin','Wastewater electrical gallery','Ground',[-420,-25],'Electrical',13,[
 ['rfi','Panel cable entry drawing does not show spare opening treatment','Include unused penetrations in electrical interface reviews.'],
 ['deficiency','Tray section identifier differs from cable schedule at E3','Use a stable tray identifier across cable schedules and drawings.'],
 ['delivery','Motor terminal boxes delivered with one shipping cap damaged','Record packaging condition before removing transit protection.'],
 ['progress','Electrical containment staging complete in gallery north','Hold cable installation until containment inspection is separately recorded.']],
 ['Tray cover clip missing at bend','Panel gland plate lot tag damaged','Cable sleeve label omitted on east crossing','Temporary dust cap loose on motor box'],
 ['Trailing test lead across access strip']],
['solar-rows','solar-field','solar-rows','Jonas Weber','Solar field row 3','Ground',[275,-219],'Steel',14,[
 ['progress','Row 3 racking staged to the next support interval','Break racking progress into identifiable row sections.'],
 ['deficiency','Rail transport protection left on connection face','Include temporary protection removal in connection inspection.'],
 ['as-found','Stockpile position obscures two row location stakes','Plan material staging around surveyed reference points.'],
 ['near-miss','Light packaging blew toward the service track','Include gust-driven packaging migration in logistics checks.']],
 ['Rail connection identification unclear at support 7','Protective corner packaging remains on rail end','Row marker tag missing west end','Fastener bag opened outside covered staging'],
 ['Loose packaging at service track','Unidentified temporary barrier beside racking']],
['solar-piles','solar-field','solar-piles','Jonas Weber','Solar field row 7','Ground',[355,-147],'Civil',15,[
 ['as-found','Support pile marking smudged on delivery','Repeat durable pile IDs before equipment movement.'],
 ['inspection','Row 7 set-out sheet awaiting independent survey cross-reference','Keep independent survey checks linked to the correct row.'],
 ['deficiency','Temporary support cap cracked on stored pile','Inspect temporary end protection during delivery receipt.'],
 ['progress','Row 7 pile staging moved away from service access','Reserve service access independently from piling laydown.']],
 ['Pile tag bent beyond legibility','End cap damaged on stored support','Survey stake reflector missing','Temporary loading mat identification omitted'],
 ['Loose survey equipment in the marked service lane']],
['ferry-pier','ferry-piers','pier-fenders','Maya Chen','Ferry pier 2 deck','Deck',[497,80],'Marine',16,[
 ['inspection','Fender bracket review awaiting marine drawing revision','Keep revision status visible at each marine inspection call.'],
 ['deficiency','Fender installation identification plate unreadable at F2','Use durable identification exposed to marine weather.'],
 ['as-found','Gangway landing edge shows debris near drainage grate','Maintain separate deck drainage and access inspection items.'],
 ['near-miss','Light timber shifted at edge of temporary storage area','Reserve deck edge clear zones in storage planning.']],
 ['Fender bracket tag F5 bent','Deck drainage grate identification absent','Temporary rope storage hook loose','Gangway access sign damaged at approach'],
 ['Temporary timber stock near deck edge','Unsecured rope coil at gangway approach']],
['terminal-building','marine-terminal','terminal-building','Maya Chen','Terminal public hall','Ground',[411,50],'Finishes',17,[
 ['rfi','Operator kiosk power point conflicts with furnishing layout','Include operator furniture layout in service coordination.'],
 ['deficiency','Service counter access panel binding at opening','Review operator maintenance access in actual fit-out condition.'],
 ['progress','Operator back-of-house rooms ready for a planning walk','Distinguish planning walkthrough from commissioning acceptance.'],
 ['delivery','Wayfinding panels delivered; mounting template revision pending','Keep wayfinding templates tied to current architectural drawing.']],
 ['Door kick plate scratched at west lobby','Service counter access panel catch sticks','Wayfinding mounting sleeve cap absent','Reception base trim has open joint'],
 ['Unsecured panel package beside temporary pedestrian route']],
['reclaim-closeout','island-fill','reclaim-closeout','Ines Okafor','Reclaimed island north-west survey strip','Ground',[-315,210],'Civil',18,[
 ['inspection','Settlement readout review awaiting benchmark cross-check','Record benchmark verification alongside each settlement series.'],
 ['as-found','Survey station access temporarily affected by stockpile','Protect monitoring access as a recurring operations task.'],
 ['deficiency','Settlement station identification faded','Use weather-resistant monitor identifiers consistent with the register.'],
 ['progress','North-west walk route flagged for the closeout team','Plan monitoring routes before changing site logistics boundaries.']],
 ['Settlement station tag faded','Protective stake sleeve damaged','Monitoring access sign rotated away from route','Survey marker cover identification absent'],
 ['Temporary stockpile narrows monitoring access','Loose aggregate at pedestrian route corner']],
['site-offices','island-fill','site-offices','Sam Okoro','Site offices south approach','Ground',[185,75],'General',19,[
 ['delivery','Office module door keys arrived in an unlabelled bag','Require module identifiers on all key schedules at handoff.'],
 ['as-found','Landing approach differs from original location sketch','Reconcile site measurements before fixing prefabricated approaches.'],
 ['deficiency','Temporary wayfinding sign illegible from the pedestrian path','Review temporary signage from pedestrian sightlines.'],
 ['hazard','Packaging near the welfare trailer access path','Separate unpacking zones from welfare access routes.']],
 ['Temporary signage panel hinge loose','Module key label missing','Access mat edge lifted','Door threshold shipping protection remains in place'],
 ['Packaging obstructs welfare access path','Loose temporary hose near the office stair']],
['seawall-east','seawall','reclaim-settlement','Ines Okafor','East seawall monitoring line','Ground',[447,-62],'Civil',-30,[
 ['as-found','East revetment survey reference obscured by winter debris','Maintain survey point accessibility through seasonal cleanup.'],
 ['inspection','Revetment movement readout awaiting benchmark reconciliation','Pair movement results with their benchmark history.'],
 ['deficiency','Monitoring station enclosure latch stiff after winter','Include monitoring enclosure serviceability in routine rounds.'],
 ['progress','First spring access inspection route established along east side','Plan separate walk routes for monitoring and construction access.']],
 ['Station enclosure identification plate faded','Access path reflector missing','Debris around survey station guard'],
 ['Loose debris at survey access']],
['seawall-north','seawall','reclaim-settlement','Ines Okafor','North seawall survey segment','Ground',[-180,297],'Civil',-28,[
 ['as-found','North bank visual datum mark shows weathering','Maintain a durable physical mark independent of paint.'],
 ['inspection','Monitoring log awaiting review against the fall baseline','Publish an explicit observation baseline for each season.'],
 ['deficiency','Bench shield identification label peeled off','Choose monitoring labels suitable for exposed waterfront conditions.'],
 ['progress','North-bank monitor access checked ahead of spring readings','Record access checks separately from movement readings.']],
 ['Weathered bench shield label','Marker stake guard cap split','Inspection path direction sign faded'],
 ['Slippery debris reported near north bank']],
['t1-west-envelope','tower-t1','t1-cladding','Aisha Benali','T1 west elevation','Level 32',[-106,-7],'Glazing',-26,[
 ['deficiency','West elevation panel edge protection missing at bay W12','Keep factory edge protection until the installation point.'],
 ['delivery','Curtain wall units arrived with manifest grouped by truck rather than bay','Link receiving manifests to installation zones.'],
 ['rfi','West parapet flashing overlap differs across architectural sheets','Resolve weathering interfaces before ordering flashing runs.'],
 ['progress','West panel staging adjusted after hoist allocation change','Coordinate hoist time against actual panel sequence.']],
 ['Panel corner guard damaged at W12','Mullion identification paint obscured','Flashing piece end label omitted'],
 ['Loose edge protection material reported near landing']],
['t1-service','tower-t1','t1-fitout','Ravi Shah','T1 service corridor north','Level 4',[-77,6],'Electrical',-25,[
 ['rfi','Electrical sleeve at service corridor not named on firestop schedule','Tie service penetrations to a single schedule identifier.'],
 ['deficiency','Tray support shipment lacks room identifier on one set','Ship supports by zone as well as drawing reference.'],
 ['inspection','Service corridor review identifies unresolved access to a junction box','Include maintenance access in enclosure release review.'],
 ['as-found','Service shop sketch shows differing room numbering','Resolve room aliases before field label printing.']],
 ['Tray support label damaged','Access box cover screw missing from delivery kit','Service sleeve temporary identification absent'],
 ['Unsecured cable tray section at storage corner']],
['t2-east-core','tower-t2','t2-structure','Aisha Benali','T2 east core','Level 27',[30,-22],'Concrete',-23,[
 ['progress','East wall cage staging separated from form deck traffic','Allocate dedicated reinforcement staging at each cycle.'],
 ['deficiency','Cover spacer tie found loose at lower wall mat','Capture spacer tie condition on receiving and placement reviews.'],
 ['as-found','East core form drawing reference superseded on printed sheet','Keep field drawing revision identifiers visible.'],
 ['inspection','Pre-lift access review waiting on temporary platform drawing','Keep platform access review separate from lift acceptance.']],
 ['Superseded drawing sleeve in formwork station','Cover spacer tie displaced','Form guard label partly painted over'],
 ['Loose material at form deck storage corner']],
['t2-outer-slab','tower-t2','t2-structure','Aisha Benali','T2 north slab edge','Level 29',[6,-12],'Concrete',-22,[
 ['hazard','Temporary protection identification absent at north opening','Number openings so inspections reference one physical location.'],
 ['rfi','North slab edge sleeve schedule omits a reserved service opening','Coordinate opening reservations before form layout.'],
 ['progress','North slab reinforcement prep separated into two shifts','Show shift handoffs against inspection constraints, not percent alone.'],
 ['deficiency','One cover spacer location missing from workface mark-up','Update inspection mark-ups to reflect actual spacer locations.']],
 ['Temporary protection label absent','Slab edge survey mark indistinct','Workface drawing sleeve torn'],
 ['Opening protection reference not visible']],
['t3-raft','tower-t3','rafts','Stephen Osei','T3 raft west quadrant','Ground',[88,-20],'Concrete',-20,[
 ['as-found','Raft west survey readings logged on two separate reference sheets','Use one referenced survey register for a pour area.'],
 ['inspection','Raft starter inspection request requires revised bar schedule','Confirm drawing revision before raising inspection request.'],
 ['deficiency','Delivery bundle mark for starter group 6 obscured','Maintain delivery tags until installation reconciliation.'],
 ['progress','Raft starter bundles sorted by grid for the next call','Sort reinforcement by installation grid rather than bundle weight.']],
 ['Starter group mark damaged','Temporary wrapping leaves loose plastic at storage','Grid reference stake paint faded'],
 ['Unsecured wrapping beside raft access']],
['tunnel-joint-survey','tunnel-tube','tunnel-cross-passages','Tomas Lindqvist','Tunnel joint review station, central reach','Deck',[0,1000],'Marine',-19,[
 ['as-found','Joint survey witness mark photograph absent from document set','Require a document index separate from the raw field note.'],
 ['rfi','Joint gap tolerance reference differs between survey sheet and detail','Resolve interface tolerance reference before site disposition.'],
 ['inspection','Joint dimensional review awaiting independent benchmark check','Keep benchmark confirmation linked to dimensions.'],
 ['progress','Inspection team reconciled station identifiers before review','Use a joint-specific identifier across survey and inspection.']],
 ['Joint station mark faded','Temporary inspection board label torn','Bench reference protection cap missing'],
 ['Unrestrained hose line across inspection access']],
['tunnel-deck-14','tunnel-tube','tunnel-tube','Tomas Lindqvist','Element 14 deck watch, island reach','Deck',[-3,560],'Marine',-18,[
 ['delivery','Replacement hose fittings arrived without full lot references','Retain fitting traceability through receipt and stores issue.'],
 ['near-miss','Loose hose coupling packing moved at deck storage edge','Review packing disposal before material is transferred to deck.'],
 ['as-found','Deck inspection note uses an old element station alias','Verify station aliases against marine survey naming.'],
 ['progress','Deck access review complete for upcoming engineering walk','Keep walk access status separate from element acceptance.']],
 ['Hose fitting transit cap cracked','Deck packing crate ID unreadable','Temporary rope storage label missing'],
 ['Coupling packaging displaced near deck storage']],
['portal-east','tunnel-portal','tunnel-portal','Henrik Sorensen','Portal east wall','Ground',[17,195],'Concrete',-16,[
 ['deficiency','Temporary bracing ID at east portal missing from sheet','Include bracing identifiers on inspection walk sheets.'],
 ['as-found','Portal drawing sleeve references a superseded issue date','Review controlled drawings at the workface during shift handoff.'],
 ['progress','East wall survey crew allocated a separate access period','Avoid stacking survey and formwork access windows.'],
 ['rfi','Portal drainage opening notation differs across elevations','Review drainage interface references on coordinated elevations.']],
 ['Brace reference plate damaged','Drainage opening marking obscured','Access direction sign missing at turn'],
 ['Temporary form panel storage intrudes on access']],
['wwtp-tank3','wastewater-plant','wwtp-membranes','Rohan Mehta','Wastewater tank 3 rail bank','Ground',[-343,-85],'Mechanical',-15,[
 ['inspection','Rail setting-out review pending tank alignment record','Attach alignment references to each rail review.'],
 ['deficiency','Rail crate protective cap missing at receiving','Inspect transit protection before moving rails to tank access.'],
 ['rfi','Tank lining detail requires review around rail anchorage','Coordinate coating references at anchorage interfaces.'],
 ['delivery','Rail packages sorted by manufacturer but tank labels missing','Include destination tank in package shipping labels.']],
 ['Rail crate destination label missing','Transit cap damaged at one rail end','Tank-side temporary identification board illegible'],
 ['Loose packaging band beside tank access']],
['wwtp-building','wastewater-plant','wwtp-build','Rohan Mehta','Wastewater blower building','Ground',[-414,-80],'Mechanical',-14,[
 ['progress','Blower enclosure workface cleared for access planning','Include equipment replacement paths in building handoff reviews.'],
 ['as-found','Door opening dimensions absent from installation sketch','Measure equipment route openings before transport planning.'],
 ['rfi','Blower foundation opening references conflict between drawings','Coordinate equipment foundation and structural drawing references.'],
 ['deficiency','Service door opening marker damaged during housekeeping','Protect dimensional marking until its inspection is recorded.']],
 ['Service door dimensional marking damaged','Temporary access panel identification absent','Shipping protection remains on hinge'],
 ['Loose wrap at blower building threshold']],
['solar-row1','solar-field','solar-rows','Jonas Weber','Solar field row 1','Ground',[240,-255],'Steel',-12,[
 ['as-found','Row 1 access marker hidden behind delivered rail pallets','Plan rail deliveries around route markings before staging.'],
 ['progress','Row 1 rail staging arranged in support order','Arrange rail packs in installation order to reduce double handling.'],
 ['deficiency','One support identifier damaged in transit','Verify support identifiers during receiving inspection.'],
 ['delivery','Fastener crates received with mixed location labels','Require row and support labels on fastener packaging.']],
 ['Support marker bent','Fastener crate location label missing','Rail transport corner pad damaged'],
 ['Loose pallet wrapping along service track']],
['solar-row5','solar-field','solar-piles','Jonas Weber','Solar field row 5','Ground',[386,-183],'Civil',-11,[
 ['inspection','Row 5 survey review awaiting latest site benchmark reference','Use current benchmark references on each survey review.'],
 ['deficiency','Temporary pile cap damaged before handling','Check protection condition at the handoff to handling crew.'],
 ['as-found','Marker position obscured by temporary mats','Keep a clear strip around survey stakes.'],
 ['progress','Piling staging updated after daily access review','Make access availability part of the next-day piling plan.']],
 ['Pile transit cap cracked','Survey reflector partly covered','Mat identifier obscured'],
 ['Loose survey stake on temporary access mat']],
['ferry-pier1','ferry-piers','pier-fenders','Maya Chen','Ferry pier 1 approach','Deck',[550,18],'Marine',-9,[
 ['rfi','Fender bolt schedule references alternate detail at berth corner','Resolve berth-corner details separately from typical sections.'],
 ['deficiency','Fender package label obscured by transport protection','Keep berth location tags visible at receiving.'],
 ['as-found','Temporary deck access drawing omits storage barrier position','Update temporary layouts to reflect access barriers.'],
 ['progress','Berth corner review scheduled before next installation window','Include drawing constraints in marine weather window planning.']],
 ['Fender pack ID obscured','Temporary storage barrier marker damaged','Deck access route sign weathered'],
 ['Loose packaging near approach walkway']],
['terminal-stores','marine-terminal','terminal-building','Maya Chen','Marine terminal service rooms','Ground',[433,33],'Finishes',-7,[
 ['delivery','Cabinet modules arrived with room labels but no hardware schedule','Require complete room-specific hardware schedules with joinery deliveries.'],
 ['deficiency','One cabinet backing identification sticker detached','Retain labels until supplier and installer reconciliation.'],
 ['rfi','Service cupboard depth differs between equipment and architectural sheets','Confirm actual service cupboard access dimensions before fabrication.'],
 ['progress','Back-of-house delivery zone reorganized by room','Separate operator equipment and contractor materials in staging.']],
 ['Cabinet module room label missing','Service cupboard door backing scuffed','Hardware kit seal torn'],
 ['Unsecured package leaning beside temporary access']],
['tunnel-island-end','tunnel-tube','tunnel-tube','Tomas Lindqvist','Island-end tube survey access','Deck',[8,330],'Marine',-5,[
 ['as-found','Joint survey station board uses inconsistent identifiers','Agree unique station identifiers across teams before turnover.'],
 ['inspection','Tube access review awaiting current temporary service layout','Confirm temporary services layout before planning inspection access.'],
 ['deficiency','Access board weatherproof data sleeve damaged','Keep temporary inspection documents protected at their point of use.'],
 ['progress','Next joint review sequence organized in survey order','Sequence inspection review by unique joint IDs.']],
 ['Board data sleeve torn','Temporary access identification faded','Joint witness station label damaged'],
 ['Loose cover plate packaging at access']],
['site-quay','island-fill','quay-pad','Sam Okoro','Site office gravel pad north edge','Ground',[205,113],'Civil',-1,[
 ['as-found','Gravel pad survey marks adjacent to delivery turning area','Protect control marks when deliveries use the same turning space.'],
 ['progress','Pad setting-out prepared ahead of module staging','Separate survey readiness from pad acceptance.'],
 ['delivery','Temporary access mats delivered with mixed condition notes','Require a receiving checklist for reusable access mats.'],
 ['deficiency','One access mat identification mark unreadable','Preserve inventory identification on reusable equipment.']],
 ['Mat identification mark unreadable','Temporary survey guard marker faded','Cribbing shipment packaging torn'],
 ['Loose timber near proposed pedestrian route']]

];
// Timesheet staff use real people, work packages and general codes. No overlap
// with the four original timesheet people; scope stays within what PULSE offers.
const crews=[
 ['Aisha Benali','installation-work-package-hi-towers-2.1.02','general-supervision'],
 ['Stephen Osei','installation-work-package-hi-towers-2.2.01','general-safety'],
 ['Priya Raman','construction-work-package-hi-towers-3.2','general-meetings'],
 ['Ravi Shah','construction-work-package-hi-towers-3.1','general-supervision'],
 ['Tomas Lindqvist','installation-work-package-hi-tunnel-1.2.02','general-supervision'],
 ['Henrik Sorensen','installation-work-package-hi-tunnel-2.1.01','general-meetings'],
 ['Omar Haddad','installation-work-package-hi-tunnel-1.2.02','general-travel'],
 ['Steve Novak','installation-work-package-hi-towers-2.1.02','general-safety'],
 ['Ben Morrow','installation-work-package-hi-general-1.1.02','general-meetings'],
 ['Nadia Petrov','installation-work-package-hi-general-1.1.02','general-meetings'],
 ['Farah Siddiqui','installation-work-package-hi-general-1.1.01','general-supervision'],
 ['Grace Mensah','installation-work-package-hi-general-1.1.02','general-supervision'],
 ['Andre Bouchard','installation-work-package-hi-general-1.1.02','general-meetings'],
 ['Tom Becker','installation-work-package-hi-tunnel-1.2.02','general-meetings'],
 ['Ines Okafor','general-supervision','general-safety'],
 ['Rohan Mehta','general-supervision','general-meetings'],
 ['Mei Lin','general-supervision','general-training'],
 ['Maya Chen','general-supervision','general-meetings'],
 ['Jonas Weber','general-supervision','general-safety'],
 ['Sofia Marino','general-safety','general-supervision']
];
const reportFields=(type,title,location,trade)=>{
 switch(type){
  case 'deficiency': return {description:title,location,trade:trade==='Civil'?'Site works':trade==='Finishes'?'Other':trade==='Marine'?'Other':trade};
  case 'hazard': return {what:title,location,severity:'',madeSafe:'',whoTold:''};
  case 'near-miss': return {whatHappened:title,location,couldHave:''};
  case 'inspection': return {item:title,result:'',inspector:''};
  case 'delivery': return {items:title,supplier:'',condition:'',po:''};
  case 'progress': return {activity:title,percent:'',location};
  case 'rfi': return {question:title,location,discipline:({Glazing:'Envelope',Finishes:'Architectural',Concrete:'Structural',Steel:'Structural',Marine:'Other',General:'Other'})[trade]||trade,neededBy:''};
  default: return {description:title,location};
 }
};
const category=type=>type==='hazard'||type==='near-miss'?'Safety':type==='delivery'?'Procurement':type==='rfi'?'Design':type==='progress'?'Planning':'Quality';
export function expandField(db){
 const results={'field-reports':[],actions:[],meetings:[],punch:[],safety:[],lessons:[],time:[],'round-plans':[]};
 const anchor=db['model-sites'].find(x=>x.project===P);
 const refs=new Map(db.activities.map(x=>[x.id,x]));
 const elements=new Map(db['model-elements'].map(x=>[x.id,x]));
 const components=new Map(db.components.map(x=>[x.id,x]));
 if(!anchor)throw Error('Harbour Island site anchor missing');
 for(const [key,element,activity,lead,place,level,xy,trade,n,observations,defects,safety] of fronts){
  const act=refs.get('activity-hi-'+activity), model=elements.get('hi-'+element), component=components.get('component-hi-'+element);
  if(!act||!model||!component)throw Error('Missing field model/schedule anchor '+key);
  const context=[act.id,act.wbs,component.id], meeting=id('meeting',key);
  const mids=[];
  for(let i=0;i<observations.length;i++){
   const [type,title,lesson]=observations[i], rid=id(type,key,i+1), lessonId=id('lesson',key,i+1);
   const d=day(n-(3-i));
   const at=d+'T'+String(8+(i*2)).padStart(2,'0')+':'+String(10+((n*3+i*7)%40+40)%40).padStart(2,'0')+':00Z';
   // Four distinct nearby report positions inside the named model's plan box.
   // For tube/portal/solar irregular solids, curated points are in the relevant
   // solid and offset only along its longer direction by 1.5 m.
   const x=xy[0],y=xy[1]+(i-1.5)*1.5;
   const [lat,lon]=geoOf(anchor,x*1000,-y*1000);
   const location=place;
   const related=[...context,meeting,lessonId];
   const r={id:rid,type,title,project:P,at,level,location,by:lead,
     fix:{latitude:+lat.toFixed(7),longitude:+lon.toFixed(7),accuracy:5+((i+n)%9+9)%9,altitude:null,heading:null,time:at,source:"synthetic-model-coordinate"},
     photo:null,about:[{model:anchor.model,element:model.element,elementId:model.id,how:'fictional model-anchored observation'}],
     fields:reportFields(type,title,location,trade),notes:'Fictional example; position derived from the model anchor, not a measured GPS fix. No attached photo or independent acceptance record.'+(element==='tunnel-tube'?' Position is a synthetic surface reference above the immersed tube, not an underground GPS reading.':''),links:join(related)};
   results['field-reports'].push(r);
   results.lessons.push({id:lessonId,project:P,title:lesson,happened:title+' at '+place+'.',learned:lesson,category:category(type),applied:'Proposed for '+act.name+'; implementation not yet verified',links:join([rid,...context,meeting])});
   // Three review actions: use the lesson as a concrete follow-up instruction.
   if(i<3){
    const aid=id('action',key,i+1), due=day(n+5+i*3);
    results.actions.push({id:aid,project:P,title:lesson,owner:lead,due,status:n<0&&type!=='hazard'&&type!=='near-miss'&&(i+n)%3===0?'Done':'Open',from:meeting,links:join([rid,lessonId,...context])});
    r.links=join([...related,aid]);mids.push(['Action',lesson,aid]);
   }else mids.push(['Info',title,rid]);
  }
  results.meetings.push({id:meeting,project:P,title:place+': field coordination review',kind:key==='reclaim-closeout'?'Project':key.includes('portal')?'Safety':key.includes('mechanical')?'Design review':'Planning',on:day(n),chair:lead,attendees:join([lead,'Tom Becker',key.includes('terminal')||key.includes('ferry')?'Kwame Asante':key.includes('wwtp')?'Mei Lin':'Grace Mensah']),status:'Issued',items:[['Info','Review stored observations and requirements; no readiness or release decision recorded.',join(context)],...mids]});
  for(let i=0;i<defects.length;i++){
   const title=defects[i],due=day(n+8+i*3);
   results.punch.push({id:id('punch',key,i+1),project:P,title,location:place,level,area:place,trade,raised:day(n-i),due,status:(i===3&&n%3===0)||(n<0&&i%2===0)?'Done':'Open',links:join([...context,meeting])});
  }
  for(let i=0;i<safety.length;i++){
   const observation=observations.find(([t,title])=>(t==='hazard'||t==='near-miss')&&title.toLowerCase().includes(safety[i].toLowerCase().slice(0,15)));
   const report=observation?id(observation[0],key,observations.indexOf(observation)+1):null;
   results.safety.push({id:id('safety',key,i+1),project:P,title:safety[i],kind:'Observation',on:day(n-i),by:lead,status:'Open',links:join([report,...context,meeting])});
  }
 }
 // Six weeks of weekdays, paired time entries per person. Quarter-hour values and
 // separate scope/general booking; day totals remain 7–9 h and no duplicates
 // with the original four office-team timesheets.
 const days=Array.from({length:43},(_,i)=>i-23).filter(n=>{const d=new Date(day(n)+"T00:00Z").getUTCDay();return d!==0&&d!==6});
 const purpose={'general-supervision':'Field coordination and site review','general-safety':'Toolbox and walkdown planning','general-meetings':'Coordination and constraint review','general-travel':'Marine logistics transfer','general-training':'Operations briefing'};
 const roleNotes=[
  'Tower cycle constraints and trade sequence','Raft/core workface coordination','Service and architectural interface review','Drawing and façade installation interfaces',
  'Element logistics and marine workface planning','Portal engineering interfaces','Marine delivery windows and movement coordination','Tower workface supervision',
  'Office module handling coordination','Receiving and purchase-order interface review','Site establishment planning','Welfare access and logistics coordination',
  'Office module installation readiness','Tunnel activity relationships and lookahead','Settlement access and survey coordination','Plant construction workface review',
  'Process equipment and electrical interface review','Marine terminal operator interface review','Solar row logistics and field review','Environmental observation and access coordination'
 ];
 for(const [j,[person,scope,secondary]] of crews.entries())for(const [k,n] of days.entries()){
  const main=5.5+((j+2*k)%5)*0.25,extra=1.5+((j+k)%3)*0.5;
  const prefix='time-hi-field-'+String(j+1).padStart(2,'0')+'-'+String(n).padStart(2,'0');
  results.time.push({id:prefix+'-a',project:P,person,scope,date:day(n),hours:main,note:roleNotes[j]+' · '+[ 'lookahead', 'field constraints', 'handoff coordination', 'material/access review', 'daily reporting' ][(j+k)%5],status:'Submitted'});
  results.time.push({id:prefix+'-b',project:P,person,scope:secondary,date:day(n),hours:extra,note:purpose[secondary]+' · '+['Morning briefing','Afternoon follow-up','Weekly planning','Field interface review'][(j+k)%4],status:k===days.length-1?'Draft':'Submitted'});
 }
 // These schedules use the same ROUNDS recurring-plan shape as the live planner.
 // Their projection is not evidence that a check, approval or clearance occurred.
 const rounds=[
  ['jhsc','JHSC monthly field walk','JHSC walkdown','monthly','Grace Mensah','Site pedestrian routes and welfare areas','Review reported workplace observations, identify unresolved access concerns and assign documented follow-up.','activity-hi-site-offices'],
  ['settlement','Settlement monitor access review','Preventative maintenance','weekly','Ines Okafor','North and east seawall monitoring points','Check access to monitoring stations and record any obstruction or damaged identifiers; review survey results separately.','activity-hi-reclaim-settlement'],
  ['tunnel-access','Tunnel inspection access coordination','General walkdown','weekly','Tomas Lindqvist','Portal and marine inspection access','Review access arrangements and linked open observations; refer urgent hazards through site procedures.','activity-hi-tunnel-portal'],
  ['t2-workface','T2 workface coordination','General walkdown','weekly','Aisha Benali','T2 core and jump-form access','Review upcoming constraint dates and linked observations with area leads; no work-release decision.','activity-hi-t2-structure'],
  ['plant-access','Plant operator access review','Operations check','monthly','Rohan Mehta','Wastewater membrane gallery','Identify maintenance access questions, tag issues for engineering and record unresolved findings.','activity-hi-wwtp-membranes'],
  ['solar-inventory','Solar storage and route review','General walkdown','weekly','Jonas Weber','Solar rows and service track','Review material tags, reported access issues and route conflicts with logistics.','activity-hi-solar-rows'],
  ['terminal-operator','Terminal operations interface review','Operations check','monthly','Maya Chen','Terminal and ferry pier access','Discuss the operator layout, access observations and open interface questions. No commissioning acceptance implied.','activity-hi-terminal-building'],
  ['welfare','Welfare area condition review','Preventative maintenance','weekly','Sam Okoro','Site office and washroom access','Record maintenance needs and access observations; refer unresolved issues to the responsible owner.','activity-hi-site-offices']
 ];
 for(const [key,title,category,cadence,owner,location,instructions,activity] of rounds){const a=refs.get(activity);if(!a)throw Error('Missing recurring check scope '+activity);results['round-plans'].push({id:'round-hi-field-'+key,project:P,title,category,cadence,owner,location,instructions,first:'2027-04-19',until:'',active:true,links:join([a.id,a.wbs])})}
 return results;
}
