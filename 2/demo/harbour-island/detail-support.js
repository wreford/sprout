// Harbour Island: illustrative support and logistics records for the fictional
// project, not market quotations, contracts, real suppliers or approved lifts.
// Each line has a distinct scope/family; quantities and costs are not added to
// the project budget. Existing records remain unchanged.
const P="harbour-island";
const areas=[
 ["reclamation","Ines Okafor","marine foundations","activity-hi-reclaim-fill",["Bathymetric survey","Marine geotechnical lab","Revetment quality assurance"]],
 ["tunnel","Tomas Lindqvist","shore tunnel and portal","activity-hi-tunnel-portal",["Immersed-tube joint supplier","Waterproofing specialist","Tunnel ventilation commissioning"]],
 ["towers","Aisha Benali","vertical construction","activity-hi-t2-structure",["Jump-form supplier","Curtain-wall testing lab","Lift systems specialist"]],
 ["wastewater","Rohan Mehta","wastewater and outfall","activity-hi-tunnel-cross-passages",["Membrane process supplier","Outfall inspection team","Instrumentation calibration lab"]],
 ["energy","Claire Dubois","district energy and gas","activity-hi-tunnel-open",["Heat pump application engineer","Pipe spool fabricator","Pressure test support"]],
 ["renewables","Jonas Weber","solar and grid","activity-hi-reclaim-handover",["PV module supplier","Protection relay specialist","Electrical testing lab"]],
 ["terminal","Maya Chen","marine terminal","activity-hi-reclaim-closeout",["Ferry berth equipment supplier","Marine accessibility consultant","Passenger systems integrator"]],
 ["airfield","Owen Kavanagh","airfield and helipad","activity-hi-reclaim-handover",["Airfield lighting supplier","Pavement survey consultant","Aerodrome operations planner"]],
 ["general","Marc Tremblay","site logistics and services","activity-hi-site-offices",["Temporary works designer","Site welfare services","Traffic and delivery coordinator"]],
];
const firmRoots=["Silver Quay","Red Cedar","Moraine Point","Hollow Shore","Harbour Ash","Blue Fen","Tern Ridge","Fernwater","Granite Cove","Breakwater North","Willow Quay","Twin Shoal","Harbour Alder","Slate Narrows","Otter Creek","North Lantern","Larkspur Bay","Birch Current","Juniper Point","Cove Atlas","Sable Reach","Sandbar Works","Alpine Marsh","Foxtail Shore","Stone Heron","Greybank","Winter Quay"];
const first=["Nora","Elias","Anika","Mateo","Leila","Hugo","Minh","Sofia","Imani","Luca","Amara","Ravi","Nina","Jules","Farid","Eva","Kaito","Amina"];
const last=["Mercier","Rahman","Park","Nguyen","Garcia","Brunet","Kellner","Okafor","Desai","Bennett","Novak","El-Sayed","Chen","Silva","Larsson","Khan","Dube","Rossi"];
const roles=["Package manager","Technical lead","Quality and delivery coordinator"];
const fmt=n=>String(n).padStart(3,"0");
const date=(month,day)=>`2027-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
const number=(n)=>Math.round(n*100)/100;
const validLink=(db,id)=>db.activities.some(a=>a.id===id);
function activityFor(db,area,fallback){
 const id=db.activities.find(a=>a.wbs?.includes(area)&&a.pct!==100)?.id;
 return id|| (validLink(db,fallback)?fallback:db.activities.find(a=>a.project===P)?.id);
}
const rateFamilies=[
 ["reclamation","Armour stone delivery","t",135,0.24],["reclamation","Geotextile placement","m²",28,0.42],["reclamation","Settlement plate installation","each",3600,0.48],
 ["reclamation","Bathymetric survey line","km",8200,0.62],["reclamation","Compacted granular subbase","m³",82,0.33],
 ["tunnel","Precast tube joint seal allowance","linear m",780,0.25],["tunnel","Cross-passage leak test mobilisation","test",18500,0.56],["tunnel","Portal wall reinforcement placement","t",3100,0.55],
 ["tunnel","Tunnel lighting support bracket","each",450,0.39],["tunnel","Utility gallery cable tray install","m",185,0.6],
 ["towers","Tower reinforcing steel placed","t",2850,0.48],["towers","Core wall formwork cycle","m²",155,0.65],["towers","Tower slab concrete placement","m³",340,0.35],
 ["towers","Curtain wall panel installed","m²",980,0.32],["towers","MEP riser support frame","each",1850,0.5],
 ["towers","Elevator shaft plumb survey","level",720,0.8],["towers","Mock-up façade air and water testing","test",28500,0.54],
 ["wastewater","Membrane skid installation allowance","each",88000,0.4],["wastewater","Process pipe installation","m",680,0.45],["wastewater","Clarifier basin lining","m²",160,0.55],
 ["wastewater","Outfall CCTV survey","m",125,0.7],["wastewater","Instrument loop verification","point",540,0.75],
 ["energy","Pre-insulated district energy pipe","m",940,0.45],["energy","Heat pump skid setting","each",22000,0.56],["energy","Isolation valve allowance","each",3800,0.25],
 ["energy","Pressure-test mobilisation","test",12500,0.68],["energy","Heat exchanger insulation","m²",210,0.55],
 ["renewables","Solar panel support system","row",18000,0.39],["renewables","PV cable trench install","m",315,0.5],["renewables","Inverter enclosure setting","each",9500,0.42],
 ["renewables","Grid cable termination","each",2100,0.63],["renewables","Electrical loop test","circuit",780,0.78],
 ["terminal","Pier pile cap precast concrete set","each",14500,0.55],["terminal","Passenger guardrail installed","m",320,0.4],["terminal","Fender panel replacement allowance","each",19200,0.45],
 ["terminal","Accessible boarding ramp set","each",28500,0.46],["terminal","Bollard pull test allowance","test",2400,0.6],
 ["airfield","Runway pavement placement","m²",110,0.32],["airfield","Airfield light base installed","each",1800,0.46],["airfield","Taxiway cable duct bank","m",290,0.43],
 ["airfield","Marking and signage allowance","m²",24,0.55],["airfield","Pavement friction test","run",6500,0.74],
 ["general","Pedestrian barriers installed","m",58,0.42],["general","Temporary power distribution panel","each",12500,0.32],["general","Truck staging marshal shift","shift",680,0.94],
 ["general","Temporary drainage inspection","visit",570,0.82],["general","Site welfare cleaning shift","shift",420,0.92],["general","Laydown ground protection mats","m²",76,0.38],
];
const families=[
// title, category, dimensions [mm], candidate spans, reference unit cost, hours
 ["Precast barrier","Site logistics",[1800,500,850],[1800,2400,3000,3600,4200],390,1.2],
 ["Temporary walkway panel","Access",[1500,1000,100],[1200,1500,1800,2400,3000],220,.7],
 ["Cable tray rack bay","Electrical",[1200,600,2200],[900,1200,1800,2400,3000],710,2.1],
 ["Duct enclosure allowance","Mechanical",[800,600,1000],[600,800,1000,1200,1500],540,1.8],
 ["Insulated pipe spool envelope","Mechanical",[3000,350,350],[1500,2400,3000,4500,6000],1480,2.6],
 ["Precast foundation block","Civil",[1200,1200,600],[900,1200,1500,1800,2100],920,2.4],
 ["Marine fender envelope","Marine",[1000,600,800],[900,1000,1200,1500,1800],4300,3.4],
 ["Curtain wall panel envelope","Towers",[1500,180,3600],[1000,1200,1500,1800,2100],1550,2.5],
 ["Roof support grillage envelope","Structural",[1800,1200,300],[1200,1500,1800,2400,3000],880,2.8],
 ["Service trench cover panel","Utilities",[1200,800,180],[600,900,1200,1500,1800],390,1.0],
 ["Solar support table envelope","Electrical",[2400,1400,1100],[1200,1800,2400,3000,3600],680,2.0],
 ["Weather enclosure screen","Site logistics",[2400,100,2200],[1200,1800,2400,3000,3600],280,1.2],
 ["Laydown mat","Civil",[3000,1500,150],[1500,2400,3000,4500,6000],390,0.8],
 ["Access landing frame","Access",[1500,1200,220],[900,1200,1500,1800,2400],520,1.1],
];
export function expandSupport(db){
 const out={orgs:[],contacts:[],interactions:[],standards:[],factors:[],library:[],fleet:[],laydown:[]};
 const areaMap=new Map(areas.map(a=>[a[0],a]));
 areas.forEach(([area,owner,scope,fallback,specialists],i)=>{
  const task=activityFor(db,area,fallback),where='harbour-island-'+area;
  specialists.forEach((specialty,j)=>{
    const n=i*3+j,org='organization-hi-detail-'+fmt(n+1),roleType=j===1?'Supplier':j===0?'Subcontractor':'Consultant';
    const name=firmRoots[n]+' '+(roleType==='Supplier'?'Supply':roleType==='Consultant'?'Technical Services':'Works')+' (fictional)';
    out.orgs.push({id:org,name,type:roleType,city:'Toronto (fictional example)',relationship:specialty,owner,notes:`Illustrative specialist for ${scope}. No real procurement award or approved supplier status is implied.`});
    roles.forEach((r,k)=>{
      const ni=n*3+k,person=first[ni%first.length]+' '+last[Math.floor(ni/first.length)%last.length],id='contact-hi-detail-'+fmt(ni+1);
      out.contacts.push({id,name:person,org,role:r+', '+specialty,email:`harbour-island-contact-${fmt(ni+1)}@example.invalid`,last:date(4,4+((n+k)%13))});
      out.interactions.push({id:'interaction-hi-detail-'+fmt(ni+1),on:date(4,4+((n+k)%13)),org,contact:id,kind:['Meeting','Email','Call'][k],by:owner,summary:[
        `Reviewed ${specialty.toLowerCase()} deliverables for ${scope}; confirm interface with the master activity before the next coordination meeting.`,
        `Requested the dimensional assumptions and proposed verification method for ${specialty.toLowerCase()}; keep the response in the linked work file.`,
        `Discussed delivery and test records for ${specialty.toLowerCase()}; requested the expected date and responsible reviewer.`
      ][k],links:[task,where].filter(Boolean).join(', ')});
    });
  });
  // Distinct estimating modifiers. Separate candidate scenarios, not additive
  // adjustments; do not automatically compound them or overwrite the base rate.
  [
   ["Location","Material handling and workface travel",1.04+((i%3)*.03),"Includes extra handling at this workface; excludes crane standby."],
   ["Crew proficiency","Repeat installation labour allowance",1.03+((i%4)*.02),"Planning allowance for crew onboarding; retire after measured cycle-rate data."],
   ["Contingency","Incomplete scope check allowance",.06+((i%4)*.015),"Unpriced completeness allowance; mutually exclusive with another allowance on the same line."],
   ["Estimator correction","Small-quantity procurement premium",1.07+((i%3)*.03),"Small order scenario only; replace with supplier quote when received."]
  ].forEach(([kind,applies,value,basis],j)=>out.factors.push({id:`factor-hi-detail-${area}-${j+1}`,project:P,title:`${scope}: ${applies.toLowerCase()}`,kind,applies,value:number(value),basis:'Illustrative estimating assumption. '+basis,links:[task,where].filter(Boolean).join(', ')}));
  // Logistics reservations for the office/washroom fleet. These are yard units
  // held for future need, not installed/on-hire assets or actual new costs.
  for(let n=0;n<6;n++){let kind=n<4?'Office':'Washroom';out.fleet.push({id:`trailer-hi-detail-${area}-${n+1}`,project:P,title:`${scope}: ${kind.toLowerCase()} reserved unit ${n<4?n+1:n-3}`,kind,size:kind==='Office'?'3.66 × 18.3 m':'3.66 × 12.2 m',owner:'organization-06',at:'Yard',rate:kind==='Office'?1150:780,status:'Reserved',next:`Proposed staging at ${scope}; call-off requires area coordination`,links:[where,task].filter(Boolean).join(', ')})}
 });
 rateFamilies.forEach(([area,title,unit,rate,labour],i)=>{
  const a=areaMap.get(area),activity=activityFor(db,area,a[3]);
  out.standards.push({id:'standard-hi-detail-'+fmt(i+1),project:P,title,unit,first:rate,labour,built:0,links:[activity,'harbour-island-'+area].filter(Boolean).join(', '),basis:'Illustrative first-unit budget allowance, not a quotation; no measured learning curve yet.'})
 });
 families.forEach(([title,category,size,spans,cost,hours],i)=>spans.forEach((span,j)=>{
  const key=`library-hi-detail-${i+1}-${j+1}`,lengthRatio=span/size[0];
  out.library.push({id:key,kind:'Component',project:P,title:`${title} · ${span} mm`,category,size:[span,size[1],size[2]],colour:['#98a7aa','#779da5','#a3937a','#d3b772'][i%4],cost:Math.round(cost*lengthRatio/5)*5,hours:number(hours*lengthRatio),unit:'each',basis:`Illustrative stock envelope; length-scaled starting rate, excludes specialist design and certification. Not an as-built part.`,notes:'Parametric box envelope for layout/estimate exploration only.'})
 }));
 // Six feasible study pads reused over successive time windows. No clearance
 // or real lifting approval is asserted. The two original pads remain intact.
 const pads=[
  ['west-service',[-302,-252,-166,-118],'west service corridor','wastewater'],
  ['north-material',[-245,-195,170,217],'north material corridor','tunnel'],
  ['central-west',[-245,-190,-10,38],'centre-west site service strip','towers'],
  ['north-east',[68,110,155,205],'north-east tower logistics','towers'],
  ['west-energy',[-308,-258,80,118],'energy centre approach','energy'],
  ['south-west',[-285,-235,-217,-174],'south west land edge','reclamation'],
 ];
 const slots=[['2027-05-03','2027-07-30','delivery staging'],['2027-08-02','2027-10-29','installation stock'],['2027-11-01','2028-01-28','temporary protective storage']];
 for(const [key,box,name,area] of pads)slots.forEach(([from,until,use],i)=>{
  const activity=activityFor(db,area,areaMap.get(area)[3]);out.laydown.push({id:`laydown-hi-detail-${key}-${i+1}`,project:P,title:`Proposed ${name} – ${use}`,box:[...box],from,until,links:[activity,'harbour-island-'+area].filter(Boolean).join(', '),note:'Concept logistics reservation; verify access, load limits, exclusion zones and actual permit before release.'})
 });
 return out;
}
