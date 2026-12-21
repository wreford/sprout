// Second-wave field corpus for the fictional Harbour Island. This is a
// deterministic sample of distinct workface observations and crew time across
// February–April 2027, not actual shifts, measured GPS, photographs, inspection
// certificates, or approval records.
import {geoOf} from '../../../engine/geo.js';
const P='harbour-island', today='2027-04-19', first='2027-02-15';
const tag='hi-field-next';
const pad=n=>String(n).padStart(3,'0');
const id=(kind,key,n)=>kind+'-'+tag+'-'+key+(n!==undefined?'-'+pad(n):'');
const unique=xs=>[...new Set(xs.filter(Boolean))];
const joined=xs=>unique(xs).join(', ');
const addDay=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const workdays=(start,end)=>{const out=[];for(let d=start;d<=end;d=addDay(d,1)){const weekday=new Date(d+'T00:00Z').getUTCDay();if(weekday>0&&weekday<6)out.push(d)}return out};
const calendar=workdays(first,today);
// Crew roles describe work actually associated with the master control. The
// accounting work package stays stable; time metadata identifies the active
// detailed planning task when a first-wave task window covers that date.
const crews=[
 ['casting','tunnel-casting','organization-22','installation-work-package-hi-tunnel-1.2.02','Dry-dock casting',[
  ['Casting foreman','Mould and reinforcement handoff','general-supervision'],['Carpentry lead hand','Mould panel sequence','general-safety'],['Form carpenter','Form panel preparation','general-training'],['Reinforcing lead','Cage location and embeds','general-meetings'],['Reinforcing worker','Cage assembly and tag reconciliation','general-safety'],['Concrete technician','Batch and pour record coordination','general-training'],['Field engineer','Casting interface drawing review','general-meetings'],['Material handler','Embed and form material movement','general-travel']]],
 ['tube-marine','tunnel-tube','organization-22','installation-work-package-hi-tunnel-1.2.02','Marine tube placement',[
  ['Marine foreman','Element sequence and access handoff','general-supervision'],['Survey lead','Joint station reference review','general-meetings'],['Rigging lead','Rigging equipment inventory and coordination','general-safety'],['Deckhand','Deck staging and material inventory','general-travel'],['Marine technician','Joint inspection document support','general-training'],['Survey technician','Survey mark reconciliation','general-meetings'],['Deckhand','Deck access and storage housekeeping','general-safety'],['Marine coordinator','Weather window and vessel coordination','general-travel']]],
 ['passage','tunnel-cross-passages','organization-22','installation-work-package-hi-tunnel-1.2.02','Cross-passage coordination',[
  ['Cross-passage foreman','Passage access and joint workface handoff','general-supervision'],['Mechanical lead','Joint interface and temporary service review','general-meetings'],['Mechanical technician','Interface tags and service material preparation','general-training'],['Concrete worker','Passage preparation and material staging','general-safety'],['Survey technician','Station identification and survey assistance','general-meetings'],['Quality technician','Joint dossier and reference reconciliation','general-training'],['Labourer','Access housekeeping and tools inventory','general-safety'],['Field coordinator','Drawing and disposition tracking','general-meetings']]],
 ['portal','tunnel-portal','organization-22','installation-work-package-hi-tunnel-2.1.01','Portal retaining wall',[
  ['Civil foreman','Portal workface and wall-lift coordination','general-supervision'],['Formwork lead','Panel staging and identification','general-safety'],['Form carpenter','Wall form preparation','general-training'],['Reinforcing worker','Retaining wall cage preparation','general-safety'],['Labourer','Wall materials and access housekeeping','general-travel'],['Survey technician','Retaining wall reference mark review','general-meetings'],['Quality technician','Pour inspection paperwork preparation','general-meetings'],['Material handler','Wall form accessory stock movement','general-travel']]],
 ['t2-form','t2-structure','organization-23','installation-work-package-hi-towers-2.1.02','T2 core formwork',[
  ['Core foreman','Core cycle and formwork handoffs','general-supervision'],['Formwork lead','Deck and shutter sequencing','general-safety'],['Form carpenter','Shutter preparation by core level','general-training'],['Form carpenter','Floor edge form preparation','general-safety'],['Labourer','Formwork accessory handling','general-travel'],['Field engineer','Outrigger drawing interface tracking','general-meetings'],['Survey technician','Core level reference marks','general-meetings'],['Stores worker','Formwork accessory inventory','general-travel']]],
 ['t2-rebar','t2-structure','organization-23','installation-work-package-hi-towers-2.1.02','T2 reinforcement',[
  ['Reinforcing foreman','Reinforcement cage sequence','general-supervision'],['Lead hand','Cage readiness and reinforcement tags','general-safety'],['Reinforcing worker','Core cage material preparation','general-training'],['Reinforcing worker','Floor mesh preparation','general-safety'],['Reinforcing worker','Embedded bar group coordination','general-meetings'],['Labourer','Reinforcement bundle sorting','general-travel'],['Quality technician','Bar delivery and inspection record support','general-meetings'],['Material handler','Rebar laydown control','general-travel']]],
 ['t3-core','t3-structure','organization-23','installation-work-package-hi-towers-2.2.01','T3 early core and slab',[
  ['Core foreman','Core and floor workface handoff','general-supervision'],['Lead hand','Form panel allocation','general-safety'],['Form carpenter','Core wall form preparation','general-training'],['Reinforcing worker','Core reinforcement material preparation','general-safety'],['Concrete worker','Concrete placement coordination support','general-meetings'],['Labourer','Core access and material staging','general-travel'],['Survey technician','Survey references by level','general-meetings'],['Quality technician','Inspection request tracking','general-training']]],
 ['rafts','rafts','organization-08','construction-work-package-hi-towers-1.1','Piled rafts',[
  ['Raft foreman','Raft zone and piling workface coordination','general-supervision'],['Piling lead','Pile group and delivery references','general-safety'],['Piling worker','Pile identification and handling support','general-training'],['Reinforcing worker','Starter bundle preparation','general-safety'],['Concrete worker','Raft material staging','general-meetings'],['Survey technician','Pile head and grid references','general-meetings'],['Quality technician','Starter group document reconciliation','general-training'],['Material handler','Raft bundle movements','general-travel']]],
 ['facade','t1-cladding','organization-23','construction-work-package-hi-towers-3.1','T1 curtain wall',[
  ['Façade foreman','Elevation and hoist sequence','general-supervision'],['Glazing lead','Panel location and delivery coordination','general-safety'],['Glazing worker','Panel hardware and tag preparation','general-training'],['Glazing worker','Panel protective materials and interface review','general-safety'],['Sealant worker','Weather seal preparation','general-training'],['Field engineer','Bracket and slab edge drawing interface review','general-meetings'],['Quality technician','Panel inspection record support','general-meetings'],['Material handler','Panel inventory and floor deliveries','general-travel']]],
 ['t1-finishes','t1-fitout','organization-hi-detail-004','construction-work-package-hi-towers-3.2','T1 suite fit-out',[
  ['Finishes foreman','Room sequence and trade handoff','general-supervision'],['Carpentry lead','Room-by-room hardware allocation','general-safety'],['Carpenter','Door and trim material preparation','general-training'],['Finisher','Surface protection and finish preparation','general-safety'],['Drywall worker','Partition and ceiling access preparation','general-training'],['Painter','Room protection and coating material preparation','general-meetings'],['Quality technician','Room punch and handoff record coordination','general-meetings'],['Material handler','Suite material allocation','general-travel']]],
 ['t1-services','t1-fitout','organization-04','construction-work-package-hi-towers-3.2','T1 service coordination',[
  ['Mechanical foreman','Riser and room service sequence','general-supervision'],['Mechanical lead','Pipe material and riser interface coordination','general-safety'],['Pipe worker','Riser material preparation','general-training'],['Electrical worker','Containment material staging','general-safety'],['Mechanical technician','Valve and accessory identification','general-training'],['Field engineer','Service access drawing coordination','general-meetings'],['Quality technician','Service record and tag reconciliation','general-meetings'],['Material handler','Service material deliveries','general-travel']]],
 ['t2-fitout','t2-finish','organization-04','construction-work-package-hi-towers-3.2','T2 early service fit-out',[
  ['Services foreman','Early fit-out workface planning','general-supervision'],['Mechanical lead','Service sleeve and drawing references','general-safety'],['Pipe worker','Service material preparation','general-training'],['Electrical worker','Cable tray hardware staging','general-safety'],['Finisher','Room identification and protection preparation','general-training'],['Field engineer','Transfer-beam interface coordination','general-meetings'],['Quality technician','Material certificate and request tracking','general-meetings'],['Material handler','Receiving and staged deliveries','general-travel']]],
 ['plant-civil','wwtp-build','organization-hi-detail-007','harbour-island-wastewater.1','Plant building civil work',[
  ['Civil foreman','Building workface and access coordination','general-supervision'],['Lead hand','Building finish materials and route planning','general-safety'],['Concrete worker','Civil surface preparation','general-training'],['Carpenter','Building envelope material preparation','general-safety'],['Labourer','Housekeeping and equipment access support','general-travel'],['Field engineer','Building/equipment interface review','general-meetings'],['Quality technician','Civil inspection request tracking','general-meetings'],['Material handler','Plant building material movement','general-travel']]],
 ['membrane','wwtp-membranes','organization-04','harbour-island-wastewater.1','Plant membrane equipment',[
  ['Mechanical foreman','Equipment zone and cassette sequencing','general-supervision'],['Mechanical lead','Support frame and equipment material coordination','general-safety'],['Mechanical technician','Rail and cassette receiving support','general-training'],['Pipe worker','Mechanical accessories preparation','general-safety'],['Millwright','Frame components and tag reconciliation','general-training'],['Field engineer','Equipment access and drawing review','general-meetings'],['Quality technician','Equipment certificate tracking','general-meetings'],['Material handler','Cassette staging and inventory','general-travel']]],
 ['solar-pile','solar-piles','organization-hi-detail-010','harbour-island-renewables.1','Solar foundation staging',[
  ['Civil foreman','Zone and pile workface sequence','general-supervision'],['Piling lead','Pile ID and delivery reconciliation','general-safety'],['Piling worker','Support pile material preparation','general-training'],['Piling worker','Pile cap and accessory inventory','general-safety'],['Labourer','Row access and material staging','general-travel'],['Survey technician','Row marker and set-out review','general-meetings'],['Quality technician','Support delivery records','general-meetings'],['Material handler','Pile staging and protective packaging','general-travel']]],
 ['solar-rack','solar-rows','organization-hi-detail-013','harbour-island-renewables.1','Solar rack and module staging',[
  ['Racking foreman','Row and bank installation sequencing','general-supervision'],['Steel lead','Rail and support material allocation','general-safety'],['Steel worker','Rail preparation and tags','general-training'],['Steel worker','Rack accessory preparation','general-safety'],['Electrical technician','Module interface material preparation','general-training'],['Survey technician','Row and bank reference check support','general-meetings'],['Quality technician','Rail and fastener record tracking','general-meetings'],['Material handler','Rail and module packaging reconciliation','general-travel']]],
 ['fender','pier-fenders','organization-24','harbour-island-terminal.1','Ferry pier fenders',[
  ['Marine foreman','Berth workface and fender sequencing','general-supervision'],['Marine lead','Fender material and identification','general-safety'],['Marine technician','Fender hardware preparation','general-training'],['Rigging worker','Material handling inventory','general-safety'],['Deckhand','Deck material staging','general-travel'],['Survey technician','Berth position references','general-meetings'],['Quality technician','Fender inspection packet tracking','general-meetings'],['Material handler','Fender and bolt package delivery','general-travel']]],
 ['terminal','terminal-building','organization-hi-detail-016','harbour-island-terminal.2','Terminal internal fit-out',[
  ['Building foreman','Terminal room and operator interface sequence','general-supervision'],['Carpentry lead','Room hardware and fixture allocation','general-safety'],['Carpenter','Trim and fixture material preparation','general-training'],['Electrical worker','Passenger information service materials','general-safety'],['Finisher','Public hall protection and finish preparation','general-training'],['Field engineer','Operator fit-out interface review','general-meetings'],['Quality technician','Room punch coordination','general-meetings'],['Material handler','Room-specific material deliveries','general-travel']]],
 ['monitor','reclaim-settlement','organization-hi-detail-019','harbour-island-reclamation.3','Settlement and waterfront monitoring',[
  ['Monitoring foreman','Survey route and monitoring access planning','general-supervision'],['Survey lead','Benchmark and station identification review','general-safety'],['Survey technician','Station reading coordination','general-training'],['Survey technician','Marker protection and route inventory','general-meetings'],['Environmental technician','Waterfront observation coordination','general-training'],['Civil worker','Monitoring station access maintenance','general-safety'],['Quality technician','Reading series and record reconciliation','general-meetings'],['Labourer','Route and station housekeeping','general-travel']]],
 ['offices','quay-pad','organization-hi-detail-001','installation-work-package-hi-general-1.1.01','Site office pad and approach',[
  ['Site establishment foreman','Pad and module receiving coordination','general-supervision'],['Civil lead','Pad and access material preparation','general-safety'],['Civil worker','Pad marking and surface material preparation','general-training'],['Labourer','Access mat inventory and staging','general-travel'],['Survey technician','Pad reference mark coordination','general-meetings'],['Material handler','Temporary access and cribbing stock','general-travel'],['Quality technician','Pad inspection request preparation','general-meetings'],['Logistics worker','Module delivery approach planning','general-safety']]]
];
const given=['Amara','Ethan','Inaya','Luca','Nadia','Gabriel','Leila','Mateo','Sana','Noah','Priya','Jonah','Mina','Elijah','Alina','Daniel','Yasmin','Hugo','Tariq','Clara','Rafael','Amina','Felix','Nora','Sofia','Malik','Eva','Ibrahim','Mara','Dario','Zoe','Arjun'];
const family=['Bennett','Kovalenko','Hayashi','Mensah','Navarro','Martin','Singh','Meyer','Rossi','Chow','Dubois','Khan','Rodrigues','Park','Alvarez','Diallo','Wilson','Haddad','Fischer','Nguyen','Cruz','Demir','Mendes','Okoro','Hansen','Tan','Osei','Morin','Silva','Sato','Duarte','Kaur','Leblanc','Dunn','Rahman','Mason','Lavoie','Ishikawa','Akande','Cote','Chen','Becker','Santos','Kumar','Reyes','Mori'];
// Family-specific repeatable inspection items. A project with hundreds of
// numbered physical assets does repeat checks, but the source object, crew,
// day, finding, follow-up and register disposition are distinct.
const families={
 shell:{trade:'Marine',topics:[
  ['Joint station witness label difficult to read','Replace the witness label and reconcile the station reference'],
  ['Temporary inspection sleeve lacks a current drawing index','Refresh the controlled drawing index at the inspection station'],
  ['Deck inspection marker protection loose','Restore marker protection and record its condition'],
  ['Element interface board has a superseded station alias','Reconcile the board alias with survey references'],
  ['Surface reference sheet missing the survey point description','Add the missing descriptor to the survey reference sheet']],watch:['Loose temporary packaging beside deck inspection route','Unsecured tag line at storage edge','Inspection-access identifier not visible from the approach','Temporary service route marker missing from the deck board']},
 joint:{trade:'Marine',topics:[
  ['Joint witness reference tape weathered','Renew witness reference tape and reconcile the inspection index'],
  ['Inspection-package joint identifier differs from board','Review joint identifiers against the record index'],
  ['Joint protection inspection sheet missing location reference','Add the location reference before reviewing protection'],
  ['Temporary survey marker label partly obscured','Restore marker legibility and check the drawing index'],
  ['Station numbering sheet has an unconfirmed alias','Confirm alias in the joint survey record']],watch:['Temporary hose crosses the indicated inspection approach','Loose inspection sleeve beside the route','Access marker partly obscured near the joint reference']},
 portal:{trade:'Concrete',topics:[
  ['Retaining wall form reference tag torn','Replace tag and reconcile formwork inspection request'],
  ['Wall-lift drawing reference not legible at workface','Refresh the controlled drawing reference at the workface'],
  ['Temporary protection label missing at wall access','Reinstate label and document the access observation'],
  ['Pour-reference board has an old revision identifier','Verify current revision and replace the board copy'],
  ['Survey witness mark partly hidden by staged materials','Restore access to the mark and review staging arrangement']],watch:['Loose form accessory package at access corner','Pedestrian route marker obscured by material staging','Temporary drawing sleeve loose beside workface access']},
 slab:{trade:'Concrete',topics:[
  ['Slab inspection reference label faded at the workface','Restore level and grid reference on the inspection board'],
  ['Edge detail field worksheet lacks a drawing revision','Link the current edge detail revision to the worksheet'],
  ['Embedded interface identifier missing from field mark-up','Reconcile embedded interface identifiers with the current drawing'],
  ['Survey reference mark obscured during staging','Protect the marker and update the workface route'],
  ['Level handoff checklist contains an incomplete location field','Complete location references before the next handoff review']],watch:['Temporary material protection loose beside designated access','Workface housekeeping observation at the edge route','Opening identification sign not visible from the approach','Staged accessory crate encroaches on the marked route']},
 core:{trade:'Concrete',topics:[
  ['Core-zone wall identifier not shown on temporary sheet','Reconcile core-zone identifiers on the controlled sheet'],
  ['Temporary inspection request lacks level-reference field','Complete the level reference before requesting review'],
  ['Core access marker requires updated workface reference','Replace the marker with the current location reference'],
  ['Formwork sequence board and survey alias differ','Reconcile survey alias with the sequence board'],
  ['Vertical service interface marker not legible','Update service interface marking and request review']],watch:['Loose accessory packaging beside core access','Inspection access sign partly hidden by a stored panel','Temporary housekeeping marker missing at core route']},
 facade:{trade:'Glazing',topics:[
  ['Panel zone label partially covered by transport protection','Relabel matched panel zone on its receiving sheet'],
  ['Sill drainage review sheet lacks bay location','Add bay location before reviewing the interface'],
  ['Bracket drawing revision missing from workface board','Refresh the controlled bracket revision for the zone'],
  ['Mullion cap material package has unclear zone reference','Reconcile zone allocation against the receiving manifest'],
  ['Panel protective material requires review before handoff','Review transport protection and capture the workface condition']],watch:['Loose protective wrap beside façade access gate','Panel accessory package not identified at staging','Temporary route sign obscured at panel staging corner']},
 tank:{trade:'Mechanical',topics:[
  ['Equipment-zone receiving record missing destination reference','Add equipment zone destination to the receiving record'],
  ['Temporary service identifier not legible near equipment zone','Replace identifier and reconcile the service schedule'],
  ['Access review worksheet omits maintenance envelope reference','Review maintenance access envelope against the current layout'],
  ['Rail or support packing label has unconfirmed equipment zone','Confirm packing destination with the equipment schedule'],
  ['Equipment interface document set lacks its revision index','Attach revision index prior to the equipment review']],watch:['Loose packing band in equipment access area','Temporary service route marker not visible near gallery access','Unidentified accessory package in designated walkway']},
 solar:{trade:'Steel',topics:[
  ['Row-bank layout reference difficult to read on temporary marker','Renew row-bank marking and reconcile survey references'],
  ['Rack hardware package missing destination bank reference','Add destination bank to the receiving and staging record'],
  ['Support identifier on workface sheet differs from row marker','Reconcile row-bank identifier before reviewing installation'],
  ['Row marker protection shifted during material staging','Restore marker protection and record position reference'],
  ['Rail or module staging worksheet lacks bank ID','Complete the bank ID in the material sequence sheet']],watch:['Loose packaging beside row-bank service route','Survey marker guard partly hidden by staged material','Temporary route marker displaced near array access']},
 pier:{trade:'Marine',topics:[
  ['Deck or pile-bent identifier weathered at berth location','Replace berth reference identification and cross-check the plan'],
  ['Berth inspection worksheet omits deck-bay reference','Complete the deck-bay reference before the next check'],
  ['Fender drawing index not legible on workface board','Refresh the current drawing index for the berth'],
  ['Temporary berth access reference sign faded','Restore sign identification for the approach route'],
  ['Marine accessory receiving label missing berth allocation','Reconcile berth allocation on the receiving note']],watch:['Loose rope storage marker near deck access','Light packaging gathered at berth approach','Pedestrian route indicator obscured near temporary berth staging']},
 terminal:{trade:'Finishes',topics:[
  ['Room asset destination label missing from delivery package','Reconcile room allocation and receiving record'],
  ['Operator interface review sheet lacks current room identifier','Complete room reference before reviewing operator layout'],
  ['Temporary protection package not marked for destination area','Identify protection material by terminal area'],
  ['Access-panel worksheet has incomplete room reference','Reconcile room and service reference on the inspection sheet'],
  ['Fixture or hardware schedule reference not legible at staging','Refresh the schedule reference for the room review']],watch:['Packaging encroaches onto the marked terminal route','Temporary direction marker obscured near operator access','Loose protective material reported at public-area workface']},
 survey:{trade:'Civil',topics:[
  ['Survey station protection marker faded after winter exposure','Restore durable station identification before next survey review'],
  ['Monitoring access sketch has obsolete station alias','Reconcile alias with the monitoring register'],
  ['Temporary route reference obscured by housekeeping material','Restore clear access to the monitoring reference'],
  ['Benchmark protection sleeve requires visual maintenance review','Record sleeve condition and request maintenance follow-up'],
  ['Survey route check sheet lacks a station description','Complete the station descriptor in monitoring route record']],watch:['Loose debris observed beside monitoring route','Station approach marker not visible from designated path','Temporary storage material found near monitoring reference']},
 outfall:{trade:'Marine',topics:[
  ['Outfall reach reference label not legible on monitoring sheet','Refresh reach reference before the monitoring review'],
  ['Outfall survey record lacks its reference location description','Complete the reach position description in the monitoring register'],
  ['Maintenance access review sketch omits monitoring point ID','Add the monitoring reference to the access review'],
  ['Temporary inspection board uses unconfirmed reach alias','Reconcile reach aliases with asset identification'],
  ['Monitoring reference protection requires condition review','Request condition review of the monitoring reference']],watch:['Monitoring route reference obscured from shore approach','Temporary survey equipment placed in access strip','Inspection record location identifier missing']},
 breakwater:{trade:'Marine',topics:[
  ['Breakwater reach marker identification weathered','Renew reach marker identification in monitoring register'],
  ['Survey review worksheet missing reach location description','Complete reach location description before monitoring review'],
  ['Access planning sketch lacks its current reach identifier','Update reach identifier on access planning sketch'],
  ['Temporary inspection board uses an unconfirmed reach alias','Reconcile the reach alias with monitoring records'],
  ['Monitoring point protection condition requires review','Request documented condition review of monitoring point']],watch:['Loose debris observed at designated monitoring approach','Temporary reference marker obscured along reach','Access label difficult to read from shore approach']}
};
// Physical punch items are intentionally distinct from their document-review
// context: they concern protection, labels, debris or fit-out features, not
// unsupported claims that a structural or safety inspection passed.
const physical={
 shell:[['Witness marker guard cover split','Replace the guard cover'],['Temporary reference board sleeve torn','Renew the board sleeve'],['Inspection station identifier plate weathered','Replace the station identifier plate'],['Loose protective strip at the accessible inspection reference','Restore the protective strip']],
 joint:[['Joint identifier protection tape lifted','Restore identifier protection tape'],['Inspection index sleeve damaged','Replace the damaged sleeve'],['Witness marker shield displaced','Reinstate marker shield'],['Reference plate label weathered','Renew the reference plate label']],
 portal:[['Form accessory protective cap damaged','Replace damaged protective cap'],['Temporary location plate loose on the board','Reattach the location plate'],['Form panel reference cover split','Renew the reference cover'],['Loose wrapping at the workface boundary','Remove loose wrapping and report condition']],
 slab:[['Temporary grid reference shield damaged','Replace grid reference shield'],['Protective wrap remains at staged interface','Review and remove unneeded protective wrap'],['Temporary level identifier plate legibility degraded','Replace the level identifier plate'],['Survey marker protector detached','Restore marker protector']],
 core:[['Temporary core route label torn','Renew core route label'],['Form accessory protection damaged','Replace damaged accessory protection'],['Core inspection board cover cracked','Replace board cover'],['Service interface temporary cap identification missing','Restore temporary cap identification']],
 facade:[['Panel transit corner guard damaged in staging','Replace damaged transit guard'],['Mullion hardware destination tag detached','Restore hardware destination tag'],['Temporary protective sheet torn at allocated bay','Replace torn protection'],['Sill accessory package identifier missing','Reinstate package identifier']],
 tank:[['Equipment receiving tray tag detached','Restore receiving tray tag'],['Protective transit cap on accessory damaged','Replace protective transit cap'],['Temporary access reference board sleeve torn','Renew reference sleeve'],['Rail or service component packaging band loose','Remove loose band and review packing condition']],
 solar:[['Row-bank survey marker protector split','Replace marker protector'],['Staged rail package destination tag detached','Reconcile and reattach destination tag'],['Temporary location stake label faded','Renew location stake label'],['Loose transit wrap at allocated row-bank workface','Remove loose wrap and update receiving note']],
 pier:[['Berth reference plate label weathered','Renew the berth-reference plate label'],['Fender accessory destination tag loose','Reattach destination tag'],['Temporary deck access sign cover damaged','Renew the sign cover'],['Loose protective sleeve at marine accessory staging','Remove loose packaging and record condition']],
 terminal:[['Room-specific hardware kit label detached','Reattach room hardware kit label'],['Door protection sheet torn at allocated area','Replace torn door protection'],['Temporary room direction sign damaged','Renew temporary direction sign'],['Fixture accessory packaging open in staging','Review packaging and reconcile received kit']],
 survey:[['Monitoring station guard label weathered','Renew station guard label'],['Temporary survey stake protection cap cracked','Replace stake protection cap'],['Access marker reflector missing','Replace marker reflector'],['Loose debris beside monitoring reference','Remove debris and record follow-up']],
 outfall:[['Monitoring reach reference marker label faded','Renew reach marker label'],['Temporary inspection reference sleeve torn','Replace inspection-reference sleeve'],['Surface reference protection cap damaged','Renew reference protection cap'],['Shore-access reference sign weathered','Replace weathered sign']],
 breakwater:[['Reach marker guard identification degraded','Renew reach-marker guard identification'],['Monitoring access marker reflector missing','Replace marker reflector'],['Temporary inspection board protective cover split','Renew protective cover'],['Loose debris reported at monitoring approach','Remove debris and document follow-up']]
};

function familyOf(c){
 const p=c.part.toLowerCase(),a=c.activity;
 if(a==='activity-hi-tunnel-tube')return p.includes('joint')?'joint':'shell';
 if(a==='activity-hi-tunnel-portal')return 'portal';
 if(a==='activity-hi-t1-cladding'||a==='activity-hi-t2-finish')return 'facade';
 if(a.endsWith('-structure'))return p.includes('slab')?'slab':'core';
 if(a.includes('wwtp'))return 'tank';
 if(a.includes('solar'))return 'solar';
 if(a==='activity-hi-piers'||a==='activity-hi-pier-fenders')return 'pier';
 if(a==='activity-hi-terminal-building')return 'terminal';
 if(a==='activity-hi-outfall')return 'outfall';
 if(a==='activity-hi-breakwater')return 'breakwater';
 return 'survey';
}
const selected=new Set(['tunnel-tube','tunnel-portal','t1-cladding','t1-structure','t2-structure','t3-structure','t2-finish','wwtp-build','wwtp-membranes','wwtp-electrical','solar-rows','piers','pier-fenders','terminal-building','reclaim-fill','seawall','outfall','breakwater'].map(x=>'activity-hi-'+x));
function eligible(c){
 if(!c.detailOf||!selected.has(c.activity))return false;
 const a=c.activity,p=c.part;
 if(a.endsWith('tunnel-tube')&&Number(/(?:tube|joint) (\d+)/i.exec(p)?.[1]||0)>14)return false;
 if(a.endsWith('t2-structure')&&(Number(/Level (\d+)/.exec(p)?.[1]||0)>38||p.includes('Crown')))return false;
 if(a.endsWith('t3-structure')&&(Number(/Level (\d+)/.exec(p)?.[1]||0)>12||p.includes('Crown')))return false;
 return true;
}
const observationControl=(c)=>{
 const a=c.activity;
 if(['activity-hi-seawall','activity-hi-reclaim-fill','activity-hi-outfall'].includes(a))return 'activity-hi-reclaim-settlement';
 if(['activity-hi-breakwater','activity-hi-piers'].includes(a))return 'activity-hi-pier-fenders';
 if(a==='activity-hi-t1-structure')return 'activity-hi-t1-fitout';
 return a;
};
const activeCrewByControl={
 'tunnel-tube':'tube-marine','tunnel-portal':'portal','t1-cladding':'facade','t1-fitout':'t1-finishes','t2-structure':'t2-form','t3-structure':'t3-core','t2-finish':'t2-fitout','wwtp-build':'plant-civil','wwtp-membranes':'membrane','wwtp-electrical':'plant-civil','solar-rows':'solar-rack','pier-fenders':'fender','terminal-building':'terminal','reclaim-settlement':'monitor'
};
const abbreviate=c=>c.part.replace(/^([^·]+) · /,'$1 / ');
const generalPurpose={'general-supervision':'Workface supervision and handoff','general-safety':'Toolbox discussion and access review','general-meetings':'Coordination and constraint review','general-travel':'Site transfer and equipment logistics','general-training':'Task orientation and procedure briefing'};
export function expandFieldNext(db){
 const out={contacts:[],time:[], 'field-reports':[],actions:[],punch:[],safety:[],meetings:[]};
 const acts=new Map(db.activities.map(a=>[a.id,a])),ws=new Map(db.wbs.map(w=>[w.id,w])),orgs=new Set(db.orgs.map(o=>o.id)),already=new Set(db.contacts.map(c=>c.name));
 const anchor=db['model-sites'].find(s=>s.project===P);
 if(!anchor)throw Error('Missing wave-one model anchor');
 const work=new Map();for(const w of db.wbs)if(w.planningDetail&&w.control&&w.start&&w.finish)(work.get(w.control)||work.set(w.control,[]).get(w.control)).push(w);
 // Prefer a child task over a higher-level planning grouping on the day; both
 // are stored planning windows, not proof of actual task completion.
 const detailAt=(activity,date)=>(work.get(activity)||[]).filter(w=>w.start<=date&&w.finish>=date).sort((a,b)=>a.id.length===b.id.length?((a.detailDays||999)-(b.detailDays||999)):b.id.length-a.id.length)[0];
 const byCrew=new Map();
 for(const [j,[key,activity,org,scope,title,roles]] of crews.entries()){
  const a=acts.get('activity-hi-'+activity);
  if(!a||!ws.has(scope)||!orgs.has(org))throw Error('Missing crew context '+key);
  const people=roles.map(([role,task,code],k)=>{
   const i=j*roles.length+k, personId='contact-hi-field-crew-'+pad(i+1);
   let offset=0,name;
   do{name=given[(i+offset)%given.length]+' '+family[(j+7*k+Math.floor(i/given.length)*3+offset)%family.length];offset++}while(already.has(name));
   already.add(name);
   const contact={id:personId,name,org,role:role+' · '+title+' (fictional crew)',email:'crew-'+pad(i+1)+'@example.invalid',phone:'',last:today};
   out.contacts.push(contact);return {...contact,task,code};
  });
  byCrew.set(key,{key,title,scope,activity:a.id,people,lead:people[0].name});
  const start=a.start>first?a.start:first,end=a.finish<today?a.finish:today,days=workdays(start,end).slice(-30);
  for(const [k,person] of people.entries())for(const [di,date] of days.entries()){
   // Explicit daily allocation, no double booking; role-sensitive briefings
   // and separate general scope. Shift crew names are deliberately unique.
   const primary=6+((j+k+di)%5)*.25,secondary=1.0+((2*j+k+di)%4)*.25;
   const detail=detailAt(a.id,date), root=id('time',key,k+1)+'-'+date;
   const notes=person.task+(detail?' · '+detail.name:' · '+a.name);
   const phase=['day-shift preparation','day-shift workface support','day-shift material coordination','day-shift follow-up'][(k+di)%4];
   const state=di===days.length-1&&date===today?'Draft':'Submitted';
   out.time.push({id:root+'-work',project:P,person:person.name,scope,date,hours:primary,note:notes+' · '+phase,status:state,crew:key,shift:'Day',activity:a.id,workDetail:detail?.id||'',links:joined([a.id,scope,detail?.id])});
   out.time.push({id:root+'-general',project:P,person:person.name,scope:person.code,date,hours:secondary,note:generalPurpose[person.code]+' · '+['daily handoff','workface preparation','crew coordination','field issue review'][(j+k+di)%4],status:state,crew:key,shift:'Day',activity:a.id,workDetail:detail?.id||'',links:joined([a.id,scope,detail?.id])});
  }
 }
 const modelBy=new Map(db['model-elements'].map(e=>[e.id,e]));
 const components=db.components.filter(eligible);
 const reportRef=new Map();
 for(const [i,c] of components.entries()){
  const family=familyOf(c),cfg=families[family],e=modelBy.get(c.modelElement);
  if(!e||!e.shapes?.length)throw Error('Missing model detail for '+c.id);
  // Each observation uses a representative point of the actual detail solid.
  // For immersed/underwater assets, it is an illustrative surface reference.
  const shape=e.shapes[0],point=Array.isArray(shape)?[(shape[0]+shape[1])/2,(shape[2]+shape[3])/2]:[(shape.from[0]+shape.to[0])/2,(shape.from[1]+shape.to[1])/2];
  const [lat,lon]=geoOf(anchor,point[0]*1000,-point[1]*1000), control=observationControl(c), crew=byCrew.get(activeCrewByControl[control.replace('activity-hi-','')]);
  if(!crew)throw Error('Missing observation crew '+control);
  const dates=calendar.filter(d=>d>=acts.get(control).start&&d<=addDay(today,-5));if(!dates.length)throw Error('No review date for '+c.id);
  const day=dates[Math.floor(i*7/3)%dates.length], follow=addDay(day,3+(i%3)), t1=day+'T08:'+String(10+(i%45)).padStart(2,'0')+':00Z',t2=follow+'T13:'+String(10+(i*3%45)).padStart(2,'0')+':00Z';
  const worker=crew.people[(i%7)+1].name, key=c.id.replace(/^component-hi-/,'');
  const location=abbreviate(c), level=/Level (\d+)/i.exec(c.part)?.[1], levelLabel=level?'Level '+level:family==='pier'||family==='shell'||family==='joint'?'Deck reference':'Ground / model area';
  const [documentFinding,documentRemedy]=cfg.topics[i%cfg.topics.length], [finding,remedy]=physical[family][Math.floor(i/3)%physical[family].length], watch=cfg.watch[(i*3+1)%cfg.watch.length];
  const reviewType=i%4===0?'inspection':i%4===1?'as-found':'deficiency';
  const r1=id(reviewType,key,1), r2=id(i%2===0?'hazard':'as-found',key,2), punchId=id('punch',key),action=id('action',key),safetyId=id('safety',key);
  const links=[c.id,c.activity,c.wbs,...(control===c.activity?[]:[control]),detailAt(control,day)?.id];
  const mediaNote='Fictional model-located observation; not measured GPS, no photo, and no independent acceptance or work release.'+(['shell','joint','outfall'].includes(family)?' Position is a surface reference above the asset.':'');
  const makeReport=(rid,type,title,at,by,fields,refs)=>({id:rid,type,title,project:P,at,level:levelLabel,location,by,fix:{latitude:+lat.toFixed(7),longitude:+lon.toFixed(7),accuracy:6+i%7,altitude:null,heading:null,time:at,source:'synthetic-model-coordinate'},photo:null,about:[{model:anchor.model,element:e.element,elementId:e.id,how:'fictional model-anchored observation'}],fields,notes:mediaNote+(rid===r1?' Document reference observation: '+documentFinding+'. '+documentRemedy+'.':'')+' The location is the model workface reference, not proof that the represented asset is installed.',links:joined(refs)});
  const fields=reviewType==='inspection'?{item:finding,inspector:'',result:''}:reviewType==='rfi'?{question:finding,discipline:cfg.trade==='Glazing'?'Envelope':cfg.trade==='Steel'?'Structural':cfg.trade==='Civil'?'Civil':cfg.trade==='Mechanical'?'Mechanical':'Other',location,neededBy:''}:{description:finding,location,trade:cfg.trade};
  out['field-reports'].push(makeReport(r1,reviewType,location+': '+finding,t1,worker,fields,[...links,punchId,action]));
  // Follow-up observations focus on route/staging, never assert a safe result.
  const watchTitle=location+': '+watch, safetyType=i%2===0?'hazard':'as-found';
  out['field-reports'].push(makeReport(r2,safetyType,watchTitle,t2,crew.lead,safetyType==='hazard'?{what:watch,location,severity:'',madeSafe:'',whoTold:''}:{description:watch,location},[...links,r1,safetyId]));
  out.safety.push({id:safetyId,project:P,title:watchTitle,kind:'Observation',on:follow,by:crew.lead,status:'Open',links:joined([r2,c.id,control,c.wbs])});
  out.punch.push({id:punchId,project:P,title:location+': '+finding,location,level:levelLabel,area:e.detailGroup||c.detailGroup||location,trade:cfg.trade,raised:day,due:addDay(day,10+i%6),status:i%5===0&&day<'2027-03-20'?'Done':'Open',links:joined([r1,c.id,control,c.wbs,action])});
  // Administrative follow-up may be recorded as done on some historic examples;
  // the punch/field/safety records remain independent and no safety release
  // is inferred from this illustrative administrative action.
  out.actions.push({id:action,project:P,title:location+': '+remedy,owner:crew.lead,due:addDay(day,8+i%5),status:i%4===0&&day<'2027-03-22'?'Done':'Open',from:r1,links:joined([r1,punchId,c.id,control,c.wbs])});
  const existing=reportRef.get(crew.key)||[];existing.push({r1,r2,punchId,safetyId,action,date:day,location});reportRef.set(crew.key,existing);
 }
 // Crew weekly coordination reviews across the six active work weeks are
 // linked to actual observations where available, with separate administrative
 // actions. This is a planning meeting, not a regulatory release.
 const weeks=['2027-03-08','2027-03-15','2027-03-22','2027-03-29','2027-04-05','2027-04-12'];
 const weeklyTopics=[
  ['Check outstanding workface reference identifiers','Reconcile the workface reference register before the next coordination review.'],
  ['Review upcoming access windows and material staging','Confirm the next delivery sequence and update the route review notes.'],
  ['Review field observation and inspection requests','Reconcile open observation references with the owning register.'],
  ['Review drawing references and trade handoffs','Confirm outstanding drawing-reference requests at the trade interface.'],
  ['Review next-week constraints and room or workface readiness','Update the planning lookahead with documented unresolved constraints.'],
  ['Review outstanding actions ahead of the next work period','Assign follow-up for open register items and report status at next review.']
 ];
 const rounds=[
  'Material packaging and temporary storage observation','Workface location and route marker observation','Toolbox follow-up on access arrangement','Housekeeping review at designated staging location','Temporary drawing-board condition observation','Review of pedestrian route identification'
 ];
 for(const [j,crew] of [...byCrew.values()].entries())for(const [k,on] of weeks.entries()){
  const a=acts.get(crew.activity);if(on<a.start||on>a.finish)continue;
  const [topic,request]=weeklyTopics[k],key=crew.key+'-w'+(k+1), meeting=id('meeting',key),action=id('action',key);
  const refs=(reportRef.get(crew.key)||[]).filter(r=>r.date<=on).slice(-3);
  const detail=detailAt(crew.activity,on), linked=[crew.activity,crew.scope,detail?.id,...refs.map(r=>r.r1)];
  out.meetings.push({id:meeting,project:P,title:crew.title+' · week of '+on+' coordination review',kind:'Planning',on,chair:crew.lead,attendees:joined([crew.lead,crew.people[1].name,crew.people[6].name]),status:'Issued',items:[['Info',topic,joined(linked)],['Action',request,action],...refs.map(r=>['Info','Review observation at '+r.location,r.r1])]});
  out.actions.push({id:action,project:P,title:crew.title+' · '+request,owner:crew.lead,due:addDay(on,7),status:k<3&&j%2===0?'Done':'Open',from:meeting,links:joined([meeting,...linked])});
  const label=rounds[k],sid=id('safety',key);
  out.safety.push({id:sid,project:P,title:crew.title+' · '+label,kind:'Observation',on,by:crew.people[(k%5)+1].name,status:'Open',links:joined([crew.activity,crew.scope,detail?.id,meeting,...refs.map(r=>r.safetyId)])});
 }
 return out;
}
