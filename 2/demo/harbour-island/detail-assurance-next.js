// Second depth pass: fictional project verification matrix derived from real model sample
// components and the existing workface planning tree. These are not statutory requirements,
// test certificates, engineering design, or authorization to execute work.
// Its distinction matters: model existence can be verified, field quality cannot be inferred.

const project='harbour-island', today='2027-04-19';
const entries={
  slab:[
    ['Inspection','Floor level survey','Compare the finished slab edge and level survey with the issued structural schedule for this floor.','Slab datum changes may be missed','Survey references or revised floor levels may diverge','Local re-survey before facade or floor finish acceptance','Keep floor-specific datum and survey references instead of using the tower average','Floor survey reference remains the one in the released drawing','Reconcile any changes to slab level and edge with the engineer','Index the floor survey to the individual representative slab','A tower-level pour register cannot establish which floor sample was checked.'],
    ['Review','Pour-record reconciliation','Each slab sample is to have a reconciled pour, material and inspection identifier in the floor-level index.','Pour records may be attached to a neighbouring floor','Repeated floor work and similar identifiers increase the chance of misfiling','Document recovery before turnover','Match pour records to floor and sample ID together','Pour register can be reconciled to a unique floor identifier','Return ambiguous records to the construction quality lead','Use floor and sample identifier together in the pour index','Recurring floor numbers are not sufficient for traceability across towers.'],
    ['Inspection','Slab service interface','Verify that approved sleeve and embedded-service locations for this slab are identified in the coordinated floor inspection record.','A late service route may affect slab release','Coordination changes may not reach the floor inspection list','Additional review of affected interfaces','Use latest issued service-opening schedule during release review','Embedded service schedule is current for this sample floor','Hold the affected interface for competent disposition','Link embedded service inspection to this slab sample','A separate mechanical drawing alone does not locate the approved structural interface.']
  ],
  core:[
    ['Review','Core opening coordination','Reconcile the approved stair and lift core opening schedule with this modelled core zone and its coordinated records.','Opening identifiers differ between disciplines','Lift, architectural and structural packages use different reference levels','Coordination review and revised drawing index','Resolve mismatched opening references before issuing the related workface','Core opening list reflects the assigned zone','Reconcile revisions against the model before release','Use the core-zone ID as the opening register anchor','The stair and lift packages can reference the same physical zone.'],
    ['Inspection','Core survey tie-in','Record the surveyed core interface positions and responsible inspector against the released reference for this zone.','Core survey datum may not match adjacent floors','Vertical survey control passes between crews and work phases','Alignment check or further engineering review','Check survey control at each assigned zone handover','Adjacent floor survey references remain usable','Request a competent survey reconciliation','Assign independent core zone survey records','Avoid interpreting a generic tower survey as verification of every core interface.']
  ],
  column:[
    ['Inspection','Podium column survey and inspection','Match surveyed column position and controlled inspection references to this podium corner.','Corner column set-out differs from the adjacent package','The podium grid has shared interface points for several work packages','Re-survey and review affected fit-up','Review corner set-out record and adjacent grid references together','Grid references at this corner remain unchanged','Refer discrepancies to the engineer before follow-on work','File the column inspection against its identified podium corner','Different corner columns may have different interface constraints.']
  ],
  facade:[
    ['Inspection','Panel and anchor identification','Record installed panel and anchor identification, applicable survey reference and accepted disposition for this facade sample.','Anchor disposition may be applied outside its approved locations','Different elevation zones have differing measured conditions','Additional envelope inspection before acceptance','Verify the actual zone against the accepted survey and drawing disposition','Panel and anchor identifiers map uniquely to this elevation sample','Reconcile item markings and drawing references before accepting the sample','Track facade panel acceptance by orientation and sample zone','The previous tower-wide anchor detail does not demonstrate acceptance of each location.'],
    ['Test','Envelope sample test record','Locate the approved envelope test and inspection record that covers this elevation sample; identify exceptions separately.','Test sample coverage may be ambiguous','A test report may identify a broad elevation without naming the inspected sample','Additional test record review or repeat test if required','Check tested sample boundary and exceptions against location register','Test report can identify the represented sample area','Reconcile test location; request authorized repeat if required','Index envelope test documentation by facade sample','A successful test cannot be generalized to an unidentified location.'],
    ['Review','Facade interface coordination','Reconcile slab-edge survey, panel schedule and approved interface detail for this facade sample.','Late edge survey changes reach panel fabrication after release','Survey and fabrication records have different issue cycles','Panel rework or interface review','Verify the controlled survey reference before releasing revised panel records','Edge survey and panel revision agree at this sample','Return differing revisions for design coordination','Keep one cross-reference for the survey and facade detail','The sample is a physical interface, not a generic panel count.']
  ],
  crown:[
    ['Review','Crown plant access and coordination','Confirm the issued plant-enclosure arrangement includes the recorded service and maintenance access interfaces.','Plant equipment arrangement may obstruct documented access','Vendor and enclosure design reviews happen in separate work packages','Coordination review before turnover','Reconcile equipment outline and access notes with the approved model','Equipment outline remains within the allocated crown envelope','Review revised equipment and access arrangement with design owner','Index crown enclosure access as a separate interface','Structural model presence alone does not establish usable maintenance access.']
  ],
  tube:[
    ['Review','Immersion element release record','Reconcile the element serial, approved release documentation and placement survey for this shell.','Installation records may omit a change in element reference','Casting and placement packages maintain separate element indexes','Further document reconciliation before acceptance','Index element release and position survey by the same unique shell ID','Casting and marine teams use the same element number','Reconcile conflicting identifiers before the next affected review','Carry one element number through casting and marine records','This allows the placed shell to be traced to its own release documentation.'],
    ['Inspection','Shell alignment survey','Compare stored installed shell survey references to the released alignment and identify any engineer disposition.','Alignment reference may differ between adjacent tube elements','Survey files can be issued by different installation teams','Additional survey and interface review','Review installed position references across the relevant element boundary','Survey control is continuous at the selected shell','Reconcile the relevant position survey to the approved coordinate reference','Keep shell position survey separate from generic tube completion','Installation acceptance is specific to the element, not the entire tunnel.']
  ],
  joint:[
    ['Test','Joint acceptance record','For this joint interface, index the required accepted leak-test records and applicable engineer disposition before related passage release.','Joint test coverage is unclear at a particular boundary','Adjacent element and passage records may use different joint numbers','Document review before an affected passage release','Reconcile both test entries and the joint ID against the approved release process','The joint test index names both adjacent element references','Return missing or ambiguous entries to the responsible quality reviewer','Use each physical joint interface as a test-register key','The documented passage-7 lesson makes a location-specific test register important.'],
    ['Review','Interface record reconciliation','Confirm both adjacent shell position references and the accepted joint detail are linked to this joint interface.','Interface record may refer to a neighbouring element','Repeated shell assemblies make adjacent boundaries difficult to distinguish','Additional alignment record review','Cross-check both neighbouring element IDs in the joint index','Joint ID uniquely identifies its adjacent shells','Correct the interface numbering and affected release index','Require two adjacent shell references in the joint record','A single element record cannot describe the entire joint interface.']
  ],
  ramp:[
    ['Inspection','Ramp deck survey reference','File the approved profile and installed survey reference for this approach deck segment.','Segment survey may not reconcile at a profile transition','Ramp geometry is split into consecutive deck sections','Review of transition survey and local interface','Check the adjacent segment references before accepting the survey package','Segment numbering follows the approved profile sequence','Reconcile position and level at the adjoining section','Index ramp survey by segment and profile','A complete approach deck profile requires traceability across its segments.']
  ],
  wall:[
    ['Inspection','Retaining-wall pour index','Reconcile the pour lot, survey and controlled inspection record for this wall side and pour segment.','A pour inspection may be indexed to the opposite wall','East and west wall segments use similar pour numbers','Document recovery and additional review','Use side and pour number together for inspection traceability','Pour identification is retained for this wall segment','Reconcile the inspection lot before accepting records','Include wall side in the pour record','The wall sequence is repeated on two sides; number alone is ambiguous.']
  ],
  headwall:[
    ['Review','Portal headwall interface record','Identify the accepted survey and concrete inspection records covering headwall and roof interfaces.','Headwall and retaining-wall records may leave a gap at their interface','Separate pours and turnover packages meet at the portal roof','Review of unassigned records','Reconcile the boundary of the two inspection packages','Each interface is assigned to an inspection lot','Refer unassigned interface to the responsible reviewer','Allocate a named headwall and roof interface package','Separate wall acceptance does not automatically establish roof interface acceptance.']
  ],
  settlement:[
    ['Inspection','Fill survey cell record','Associate the cell-specific completed survey and monitoring reference with this modelled survey cell.','Survey cell trends may not map to the correct fill area','Monitoring and fill survey grids can use different identifiers','Reconciliation of survey index','Use cell boundary and survey date in the monitoring cross-reference','Cell plan corresponds to the monitoring grid allocation','Request survey reconciliation if the boundary differs','Keep fill-cell records separate from the overall platform average','Local trends matter even when the overall grade was accepted.'],
    ['Review','Model fill cell identification','Confirm that the overlay is a survey reference only and links to the existing fill activity without adding physical quantities.','Overlay cells may be counted as new fill volume','Detail overlays coexist with macro fill geometry','Double-counted quantities in downstream reports','Use the parent component for quantities and the overlay for location only','Overlay remains a survey reference, not a new quantity','Remove duplicate quantity allocations from the cost view','Retain cell detail as a non-quantity survey reference','The macro component already carries the project quantity.']
  ],
  access:[
    ['Inspection','Access corridor survey and field review','Verify recorded access limits and current walkdown reference for this illustrated corridor segment.','Temporary works may obstruct an intended corridor segment','Storage and access plans change between work fronts','Local access reassessment and logistics coordination','Review observed conditions against the released access plan','Planned corridor remains available in the current logistics layout','Agree an alternate inspected route before using the affected section','Index access observations by corridor segment','A sitewide access note cannot identify the exact obstruction.']
  ],
  seawall:[
    ['Inspection','Revetment reach survey and condition','Associate the completed crest survey and current condition record with this named seawall reach.','Local crest or condition trend may be lost in a whole-wall report','Long seawall reaches are surveyed in discrete sections','Local review and possible maintenance assessment','Compare adjacent survey and condition references for the named reach','Inspection location can be identified using the reach boundary','Reconcile observations to surveyed reach limits','Assign a separate inspection index to each reach','Section-specific records allow the operator to identify a localized defect.'],
    ['Review','Seawall maintenance image and location index','Maintain a named observation point and reference to the baseline condition photographs for this reach.','Photographs may lack enough location information to compare trends','Repeated revetment profile and similar images','Additional field identification and inspection','Require a reach reference and survey date on condition documentation','Baseline imagery can be located in the reach index','Revisit the reach and record an identifiable reference if imagery is ambiguous','Retain directional reach IDs in the maintenance index','The operator needs repeatable locations, not a general seawall photograph collection.']
  ],
  tank:[
    ['Test','Tank acceptance record','Assign the approved integrity and coating/penetration acceptance records to this named process tank.','A tank acceptance record may omit a later interface inspection','Civil, coating and equipment packages hand over at different times','Review acceptance package and any required further test','Check each test and interface reference for the specific tank','Tank identifiers match across civil and process packages','Reconcile identifiers and accept any missing inspection through the proper review','Index tank acceptance by named functional tank','Adjacent tanks have different equipment and service interfaces.'],
    ['Inspection','Tank penetration and coating inspection','Record the accepted inspection reference for planned penetrations and coating interfaces in this tank.','An interface inspection may not be transferred to the coating package','Several trades share the tank surface and embedded items','Additional inspection review before turnover','Review interface completeness before accepting coating documentation','All planned penetrations are shown in the current interface schedule','Refer additional penetrations for controlled disposition','Track penetration and coating records against the named tank','A coating inspection by itself cannot establish the status of every embedded interface.']
  ],
  membrane:[
    ['Inspection','Membrane equipment location register','Reconcile the cassette and equipment serial list with this installation zone and accepted delivery inspection.','Serial references may be unmatched to their installed zone','Supplier batches may be split between process equipment zones','Inventory reconciliation before operator handover','Create the installed-location and serial cross-reference during inspection','Supplier lot and serial identifiers are available for the zone','Obtain missing identifiers and reconcile the installation index','Index installed equipment by membrane zone','Maintenance and warranty records need an exact installed location.']
  ],
  processbuilding:[
    ['Review','Process building functional interface','Reconcile the room function, issued access/utility interface requirements and accepted inspection index for this named building or room.','Room utility interfaces may be omitted from turnover package','Several equipment and building contracts meet at the room boundary','Coordination and turnover review','Review the room-specific interface register with both owning packages','The room function remains consistent across the design documents','Reconcile changed room use before handing over affected services','Maintain a distinct acceptance index per plant room','A general process-building handover does not identify every utility interface.']
  ],
  outfall:[
    ['Inspection','Outfall section survey traceability','Index the installed survey reference and acceptance documentation for this numbered pipe reach.','Installation survey may not be traceable to individual pipe reach','Marine survey files cover extended alignments with multiple segments','Document reconciliation before closeout','Review reach number against the installed alignment survey','Each reach is distinguishable in the survey index','Reconcile the segment boundary and survey references','Use the reach as outfall survey index','Segment references allow targeted review without repeating the whole survey.']
  ],
  gas:[
    ['Review','Utility reach material and inspection index','Associate this corridor reach with the issued route reference and material/inspection index, without inferring acceptance from concept geometry.','Material records and route references may not identify the same reach','Several supplier lots can enter one corridor section','Traceability review and possible quarantine under approved procedures','Review material lot and installed reach references together','Supplier identifiers can be carried into the corridor index','Reconcile untraceable lots through controlled acceptance','Maintain one reach-level traceability reference','A corridor line alone is not material or installation verification.'],
    ['Inspection','Utility corridor separation review','Index the approved utility coordination survey and competent inspection record for this named reach.','A design coordination change may alter the corridor interface','Other utility packages progress beside the planned route','Coordination review and possible re-sequence','Confirm the coordinated, issued route reference for the reach','Concept route remains within its allocated corridor','Reconcile route revisions and affected owner interfaces','Use reach-specific interface documentation','The separate corridor basis must remain identifiable at each physical reach.']
  ],
  energy:[
    ['Review','Equipment bay interface acceptance','Reconcile the assigned vendor equipment outline, confirmed service/access interfaces and asset register for this bay.','Equipment selection changes the planned bay interfaces','Vendor dimensions and plant coordination develop at different rates','Review of access and utility connections','Confirm issued vendor information against bay interface register','The selected equipment remains within its coordinated bay allocation','Review alternative bay coordination if equipment changes','Index equipment interface acceptance by plant bay','Separate equipment bays can carry different asset and service requirements.']
  ],
  stack:[
    ['Review','Stack interface document index','Retain the accepted structural and equipment interface documentation specific to this numbered stack.','Stack supplier interface references differ from building package','Vendor and building design histories remain separate','Document coordination review','Review the named stack’s mounting and service references together','Supplier interface identifiers are stable for this stack','Reconcile revisions with the plant building owner','Use numbered stack IDs for interface review','Similar adjacent stacks can have different supplier records.']
  ],
  solar:[
    ['Inspection','PV bank serial and position reconciliation','Associate the panel batch and accepted inspection reference with this specific row and bank.','Module labels may be transferred to the wrong bank','Panel shipments can span several banks in a row','Inventory reconciliation before service turnover','Reconcile batch, row and bank identifier at inspection','Panel batch IDs can be retained through installation','Reconcile missing or ambiguous labels in the asset list','Retain both row and bank in PV asset records','A row alone does not locate an individual equipment bank.'],
    ['Review','PV bank layout and service access','Compare the approved array layout and access allocation with this bank model location; retain the actual inspection separately.','Bank arrangement may obstruct planned access','Layout revisions occur while rack zones are being installed','Coordination and inspection review','Check current issued row plan before the affected release','Bank layout remains within approved site allocation','Review changed access arrangement with the owning packages','Keep a bank-level layout reference in the array register','Location-specific access checks should not depend on nameplate capacity.']
  ],
  pierdeck:[
    ['Inspection','Pier deck bay survey and structural acceptance','Index the survey and relevant structural acceptance record for the named deck bay.','Deck bay references can be confused between two similar piers','Repeated bay identifiers on north and south piers','Document reconciliation before local modification','Check pier side and deck bay together','Pier and bay references match the accepted deck survey','Reconcile survey index before local design review','Retain pier side in each deck bay record','Bay number without pier side is not unique.']
  ],
  pilecap:[
    ['Review','Pile bent as-built and inspection index','Reconcile the pile/bent survey reference and accepted structural inspection documentation for this named support.','Pile bent survey is filed under a neighbouring support','Two similar piers have matching bay numbering','Document recovery during maintenance review','Check pier side and bent number against as-built index','Support identifiers are retained in the structural handover','Reconcile the pile register with the surveyed position','Use exact bent and pier references in handover','Maintenance inspections need the support location, not just the pier.']
  ],
  fender:[
    ['Inspection','Fender position hardware acceptance','Associate the installed fitting identification and accepted inspection record with this berth-side fender position.','Hardware and acceptance record may be assigned to a different berth','North and south positions can receive the same shipment','Inventory and installation record reconciliation','Check position ID against fitting and supplier record together','The supplier marking can be tied to the numbered position','Reconcile or re-identify the fitting with responsible reviewer','Maintain berth-side fender identifiers','A shipment certificate cannot identify where the fitting was installed.']
  ],
  breakwater:[
    ['Inspection','Armour reach condition and survey record','Associate the baseline condition record and hydrographic survey reference with the named armour reach.','Local condition change is hidden in a whole-breakwater summary','Condition imagery and profile surveys use different coverage','Additional location-specific review','Review fixed reach identifiers across condition and survey records','Baseline references can be located for this reach','Reconcile missing baseline with a new named inspection','Index armour condition by individual reach','Pier maintenance needs a location-specific breakwater record.']
  ],
  terminal:[
    ['Review','Functional bay operator acceptance','Associate the approved room or bay function, coordinated access and utility interfaces with its operator review and inspection index.','One operating space may lack an assigned acceptance item','Terminal fit-out includes several functional bays','Turnover checklist reconciliation','Review the bay function with the operator and package owner','The intended room function remains in coordinated layout','Update the interface and operator review if room use changes','Separate functional bay handover references','Operator acceptance needs to identify the actual space.']
  ],
  formation:[
    ['Inspection','Formation zone survey and material records','Reconcile the future formation zone issued profile, survey and fill acceptance references in the zone register.','Formation survey or material classification may not identify the exact zone','Long future airfield fill will be placed in consecutive work zones','Additional survey or engineering review','Index survey and material acceptance by established zone','Formation zone boundaries follow the released profile','Reconcile survey boundaries before the affected release','Index formation verification by individual zone','The extension has several zones, not one verified fill area.']
  ],
  pavement:[
    ['Inspection','Pavement station survey and acceptance','Identify the future pavement station survey, materials and accepted inspection documentation against its issued design reference.','Pavement test location is not traceable to the intended station','Pavement work and inspection use different stationing references','Additional document review and possible repeat inspection','Check station reference against survey and inspection index','Station numbers persist through final pavement design','Reconcile changed stationing with the issued inspection plan','Use named station identifiers for surface acceptance','A surface acceptance record needs precise location coverage.']
  ],
  edgelight:[
    ['Test','Edge-light point test identification','Associate the approved functional test and as-installed circuit reference with this named edge-light sample.','Edge-light sample and electrical circuit identifiers diverge','North and south fixture samples have repeated numbering','Test-record reconciliation before airport dossier review','Use side, sample ID and circuit in the test index','Electrical design can map side and sample to the approved fixture schedule','Reconcile changed fixtures before documenting acceptance','Index test documentation by side and fixture sample','The concept light sample is not a tested or certified installation.']
  ],
  helideck:[
    ['Review','Landing deck issued design interface','Index the approved deck layout, competent inspection plan and acceptance documentation for the future landing area.','Concept deck geometry may be mistaken for a released design','The site model shows an allocated footprint before detailed approvals','Design and approval review','Clearly distinguish concept allocation from issued design and operator acceptance','Allocated deck footprint remains the planning basis','Update the coordinated layout when competent design review changes it','Keep deck allocation distinct from operational approval','A visible deck model is not authorization to operate.']
  ],
  marking:[
    ['Inspection','Marking sample location and acceptance record','Associate the future marking segment issued layout and competent inspection documentation with its model identifier.','Sample marking geometry may be mistaken for a full issued marking plan','The site model uses illustrative marking fragments','Drawing and acceptance-record reconciliation','Keep explicit links to the approved marking plan and location review','Sample is a location aid rather than an independently approved marking design','Refer final geometry and operation questions to the competent review','Retain marking samples only as inspection location references','The concept fragment cannot establish actual operational acceptance.']
  ]
};

function family(c){
 const s=c.id.split('--d-')[1]||'';
 if(/^slab-l\d+$/.test(s))return 'slab';if(/^core-\d+$/.test(s))return 'core';
 if(/^podium-column-/.test(s))return 'column';if(/^facade-/.test(s))return 'facade';if(s==='crown-plant')return 'crown';
 if(/^tube-\d+$/.test(s))return 'tube';if(/^joint-\d+$/.test(s))return 'joint';if(/^ramp-\d+$/.test(s))return 'ramp';
 if(/^(west|east)-wall-\d+$/.test(s))return 'wall';if(s==='headwall')return 'headwall';
 if(/^settlement-cell-\d+$/.test(s))return 'settlement';if(/^south-access-\d+$/.test(s))return 'access';
 if(c.detailGroup==='Seawall'&&/reach-\d+$/.test(s))return 'seawall';
 if(/^tank-\d+$/.test(s))return 'tank';if(/^membrane-zone-\d+$/.test(s))return 'membrane';
 if(c.detailGroup==='Wastewater Plant'&&['headworks','dewatering','electrical','service'].includes(s))return 'processbuilding';
 if(c.detailGroup==='Outfall'&&/^pipe-\d+$/.test(s))return 'outfall';
 if(c.detailGroup==='Gas Main'&&/^reach-\d+-\d+$/.test(s))return 'gas';
 if(/^plant-bay-\d+$/.test(s))return 'energy';if(/^stack-\d+$/.test(s))return 'stack';
 if(/^row-\d+-bank-\d+$/.test(s))return 'solar';
 if(/^(south|north)-deck-\d+$/.test(s))return 'pierdeck';if(/^(south|north)-pilecap-\d+$/.test(s))return 'pilecap';if(/^(south|north)-fender-\d+$/.test(s))return 'fender';
 if(c.detailGroup==='Breakwater'&&/^reach-\d+$/.test(s))return 'breakwater';
 if(/^bay-\d+$/.test(s)||/^terminal-bay-\d+$/.test(s))return 'terminal';
 if(/^formation-\d+$/.test(s))return 'formation';if(/^pavement-\d+$/.test(s))return 'pavement';if(/^edge-light-/.test(s))return 'edgelight';
 if(c.detailGroup==='Helipad'&&s==='deck')return 'helideck';if(/^marking-\d+$/.test(s))return 'marking';
 return '';
}
const hash=s=>{let n=2166136261;for(const char of s)n=Math.imul(n^char.charCodeAt(0),16777619);return n>>>0;};
const join=xs=>[...new Set(xs.filter(Boolean))].join(', ');
const dim=b=>b&&b.length===6&&b.every(Number.isFinite)?[b[1]-b[0],b[3]-b[2],b[5]-b[4]].map(x=>Math.round(x*100)/100).join(' × ')+' m':'';
const middle=b=>b&&b.length===6&&b.every(Number.isFinite)?[0,2,4].map(i=>Math.round((b[i]+b[i+1])*50)/100):[];
const dateAfter=(date,n)=>{const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const choose=(rs,n)=>{if(rs.length<=n)return rs;const out=[];for(let k=0;k<n;k++)out.push(rs[Math.floor((k+0.5)*rs.length/n)]);return out};
const suffix=c=>c.id.split('--d-')[1];
const seq=c=>Number((suffix(c).match(/\d+$/)||[])[0]||1);
const cap=s=>s[0].toUpperCase()+s.slice(1);

// Link no more detail than we can identify. Exact floor ranges, element numbers, row
// numbers, or pier side use their own workface. For other component families link the
// appropriate named step (or controlling scope), not an arbitrary same-project activity.
function workface(c,f,byActivity,model,activities){
 const rows=byActivity.get(c.activity)||[];
 const main=rows.find(r=>r.id==='work-detail-hi-'+c.activity.slice('activity-hi-'.length)+'-scope');
 const root=main?.id||c.wbs;
 const child=(q)=>rows.filter(r=>r.id.includes(q)&&!r.id.endsWith('-scope'));
 const first=xs=>xs[0];
 let matched=[];
 if(f==='slab'){
   const level=seq(c);
   matched=rows.filter(r=>{const v=r.id.match(/-levels-(\d+)-(\d+)-construct-floor-slab/);return v&&+v[1]<=level&&level<=+v[2]});
 }else if(f==='tube'){
   matched=rows.filter(r=>r.id.includes('-element-'+seq(c)+'-')&&r.id.includes('review-element-condition'));
 }else if(f==='joint'){
   // Joint n is the boundary of model shells n and n+1, not an independent placed shell.
   const prev=rows.find(r=>r.id.includes('-element-'+seq(c)+'-review-joint-and-alignment'));
   const next=rows.find(r=>r.id.includes('-element-'+(seq(c)+1)+'-review-joint-and-alignment'));
   if(prev&&next)return {...next,related:prev.id,name:'Adjacent element '+seq(c)+' and '+(seq(c)+1)+' placement / joint inspection scopes'};

 }else if(f==='solar'){
   const row=+suffix(c).match(/^row-(\d+)/)[1];
   matched=rows.filter(r=>r.id.includes('-row-'+row+'-')&&r.id.includes('receive-and-inspect-module'));
 }else if(['facade','core','column','crown'].includes(f)){
   // These representative vertical zones span more than one planning level band.
   // Do not imply a single floor installation task covers the entire zone.
   return main||{id:root,finish:activities.get(c.activity)?.finish,name:'Parent activity scope'};
 }else if(f==='pierdeck'||f==='pilecap'){
   const side=suffix(c).split('-')[0];matched=rows.filter(r=>r.id.includes('-'+side+'-')&&r.id.includes(f==='pilecap'?'install-cap-and-support':'construct-deck'));
 }else if(f==='seawall'){
   const side=suffix(c).split('-')[0];matched=rows.filter(r=>r.id.includes('-'+side+'-')&&r.name.toLowerCase().includes('survey crest'));
   if(!matched.length)matched=rows.filter(r=>r.id.endsWith('-'+side));
 }else if(f==='pavement'){
   const side=seq(c)<=4?'west':seq(c)<=8?'centre':'east';matched=rows.filter(r=>r.id.includes('-'+side+'-')&&r.name.toLowerCase().includes('inspect and survey surface'));
 }else {
   const patterns={core:['review-formwork','core-wall'],column:['review-formwork'],crown:['survey-levels'],ramp:['profile','survey'],wall:['formwork','concrete'],headwall:['inspection','roof'],settlement:['fill-completion-survey','settlement-readings'],access:['fill-completion-survey'],tank:['waterproofing','tank-interfaces'],membrane:['inspect-delivered-membrane','install-cassette-support'],processbuilding:['roof-and-external','plant-access','equipment-single-lines'],outfall:['survey'],gas:['route-and-utility','inspection'],energy:['equipment-and-utility'],stack:['equipment-and-utility'],fender:['fender-mounting'],breakwater:['survey-and-alignment'],terminal:['operator','building'],formation:['foundation-conditions','survey'],edgelight:['fixtures-and-conduits'],helideck:['landing-area-limits'],marking:['landing-area-limits']};
   for(const q of patterns[f]||[]){matched=child(q);if(matched.length)break}
 }
 return first(matched)||main||rows[0]||{id:root,finish:activities.get(c.activity)?.finish,name:'Parent activity scope'};
}

const kindId=(kind,c)=>kind+'-hi-detail-'+hash(c.id);
const variant=(c,f)=>entries[f][hash(c.id+'-criterion')%entries[f].length];
const chooseCoverage=(selected,n,tag)=>{
 const groups=new Map();
 for(const row of selected){const k=row.c.detailOf;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(row)}
 const share=n/selected.length;
 const out=[];
 for(const rows of groups.values())out.push(...choose([...rows].sort((a,b)=>hash(a.c.id+tag)-hash(b.c.id+tag)),Math.max(1,Math.round(rows.length*share))));
 return out;
};

// Existing scope records from the first detail pass are stable and are precisely the
// design samples this matrix covers. Additional geometry may be added later; those
// deeper nested samples don't replace this inspection reference set.
export function expandAssuranceNext(db){
 const activities=new Map(db.activities.map(r=>[r.id,r])), components=new Map(db.components.map(r=>[r.id,r])), models=new Map(db['model-elements'].map(r=>[r.id,r]));
 const existing=new Set(Object.values(db).filter(Array.isArray).flatMap(rows=>rows.map(r=>r.id)));
 const byActivity=new Map();for(const r of db.wbs){if(r.planningDetail&&r.control&&r.id.startsWith('work-detail-hi-')){if(!byActivity.has(r.control))byActivity.set(r.control,[]);byActivity.get(r.control).push(r);}}
 const groups=new Map();
 for(const c of db.components){
   const f=family(c);
   if(!c.detailOf||!f||!c.id.includes('--d-')||c.id.split('--d-').length!==2||components.get(c.detailOf)?.detailOf||!activities.has(c.activity)||!models.has(c.modelElement))continue;
   if(!groups.has(c.detailOf))groups.set(c.detailOf,[]);
   const row={c,f};groups.get(c.detailOf).push(row);
 }
 const selected=[...groups.values()].flatMap(rs=>choose(rs.sort((a,b)=>a.c.id.localeCompare(b.c.id)),Math.max(1,Math.round(rs.length*.80))));
 const assumed=chooseCoverage(selected,240,'-assume'), watched=chooseCoverage(selected,158,'-risk'), decided=chooseCoverage(selected,135,'-decide');
 const picks=(xs)=>new Set(xs.map(x=>x.c.id));
 const as=picks(assumed),ri=picks(watched),de=picks(decided);
 const out={requirements:[],assumptions:[],risks:[],decisions:[]};
 const defined=new Set();
 const add=(kind,r)=>{if(existing.has(r.id)||defined.has(r.id))throw Error('Duplicate detail assurance ID '+r.id);defined.add(r.id);out[kind].push(r)};
 for(const {c,f} of selected){
   const act=activities.get(c.activity), m=models.get(c.modelElement), parent=models.get(m.detailOf);
   const task=workface(c,f,byActivity,{...m,parentRaw:parent},activities);
   const label=c.part||c.name, owner=act.owner;
   const [verify,short,criterion,rtitle,cause,effect,response,assume,ifwrong,decision,why]=variant(c,f);
   const footprint=dim(m.box), centre=middle(m.box), location=centre.length?('Illustrative model centre east '+centre[0]+' m, north '+centre[1]+' m, elevation '+centre[2]+' m; envelope '+footprint+'.'):'Illustrative model element present.';
   const historical=act.pct===100;
   const checkedModel=footprint&&centre.length===3&&m.component===c.id;
   const modelOnly=!!checkedModel&&((f==='settlement'&&verify==='Review')||(historical&&hash(c.id+'-model')%5<2));
   const status=modelOnly?'Met':'Open';
   const acceptanceBasis=modelOnly?'Model inventory reconciliation only; no field acceptance or certification.':'No field verification assumed; obtain the signed record or approved disposition against the issued design.';
   const closeDate=task.finish&&task.finish>=today?task.finish:dateAfter(today,7+(hash(c.id+'-audit')%6)*7);
   const refs=[c.activity,c.wbs,task.id,task.related,c.id,c.modelElement].filter(id=>existing.has(id));
   if(!refs.includes(c.activity)||!refs.includes(c.id)||!refs.includes(c.modelElement))throw Error('Invalid scope link '+c.id);
   const ids={requirements:kindId('requirement',c),assumptions:as.has(c.id)?kindId('assumption',c):'',risks:ri.has(c.id)?kindId('risk',c):'',decisions:de.has(c.id)?kindId('decision',c):''};
   const links=(skip)=>join([...refs,...Object.entries(ids).filter(([k])=>k!==skip).map(([,id])=>id)]);
   const requirement={id:ids.requirements,project,title:label+' — '+(modelOnly?'Model identity and coordinate reference':short),source:'Harbour Island fictional inspection matrix — '+c.detailGroup,owner,
     verify:modelOnly?'Analysis':verify,
     need:modelOnly?'Verify that this named model sample has a unique component reference and non-empty coordinate envelope; link its controlling work scope without claiming field acceptance.':criterion+' Acceptance is against the issued project-specific criteria, not the concept box.',
     have:location+' '+acceptanceBasis+(modelOnly?' Unique component and model element references reconciled in the demonstration data.':' Planned work reference: '+task.name+'.'),
     status,links:links('requirements')};
   if(!modelOnly)requirement.expected=closeDate;
   add('requirements',requirement);
   if(as.has(c.id)){
     const valid=historical&&modelOnly;
     add('assumptions',{id:ids.assumptions,project,title:label+' — '+(valid?'Model sample can be located from its stable reference':assume),
       basis:valid?'Demonstration model and component IDs reconcile; the centre and envelope are populated. This does not verify installation.':location+' '+task.name+' is the planned workface reference; detailed inspection evidence has not been independently verified.',
       owner,made:'2027-04-05',verify:valid?'2027-04-14':closeDate,status:valid?'Validated':'Open',
       ifwrong:valid?'Repair the model-to-component reference, leaving the parent asset and inspection history unchanged.':ifwrong+'. Keep the acceptance decision with the competent project reviewer.',
       links:links('assumptions')});
   }
   if(ri.has(c.id)){
     // Record qualitative, location-specific risk prompts rather than dozens of new
     // statistically independent schedule/cost inputs. For historical completed control
     // activities retire the construction-phase scenario; future condition review is separate.
     add('risks',{id:ids.risks,project,title:label+' — '+rtitle,
       cause:cause+'. '+location,effect:effect+'. No independent delay or monetary estimate has been made; area risk events remain the quantitative forecast basis.',
       owner,p:historical?1:2+hash(c.id+'-likelihood')%2,i:2+hash(c.id+'-impact')%2,cost:0,days:0,
       response:response+'. '+(historical?'Construction-phase exposure retired at controlling master activity completion; handover verification remains a separate requirement.':'Qualitative workface watch only; only quantify a distinct exposure after risk review.'),
       status:historical?'Closed':'Watch',trend:historical?'down':'flat',links:links('risks')});
   }
   if(de.has(c.id))add('decisions',{id:ids.decisions,project,title:label+' — '+decision,by:owner,on:'2027-04-'+String(10+hash(c.id+'-decision')%9).padStart(2,'0'),
      why:why+' '+(historical?'This is an indexing/inspection-scope decision, not a new construction completion certificate.':'This defines the verification index; it does not release work or approve geometry.'),links:links('decisions')});
 }
 return out;
}
