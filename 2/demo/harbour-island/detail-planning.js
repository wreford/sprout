// Harbour Island synthetic execution detail. A detailed work breakdown, not a
// second CPM. Existing control activities, assigned budgets and crews remain
// the authoritative master schedule. Each work detail carries its exact control
// activity ID, planning/baseline windows inside that activity, and local review
// order. Windows are illustrative allocations; no independent progress claim,
// release certification, additional cost, or crew is inferred.
const PROJECT='harbour-island', DAY=86400000;
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const short=a=>a.id.replace(/^activity-hi-/,'');
const detailId=(a,key)=>'work-detail-hi-'+short(a)+'-'+slug(key);
const group=(key,title,steps,type='Task')=>({key,title,steps:steps.map((s,i)=>Array.isArray(s)?{key:s[0],title:s[1]}:{key:slug(s),title:s}),type});
const std=(title,items)=>[group('execution',title,items)];
const phases={
 'reclaim-dredge':[
  group('survey','Borrow source and channel definition',['Pre-dredge multibeam survey','Sediment sampling and disposal route review','Borrow boundary and dredge limit review'],'EWP'),
  group('dredge','Borrow area and seawall footprint works',['Mark dredge boundary','Establish marine traffic control','Excavate borrow material by authorised limits','Dredge seawall footprint','Confirm disposal manifests','Post-dredge survey and acceptance'],'Task')],
 'reclaim-fill':[
  group('cells','Hydraulic fill placement',['Place starter berm','Route discharge pipeline to north cell','North cell fill lifts','Central cell fill lifts','South cell fill lifts','Manage decant and return-water flow','Final trim to grade','Survey completed fill']),
  group('quality','Fill verification',['Review source material gradation','Check fill density criteria','Review settlement readings','Prepare fill completion survey'],'Task')],
 'seawall':[
  ...['north','east','south','west'].map(face=>group(face,face[0].toUpperCase()+face.slice(1)+' seawall reach',['Set out toe and crest','Prepare foundation bed','Place core stone','Place filter layer','Place graded armour rock','Survey crest and toe'],'IWP'))],
 'reclaim-surcharge':std('Ground treatment sequence',['Set out wick-drain zones','Establish access mats','Trial drain installation and refusal review','Install north tower-zone wick drains','Install south tower-zone wick drains','Place drainage blanket','Place surcharge stage 1','Place surcharge stage 2','Review settlement and remove surcharge']),
 'reclaim-handover':std('Handover gate evidence',['Reclamation boundary and level survey','Open defects register review','Drainage and temporary access handover','Signed area responsibility transfer']),
 'reclaim-settlement':[
  group('instrumentation','Settlement monitoring programme',['Read plate and piezometer baseline','Reconcile instrument register','Survey monuments and check reference stability']),
  group('readings','Monthly settlement reading batches',Array.from({length:12},(_,i)=>['month-'+(i+1),'Month '+(i+1)+' settlement and trend review'])),
  group('handover','Monitoring closeout',['Compare settlement rate to trigger limits','Record outstanding movements','Release monitoring report'])],
 'reclaim-closeout':std('Reclamation turnover deliverables',['Reconcile survey file list','Complete as-built survey compilation','Close nonconformance list','Reconcile disposal documentation','Review quantities and variation log','Agree final account readiness','Archive turnover dossier']),
 'tunnel-trench':std('Immersed tube trench preparation',['Pre-dredge alignment and seabed survey','Mobilise marine spread','Dredge shore approach','Dredge central trench','Dredge island approach','Confirm spoil disposal and turbidity checks','Place gravel levelling bed','Survey bed profile','Review remaining obstructions']),
 'tunnel-shore-portal':std('Shore portal and approach works',['Survey tie-in and known utilities','Install support of excavation','Excavate approach in lifts','Prepare founding surface','Install base reinforcement and embedded items','Cast base and drainage sump','Build portal walls','Complete roof and approach tie-in','Waterproof and backfill','Survey as-built interfaces']),
 'tunnel-cross-passages':std('Cross passage recovery and fit-out',['Review flood recovery access controls','Temporary dewatering and condition assessment','Verify passage 7 repairs','Prepare openings and interfaces','Complete cross-passage lining','Install doors and seals','Install drainage interfaces','Inspect fire separation and interfaces','Complete as-built turnover']),
 'tunnel-portal':std('Island portal structure',['Set out cut-and-cover box','Check temporary works and excavation envelope','Excavate and prepare foundation','Install drainage and waterproofing base','Place base slab reinforcement and concrete','Construct sidewall reinforcement and concrete','Complete roof and penetration details','Review portal joint interfaces','Inspect waterproofing and backfill readiness']),
 'tunnel-cofferdam-open':std('Cofferdam release gate',['Review temporary works and exclusion-zone plan','Verify portal and trench interfaces','Review approved clearance checks','Record signed release decision']),
 'tunnel-ramp':std('Island ramp and road deck works',['Check ramp profile and tie-in survey','Complete subgrade and drainage units','Install retaining details and kerbs','Deck formwork, reinforcement and embedded items','Cast road deck zones','Cure, inspect and survey deck','Finish surfacing and interface joints','Handover to road systems']),
 'tunnel-deck':std('Tube road deck and services',['Survey internal clearance and levels','Prepare road deck substrate','Install drainage channels','Construct road deck slabs','Install ventilation support systems','Set ventilation equipment and duct sections','Verify service access and clearances','Review deck and drainage inspections']),
 'tunnel-systems':std('Tunnel electrical and utility systems',['Review coordinated service routes','Install cable supports and utility brackets','Pull power cables by sections','Install lighting equipment and circuits','Install control and communications devices','Complete utility gallery supports and services','Perform continuity and earth-bonding checks','Verify interfaces with commissioning packages']),
 'tunnel-commission':std('Tunnel system turnover',['Compile mechanical completion dossiers','Review inspection and test plan records','Complete ventilation functional tests','Check lighting and control function','Verify drainage/alarm interfaces','Run integrated emergency system demonstrations','Review safety-case closeout actions','Submit commissioning handover dossier']),
 'tunnel-open':std('Tunnel opening readiness',['Confirm commissioning dossier accepted','Review operations and emergency response readiness','Verify outstanding punch list disposition','Record authorised opening decision']),
 'wwtp-earthworks':std('Treatment plant civil foundation works',['Confirm embedded utilities and set out','Strip and prepare formation','Install piles by zones','Review foundation test results','Excavate pile caps and sumps','Place blinding and reinforcement','Cast caps and equipment foundation interfaces','Survey completed foundation']),
 'wwtp-build':std('Membrane building civil and architectural works',['Set out process building','Prepare tank bedding and foundations','Cast tank base zones','Build tank walls and joints','Install penetration and embed interfaces','Construct process building frame','Complete roof and external envelope','Finish plant access and floor surfaces','Inspect waterproofing and tank interfaces','Handover to mechanical installation']),
 'outfall':[
  ...['shore','intermediate','diffuser'].map(x=>group(x,x[0].toUpperCase()+x.slice(1)+' outfall section',['Confirm route survey','Prepare bedding and pipe sections','Install pipe and connect joints','Inspect alignment and joints','Record as-built survey'],'IWP'))],
 'wwtp-membranes':std('Process equipment installation',['Confirm lifting and equipment access','Inspect delivered membrane cassettes','Install cassette support frames','Place and align membrane cassettes','Install aeration blowers','Complete process pipe connections','Check mechanical completion','Prepare vendor start-up dossier']),
 'wwtp-electrical':std('Plant controls and electrical interfaces',['Review equipment single-lines and load schedule','Install supports and cable trays','Install motor-control equipment','Install process instrumentation','Pull and terminate power cables','Complete control terminations','Perform continuity and isolation checks','Verify loop checks and turnover']),
 'wwtp-commission':std('Plant wet commissioning',['Review completion dossiers','Confirm clean-water test readiness','Verify tank and line testing','Run blower and membrane controls checks','Seed biological process under approved plan','Verify process performance test records','Resolve commissioning punch items','Prepare acceptance and operating dossier']),
 'wwtp-service':std('Plant in-service gate',['Confirm performance test acceptance','Verify operating and maintenance training','Transfer process monitoring responsibility','Record authorised in-service decision']),
 'gas-tender':[
  group('design','Tender technical definition',['Review demand and pressure design basis','Review material and route interfaces','Complete coordinated tender drawings','Review vendor qualification requirements'],'EWP'),
  group('award','Tender and procurement review',['Issue commercial enquiry','Review technical bid clarifications','Compare bid scope and schedule','Review contract exceptions','Record delegated award approval'],'PWP')],
 'gas-main':std('Separate gas route construction',['Review route and utility separation','Set out pipe trench and work limits','Prepare shore-side connection interface','Construct trench formation and bedding','Install pipe sections in approved sequence','Complete controlled joint inspections','Verify pressure-test records and isolation plan','Survey and backfill accepted sections','Review tie-in and acceptance package']),
 'gas-station':std('Pressure reduction station works',['Review station access and foundation interface','Install station foundation and supports','Set packaged pressure equipment','Complete inlet/outlet pipe interfaces','Install instrumentation and bonding','Review enclosure ventilation and signage','Verify inspection and pressure-test records','Complete station turnover dossier']),
 'energy-centre':std('District energy centre construction',['Review equipment and utility coordination','Prepare foundations and plant-room access','Set heat-pump equipment','Set chiller equipment','Set boiler equipment','Install headers and distribution manifolds','Install ventilation and electrical interfaces','Complete controls and instrumentation','Verify equipment alignment and test records','Review mechanical completion dossier']),
 'energy-loops':[
  ...Array.from({length:5},(_,i)=>group('tower-'+(i+1),'District loop to T'+(i+1),['Review underground route interfaces','Install supply and return supports','Install and connect pipe sections','Complete insulation and identification','Survey/test and record tie-in'],'IWP'))],
 'energy-service':std('District services turnover',['Review pressure/functional test acceptance','Confirm control system and operator training','Review emergency and isolation arrangements','Record authorised service commencement']),
 'solar-piles':[
  ...['north-east','north-west','south-east','south-west'].map(x=>group(x,'Solar pile and rack zone '+x,['Set out rows and verify utilities','Drive support piles','Check pile tolerances','Install module rack rails','Survey and release rack alignment'],'IWP'))],
 'solar-rows':[
  ...Array.from({length:8},(_,i)=>group('row-'+(i+1),'Solar array row '+(i+1),['Receive and inspect module batches','Install module panels','Complete DC string connections','Verify row identification and inspection'],'IWP'))],
 'solar-inverters':std('Solar electrical equipment and distribution',['Confirm inverter equipment foundations','Install cable containment','Set inverter skids','Install collector cable sections','Install transformer and switchgear interfaces','Terminate and identify circuits','Verify electrical test dossier','Confirm grid protection interfaces']),
 'grid-connection':std('Shore export connection',['Confirm export route and landfall interfaces','Review route approvals and crossing constraints','Prepare cable supports and conduits','Install export cable sections','Complete shore substation cable terminations','Install protection and metering interfaces','Review test and commissioning records','Prepare grid connection acceptance dossier']),
 'piers':[
  ...['north','south'].map(p=>group(p,p[0].toUpperCase()+p.slice(1)+' ferry pier',['Set out pile positions','Drive pier piles','Check pile survey records','Install cap and support interfaces','Construct deck structure','Install edge and mooring details','Survey completed pier'],'IWP'))],
 'breakwater':std('Rubble-mound breakwater construction',['Check marine survey and alignment','Mobilise rock placement spread','Prepare foundation layer','Place core stone lifts','Install filter stone','Place crest and armour rock','Survey crest and side slopes','Review completed breakwater inspection']),
 'terminal-foundations':std('Marine terminal foundations',['Confirm setting out and service sleeves','Excavate foundation zones','Prepare formation and blinding','Install reinforcement and embeds','Complete foundation pours','Verify slab falls and drainage','Cast slab and verify finish levels','Handover foundation survey']),
 'terminal-building':std('Marine terminal building package',['Set structural steel bases','Erect main building frame','Install roof structure and roof covering','Install façade and external openings','Place mechanical plant and service routes','Install electrical and passenger information interfaces','Complete internal partitions and finishes','Complete passenger access interfaces','Review accessibility and functional checks','Verify building completion dossier']),
 'pier-fenders':std('Ferry berth outfitting',['Inspect fender mounting interface','Install north berth fenders','Install south berth fenders','Set floating pontoon and guide elements','Install gangway and transition details','Check movement and berth access','Complete berth signage','Review operational inspection']),
 'terminal-commission':std('Ferry terminal turnover',['Review building and pier completion dossiers','Verify passenger route and access tests','Confirm berth operation demonstration','Verify controls and emergency equipment','Review operator training and manuals','Resolve handover punch items']),
 'first-ferry':std('First service decision',['Confirm operator acceptance','Review berth and passenger routing readiness','Verify service documentation and approvals','Record authorised service opening']),
 'airfield-approval':[
  group('design','Aerodrome technical definition',['Review proposed runway orientation','Assess flight-path and obstacle interfaces','Review airfield lighting and navigation concept','Review environmental baseline data','Prepare construction-stage limitations'],'EWP'),
  group('approvals','Approval and consultation package',['Compile environmental assessment deliverables','Review consultation commitments','Review drainage and habitat conditions','Review land and marine interface approvals','Coordinate regulator submission evidence','Record formal approval disposition'],'EWP')],
 'airfield-fill':std('Airfield footprint formation',['Confirm area limits and foundation conditions','Survey lakebed and controlled access lanes','Prepare revetment starter reaches','Place east fill zones','Place west fill zones','Place drainage and formation layers','Review fill compaction and settlement checks','Trim formation to runway grading plan','Survey final formation']),
 'runway':[
  ...['west','centre','east'].map(x=>group(x,x[0].toUpperCase()+x.slice(1)+' runway reach',['Survey formation and check crossfalls','Place subbase and base layers','Complete drainage interfaces','Place pavement layers','Inspect and survey surface'],'IWP')),
  group('taxi-apron','Taxiway and apron completion',['Set out taxiway and apron limits','Place pavement foundation and wearing surface','Install pavement marking interfaces','Inspect drainage and final levels'],'IWP')],
 'airfield-lighting':std('Airfield electrical and perimeter systems',['Set out light fixtures and conduits','Install duct banks and pits','Install runway edge lighting','Install taxiway lights and signs','Complete navigation-aid interfaces','Install perimeter fencing and controlled access','Terminate and identify cable circuits','Record functional and continuity checks']),
 'air-terminal':std('Air terminal building works',['Verify foundation and apron tie-ins','Complete foundations and ground slab','Erect structural frame','Complete roof and envelope','Install building services and controls','Complete passenger spaces and fit-out','Install baggage and security interfaces','Review public and accessible route completion','Compile mechanical/building completion dossier']),
 'helipad':std('Helipad construction',['Check setting out and landing-area limits','Prepare formation and drainage','Install reinforcement and pavement layers','Complete slab/pavement finish','Install markers and perimeter signage','Verify drainage, levels and access route','Review acceptance inspection']),
 'airfield-certify':std('Aerodrome certification review',['Compile runway surface inspection records','Review navigation and lighting test records','Review aerodrome emergency arrangements','Verify operator procedures and training','Reconcile conditions and outstanding actions','Submit certification evidence package']),
 'first-flight':std('Flight opening readiness',['Verify certification and operator acceptance','Review emergency arrangements and facilities readiness','Confirm published service opening conditions','Record authorised operation commencement']),
 'quay-pad':std('Temporary site office pad',['Locate underground services and work limits','Establish protected work area','Prepare formation and gravel layer','Install services trench and bedding','Complete cribbing support layout','Check drainage, levels and load-bearing surface']),
 'site-offices':std('Site office relocation',['Check trailer and lift access','Set first office trailer','Set second office trailer','Set washroom trailer','Install stairs, ramp and walkway','Check unit alignment and access features','Review office readiness inspection']),
 'site-power':std('Temporary utilities and tanks',['Confirm temporary service isolation and interface','Install temporary power distribution','Connect water services','Set holding tanks and verify access','Verify test and utility inspection records','Confirm temporary services handover']),
 'campus-ground':std('Modular ground-floor installation',['Inspect bearing pads and setting-out','Receive and identify ground-floor modules','Set office modules','Set washroom and lunchroom modules','Set first-aid module and circulation interfaces','Complete module connections and access check']),
 'campus-upper':std('Modular upper-floor installation',['Confirm ground-floor release and bearing interfaces','Receive and identify upper-floor modules','Install upper-floor office modules','Install upper-floor washroom modules','Complete stairs and guardrail interfaces','Verify connections, access and inspection dossier']),
};
const workface=(key,title,steps,type='Task')=>group(key,title,steps,type);
const towerHeight={t1:72,t2:60,t3:48,t4:80,t5:36};
function layout(a){
 const key=short(a);
 if(phases[key])return phases[key];
 if(key==='tunnel-casting')return Array.from({length:18},(_,i)=>workface('element-'+(i+1),'Dry dock element '+(i+1),['Review mould and embedded interface','Install reinforcement and embedded items','Place concrete and cure','Record casting inspection and release checks'],'Task'));
 if(key==='tunnel-tube')return Array.from({length:18},(_,i)=>workface('element-'+(i+1),'Tube element '+(i+1)+' installation',['Review element condition and documented float readiness','Place element within approved installation envelope','Review joint and alignment inspection','Record position survey and acceptance checks'],'Task'));
 if(key==='rafts')return Object.keys(towerHeight).map(t=>workface(t,t.toUpperCase()+' piled raft',['Set out pile positions','Install pile groups','Review pile tests and cut-offs','Install raft reinforcement and embeds','Cast raft zones','Record foundation inspection and release'],'Task'));
 const ts=key.match(/^(t[1-5])-structure$/);
 if(ts){
   const [_,t]=ts,n=towerHeight[t],blocks=[];
   for(let from=1;from<=n;from+=6){const to=Math.min(n,from+5);blocks.push(workface('levels-'+from+'-'+to,t.toUpperCase()+' levels '+from+'–'+to,['Review formwork, rebar and embedded-service interfaces','Construct core wall and vertical elements','Construct floor slab and edge details','Survey levels and review pour/inspection records'],'Task'))}
   return blocks;
 }
 if(key==='t1-cladding')return Array.from({length:8},(_,i)=>{const from=i*9+1,to=from+8;return workface('levels-'+from+'-'+to,'T1 façade levels '+from+'–'+to,['Review anchor and panel identification','Install façade units and interfaces','Inspect seals and weatherproofing records'],'Task')});
 const tf=key.match(/^(t[1-5])-(finish|fitout)$/);
 if(tf){
   const [_,t]=tf,n=towerHeight[t],blocks=[];
   for(let from=1;from<=n;from+=12){let to=Math.min(n,from+11);blocks.push(workface('levels-'+from+'-'+to,t.toUpperCase()+' fit-out levels '+from+'–'+to,[...(tf[2]==='finish'?['Envelope installation and closure']:[]),'Partition and service rough-in','Mechanical and electrical fit-out','Internal finishes and fixtures','Room, riser and corridor inspection closeout'],'Task'))}
   if(t==='t4')blocks.push(workface('office-podium','T4 commercial office/podium workface',['Review fit-out interfaces and tenant demarcations','Complete services distribution and common-area finishes','Review testing and building turnover','Compile completion dossier']));
   return blocks;
 }
 if(key==='t1-occupancy'||key==='t4-complete')return std('Tower occupancy and completion gate',['Review tower construction completion','Verify system test and commissioning dossiers','Review building access and emergency systems','Reconcile permit and authority acceptance evidence','Review operating team handover','Record authorised occupancy/completion']);
 throw Error('Missing execution decomposition for '+a.id);
}
const daysBetween=(start,finish)=>{
 const from=Date.parse(start),to=Date.parse(finish);if(!Number.isFinite(from+to)||from>to)return [];
 const days=[];for(let d=from;d<=to;d+=DAY){const utc=new Date(d);if(utc.getUTCDay()!==0&&utc.getUTCDay()!==6)days.push(utc.toISOString().slice(0,10))}
 return days.length?days:[start];
};
// Partition where possible, reuse the same day for multiple readiness tasks
// when a very short activity/milestone has fewer workdays than review steps.
function window(days,from,to,total){
 if(!days.length)return null;
 const at=k=>Math.min(days.length-1,Math.floor(k*days.length/total));
 const first=at(from),last=Math.max(first,Math.min(days.length-1,Math.floor(to*days.length/total)-1));
 return {start:days[first],finish:days[last],length:last-first+1};
}
const explicitType=(a,parent)=>{
 if(a.start===a.finish&&!a.crew)return 'Task';
 if(/approval/.test(a.id))return 'EWP';
 if(/tender/.test(a.id))return 'PWP';
 if(parent.type==='CWP'||parent.type==='IWP')return 'Task';
 return 'CWP';
};
// Repetitive physical workfaces retain their unique identified location and
// exact complete work sequence, but paired adjoining steps are one useful
// planning item, not inflated as four duplicate packages per location.
function compactSteps(g,limit){
 if(g.steps.length<=limit)return g;
 const steps=[];for(let i=0;i<limit;i++){
  const start=Math.floor(i*g.steps.length/limit),end=Math.floor((i+1)*g.steps.length/limit);
  const batch=g.steps.slice(start,end);
  steps.push({key:batch[0].key,title:batch.map(x=>x.title).join('; ')});
 }
 return {...g,steps,sequence:g.steps.map(x=>x.title).join(' → ')};
}
const sourceFor=(a,group,db)=>{
 const set=new Set([a.id]);
 if(a.id==='activity-hi-tunnel-tube' && /^element-(1[5-8])$/.test(group?.key||'') && db.decisions?.some(r=>r.id==='decision-hi-02'))set.add('decision-hi-02');
 if(a.id==='activity-hi-t2-structure' && group?.key==='levels-37-42' && db.rfis?.some(r=>r.id==='rfi-hi-02'))set.add('rfi-hi-02');
 return [...set];
};
export function expandPlanning(db){
 const wbsBy=new Map((db.wbs||[]).map(x=>[x.id,x])),rows=[],milestones=[],ids=new Set(wbsBy.keys()),gateIds=new Set((db.milestones||[]).map(x=>x.id));
 for(const a of db.activities.filter(x=>x.project===PROJECT)){
   const parent=wbsBy.get(a.wbs);if(!parent)throw Error('Missing control WBS '+a.wbs);
   const raw=layout(a),repetitive=raw.length>=3,groups=raw.map(g=>compactSteps(g,repetitive?2:6)),total=groups.reduce((n,g)=>n+g.steps.length,0);
   const planned=daysBetween(a.start,a.finish),baseline=daysBetween(a.bstart,a.bfinish);
   if(!planned.length||!total)throw Error('Invalid control dates or empty decomposition '+a.id);
   const milestone=a.start===a.finish&&!a.crew,status=Number(a.pct)>=100?'Complete':'Planned';
   const basisText='Illustrative workface planning breakdown within '+a.name+'. No additional budget or crew; schedule forecast uses the linked master activity. '+(status==='Complete'?'Completion inherited from the completed master, not separately verified.':'Detailed progress and release not independently verified.');
   let previous='',index=0;
   function emit(key,title,type,parentId,from,to,sequence,group,after=''){
     const id=detailId(a,key);if(ids.has(id))throw Error('Duplicate detail '+id);ids.add(id);
     const dates=window(planned,from,to,total),base=window(baseline,from,to,total);
     const nominal=milestone?0:dates.length;
     const range=nominal===0?[0,0]:[Math.max(1,Math.floor(nominal*.9)),Math.max(nominal,Math.ceil(nominal*1.4))];
     const refs=[...sourceFor(a,group,db),...(after?[after]:[])];
     rows.push({id,parent:parentId,name:title,type,project:PROJECT,discipline:parent.discipline||a.crew||'Planning',owner:a.owner||parent.owner,budget:0,status,seq:sequence,notes:basisText+(group?.sequence?' Work sequence: '+group.sequence+'.':''),planningDetail:true,control:a.id,links:refs.join(', '),start:dates.start,finish:dates.finish,...(base?{bstart:base.start,bfinish:base.finish}:{}),fastest:range[0],slowest:range[1],detailDays:nominal,detailBasis:'Allocated control-activity windows; review and sequence before executing; not a separately calculated CPM.',...(after?{after}:{})});
     return id;
   }
   function gate(key,title,scopeId,date,kind){
     const id='milestone-hi-detail-'+short(a)+'-'+slug(key);
     if(gateIds.has(id))throw Error('Duplicate review gate '+id);gateIds.add(id);
     milestones.push({id,project:PROJECT,wbs:scopeId,title,date,done:status==='Complete',control:a.id,planningDetail:true,gate:kind,owner:a.owner||parent.owner,links:[a.id,scopeId].join(', '),notes:'Illustrative review gate for the detailed work breakdown. Not a separate master CPM milestone or approval. '+(status==='Complete'?'Completion inherited from master control activity.':'Verify the relevant evidence before recording acceptance.')});
   }
   // The group is an explicit control-account subdivision; no sub-activity is
   // added to the master CPM. Physical group IWP is declared only when the
   // package's review window is 10 working days or shorter.
   const root=emit('scope',a.name+' · execution breakdown',explicitType(a,parent),parent.id,0,total,100,groups.length===1?groups[0]:null);
   const rootRow=rows.at(-1);
   if(short(a)==='tunnel-tube')rootRow.notes+=' Element-specific details sit under the established shore/island half IWPs.';
   gate('closeout-review',a.name+' · completion/turnover review',root,rootRow.finish,'Completion evidence');
   if(status!=='Complete'&&!milestone)gate('readiness-review',a.name+' · readiness review',root,rootRow.start,'Readiness review');
   groups.forEach((g,j)=>{
     const until=index+g.steps.length,span=window(planned,index,until,total);
     const type=g.type==='IWP'?(span.length<=10?'IWP':'Task'):g.type;
     // In the immersed tube, physical placement belongs to the existing shore/
     // island half IWPs; link the corresponding element package under that IWP.
     let groupParent=root;
     if(short(a)==='tunnel-tube'){
       const no=Number(g.key.split('-').at(-1)),half='installation-work-package-hi-tunnel-1.2.'+(no<=9?'01':'02');
       if(wbsBy.has(half))groupParent=half;
     }
     const gStatusTitle=type==='Task'&&g.type==='IWP'?g.title+' · workface planning band':g.title;
     const block=groups.length===1&&g.type==='Task'?root:emit(g.key,gStatusTitle,type,groupParent,index,until,j+1,g);
     if(block!==root){
       const blockRow=rows.at(-1);
       gate(g.key+'-review',g.title+' · '+(g.type==='EWP'?'design deliverable review':g.type==='PWP'?'procurement disposition review':'workface inspection/turnover review'),block,blockRow.finish,g.type==='EWP'?'Design review':g.type==='PWP'?'Procurement review':'Workface review');
       if(short(a)==='tunnel-tube')rootRow.links+=', '+block;
     }
     g.steps.forEach((step,k)=>{
       const stepWindow=window(planned,index,index+1,total);
       const canIWP=type!=='IWP'&&parent.type!=='IWP'&&g.type==='IWP'&&stepWindow.length<=10;
       previous=emit(g.key+'-'+step.key,step.title+' · '+g.title,canIWP?'IWP':'Task',block,index,index+1,k+1,g,previous);
       index++;
     });
   });
 }
 return {wbs:rows,milestones};
}
