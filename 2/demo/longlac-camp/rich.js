// Boreal Ridge detailed fictional construction dataset. Geometry is site-local
// and illustrative, never surveyed or an engineering / safety authorization.
const P='longlac-camp',D='2027-04-19',p=n=>String(n).padStart(2,'0'),r=n=>Math.round(n*1000)/1000;
const box=(...v)=>v.map(r), bounds=sh=>[0,1,2,3,4,5].map(i=>r((i%2?Math.max:Math.min)(...sh.map(b=>b[i]))));
const id=(...s)=>['lc',...s].join('-'),join=(...s)=>[...new Set(s.flat().filter(Boolean))].join(', ');
const C={road:'#737a7a',stone:'#afaca4',earth:'#a68c6b',gravel:'#b3a48d',concrete:'#c6c6ba',wall:'#9cafb5',module:'#e4e5dc',roof:'#536d78',window:'#42778c',door:'#627e82',steel:'#758f9e',yellow:'#dbb45d',tank:'#86b6bf',water:'#4a8fa6',pipe:'#607ea2',orange:'#d89b62',service:'#c8c1a5',green:'#789b73'};
export const CAMP_RICH_VERSION=11;
// These six scenarios refer to exact geometry, not stock photos. All status
// claims are fictional and stop short of approval, test acceptance or release.
export const CAMP_PHOTO_SCENES=[
 {key:'access',tag:'01',title:'South access · spring thaw grading',date:'2027-04-19T12:20:00Z',at:'2027-04-19 08:20',by:'Avery Pelletier',target:'road-finished',camera:[-725,-270,2.6],look:[-696,-205,0.8],status:'220 m of 632 m road subgrade placed (35%); first 80 m proof-roll pending',note:'Two truckloads of crushed aggregate accepted at the gate; surface softened at the north end after overnight thaw. Keep haul trucks on the marked temporary route. Proof-roll and drainage checks remain open.',type:'progress',asset:'boreal-access-thaw.webp',caption:'Fictional northern Ontario, 19 April 2027, eye-level south access road. Gray compacted granular lane with timber stakes along edges, unfinished dirt road farther north, aggregate piles, puddles from spring thaw, spruce forest and snow remnants. One excavator parked clear of the route. No traffic or unsafe work.'},
 {key:'power',tag:'01',title:'Temporary power · skid pads and staged units',date:'2027-04-19T13:45:00Z',at:'2027-04-19 09:45',by:'Jordan McKay',target:'pads',camera:[-432,208,3],look:[-395,251,1.7],status:'2 of 4 equipment plinths complete; two generator skid packages staged, not energized',note:'Two temporary power skids unloaded into assigned staging lanes. Incoming inspection and nameplate reconciliation outstanding; no energization or turnover represented.',type:'delivery',asset:'boreal-power-skids.webp',caption:'Fictional remote mine camp electrical equipment delivery in northern Ontario, Apr 19. Two rectangular muted yellow enclosed generator skids on gray concrete pads, two vacant pads, black fencing and staged conduits, no workers touching equipment, forest behind, meltwater and patches of snow. Equipment not energized.'},
 {key:'water',tag:'01',title:'Potable water · tanks and pump-skid receiving',date:'2027-04-19T14:35:00Z',at:'2027-04-19 10:35',by:'Robin Caron',target:'tank-bases',camera:[-444,-345,2.6],look:[-392,-293,2.0],status:'1 of 3 potable tank bases accepted for next work review; two tanks delivered, hold pending receiving check',note:'Precast base placement continues. Two blue-gray tank shell sections are stored on dunnage; vendor data and incoming inspection records are not yet accepted. They remain segregated from released material.',type:'delivery',asset:'boreal-water-receiving.webp',caption:'Fictional 19 April site receiving photo, precast tank base and two blue-gray rectangular metal tank shell modules set on timber dunnage, one empty base, gravel and partly thawed snow, conifers. No operational water, no claim of test acceptance.'},
 {key:'services',tag:'01',title:'Dining hall · slab and anchor set-out',date:'2027-04-19T15:20:00Z',at:'2027-04-19 11:20',by:'Casey Boucher',target:'base-slab',camera:[-190,-82,2.7],look:[-147,-33,1.1],status:'Dining hall slab area 1,850 of 6,500 m² formed or placed; anchor layout review open',note:'Remaining formwork follows the north perimeter. Survey team flagged the service-entry opening against the current coordination drawing. Raise an interface check before the next installation release.',type:'inspection',asset:'boreal-dining-slab.webp',caption:'Fictional 19 April boreal camp dining hall construction site, only low gray concrete slab and partial perimeter formwork on graded gravel, anchor bolts and capped service penetrations, no completed building, construction timber stacks neatly placed, snow remnants beyond fence, conifers.'},
 {key:'distribution',tag:'01',title:'Utility corridor · drainage and crossing hold',date:'2027-04-19T16:05:00Z',at:'2027-04-19 12:05',by:'Avery Pelletier',target:'trench',camera:[-248,-267,2.4],look:[-155,-237,-0.2],status:'32 of 120 m corridor section excavated; crossing coordination on hold',note:'Open excavation limits are identified in the workface sketch. Material received for first run; crossing location requires designer confirmation. No entry, backfill approval or work authorization is represented.',type:'observation',asset:'boreal-utility-crossing.webp',caption:'Fictional 19 April low-angle safe roadside view of a short open utility trench with orange perimeter barricades, clean segregated spoil mound, blue pipe bundles on dunnage, compacted access track, no people inside excavation. Forest and snow remnants.'},
 {key:'housing-A',tag:'01',title:'Precinct A01 · first accommodation modules placed',date:'2027-04-19T18:10:00Z',at:'2027-04-19 14:10',by:'Casey Boucher',target:'level-01--room-01',camera:[-203,-222,3],look:[-170,-173,3.2],status:'8 of 50 twin-room modules placed, 4 received on laydown, no occupancy',note:'One delivery batch of twelve modules received; eight placed at ground level, four remain on marked staging supports. Corridor connection and weather seal inspections are outstanding; no upper-level installation or occupancy.',type:'progress',asset:'boreal-a01-modules.webp',caption:'Fictional 19 April modular camp construction photo from southwest. Exactly eight single-storey off-white rectangular modular rooms aligned in two short parallel rows with dark blue-gray trim, low floor substructure and four additional detached modules in the marked laydown lane. No upper storey or finished dormitory, no occupied camp. Wet gravel, sparse snow and spruce forest.'}
];
export function enrichCamp(db){
 const by=k=>new Map(db[k].map(x=>[x.id,x])),es=by('model-elements'),cs=by('components'),acts=by('activities'),ws=by('wbs'),rs=by('requirements'),inventory=by('inventory'),docs=by('documents'),subs=by('submittals'),refs=by('rfis'),risks=by('risks'),actions=by('actions');
 const append=(k,key,v)=>{const x={id:key,project:P,...v};(db[k]??=[]).push(x);return x};
 const links=(x,...a)=>x.links=join(String(x.links||'').split(', '),...a);
 const round=(n)=>Math.round(n), date=(day,n)=>new Date(Date.parse(day+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
 const modelPart=(macro,parent,key,title,ifc,shapes,colour,extra={})=>{
  const base=cs.get(macro.component),pid=parent.id+'--'+key,cid=base.id+'--'+pid.slice(macro.id.length+2),part=macro.element+' · '+title;
  const meta={detailMode:'replace',detailGroup:parent.element,macroOf:macro.id,detailBasis:'Model detail; quantities and costs remain on macro component',...extra};
  const e=append('model-elements',pid,{model:P,element:part,ifc,box:bounds(shapes),shapes,colour,detailOf:parent.id,component:cid,...meta});
  append('components',cid,{name:part,part,ifc,wbs:base.wbs,activity:base.activity,modelElement:pid,detailOf:parent.component,macroOf:base.id,detailMode:'replace',maintainer:base.maintainer,links:join(pid,base.wbs,base.activity),...extra});
  return e;
 };
 const macros=[...es.values()];
 const purpose={access:['South haul road','Module unloading and receiving yard','Bulk aggregate laydown','Internal haul loop','Emergency access route'],power:['Temporary generator yard','Electrical distribution building','Transformer yard','Energy-storage allowance','Permanent switchgear building'],water:['Potable water storage','Packaged filtration train','Wastewater equalization','Packaged biological treatment','Sludge and residuals handling'],services:['Dining hall','Kitchen and stores','Clinic and administration','Recreation building','Maintenance and laundry'],distribution:['South utility corridor','Water service corridor','Electrical duct route','Communications route','North utility connection']};
 for(const m of macros){
  const match=m.id.match(/^lc-el-(.+)-(\d\d)$/);if(!match)continue;const [,key,tag]=match,n=+tag,[x0,x1,y0,y1,z0,z1]=m.box,W=x1-x0,L=y1-y0;
  const comp=cs.get(m.component),a=acts.get(comp.activity),iwp=ws.get(comp.wbs);
  const mk=(k,t,cl,s,col,extra)=>modelPart(m,m,k,t,cl,s,col,extra);
  if(key.startsWith('housing-')){
   const px=x0+1,py=y0+6,ww=Math.min(24,W-2),roomW=(ww-3)/2,dy=(L-16)/13;
   mk('foundation','Concrete pad and module support strips','IfcSlab',[box(px,px+ww,py-2,py+dy*13+2,z0,z0+.45)],C.concrete,{stage:'foundation'});
   for(let f=0;f<2;f++){
    const low=z0+.45+3.3*f,hi=low+3.12;
    const left=px,right=px+roomW+3,units=[];
    for(let side=0;side<2;side++)for(let j=0;j<(side?12:13);j++){const sx=side?right:left,sy=py+j*dy;units.push({n:units.length+1,x:sx,y:sy,b:box(sx,sx+roomW,sy,sy+dy-.08,low,hi),side})}
    const group=mk('level-'+p(f+1),'Level '+(f+1)+' · 25 twin-room modules','IfcBuildingStorey',units.map(v=>v.b),C.module,{level:f+1,stage:'modules'});
    for(const u of units){
     const [a0,a1,b0,b1,c0,c1]=u.b,room=(f*25)+u.n,exterior=u.side?a1:a0;
     modelPart(m,group,'room-'+p(room),'Room module '+p(room)+' · 2 beds','IfcBuildingElementProxy',[u.b],C.module,{room:p(room),beds:2,level:f+1,stage:'modules'});
     modelPart(m,group,'window-'+p(room),'Room '+p(room)+' exterior window','IfcWindow',[box(exterior-.055,exterior+.055,b0+dy*.27,b0+dy*.68,c0+1.05,c0+2.1)],C.window,{room:p(room),level:f+1,stage:'cladding'});
    }
    mk('corridor-'+p(f+1),'Enclosed corridor deck · Level '+(f+1),'IfcSlab',[box(px+roomW,px+roomW+3,py,py+dy*13,low,low+.22)],C.steel,{level:f+1,stage:'corridor'});
   }
   mk('roof','Roof panels and rain leaders','IfcRoof',[box(px-.4,px+ww+.4,py-.4,py+dy*13+.4,z0+7.1,z0+7.6)],C.roof,{stage:'roof'});
   mk('stairs','Two end egress stair envelope assemblies','IfcStair',[box(px+roomW-.3,px+roomW+3.3,py-4,py,z0,z0+3.75),box(px+roomW-.3,px+roomW+3.3,py+dy*13,py+dy*13+4,z0,z0+3.75)],C.steel,{stage:'stairs'});
  }else{
   const name=purpose[key]?.[n-1]||m.element;
   m.element=name;comp.name=name;comp.part=name;iwp.name=name+' work package';a.name=name+' installation';
   const strip=(xa,xb,ya,yb,h=.3)=>box(x0+W*xa,x0+W*xb,y0+L*ya,y0+L*yb,z0,z0+h);
   if(key==='access'){
    mk('road-finished',name+' granular road formation · first 220 m','IfcRoad',[strip(.30,.56,0,.348,.45)],C.road,{stage:'formation'});
    mk('road-remaining',name+' remaining road formation','IfcRoad',[strip(.30,.56,.348,1,.45)],C.gravel,{stage:'future'});
    mk('shoulders',name+' shoulders and drainage','IfcCivilElement',[strip(.12,.30,0,1,.15),strip(.56,.76,0,1,.15)],C.gravel,{stage:'formation'});
    for(let j=0;j<10;j++)mk('chainage-'+p(j+1),name+' · chainage '+(j*63)+' m','IfcGeographicElement',[box(x0+W*.1,x0+W*.115,y0+L*j/10,y0+L*j/10+.18,z0,z0+.65)],C.yellow,{stage:'marker',chainage:j*63});
    if(n===2||n===3)for(let j=0;j<8;j++)mk('storage-bay-'+p(j+1),'Laydown bay '+p(j+1),'IfcSpace',[strip(.12,.87,.06+j*.11,.13+j*.11,.1)],C.stone,{stage:'formation'});
   }else if(key==='power'){
    const b=[];for(let j=0;j<4;j++)b.push(strip(.15,.85,.06+j*.22,.19+j*.22,.4));
    mk('pads',name+' concrete equipment pads','IfcSlab',b,C.concrete,{stage:'foundation'});
    for(let j=0;j<4;j++){const [a0,a1,b0,b1,c0,c1]=b[j];mk('unit-'+p(j+1),name+' enclosure '+p(j+1),'IfcElectricGenerator',[box(a0+1,a1-1,b0+1,b1-1,c1,c1+2.6),box(a0+1.2,a1-1.2,b1-1.1,b1-.7,c1+.4,c1+2)],C.yellow,{stage:'equipment',unit:j+1})}
    mk('ducts',name+' service ducts','IfcCableCarrierSegment',[strip(.04,.095,.04,.96,.12)],C.orange,{stage:'civil'});
   }else if(key==='water'){
    const b=[];for(let j=0;j<3;j++)b.push(strip(.1,.9,.05+j*.30,.23+j*.30,.55));
    mk('tank-bases',name+' three base pads','IfcSlab',b,C.concrete,{stage:'foundation'});
    for(let j=0;j<3;j++){const [a0,a1,b0,b1,c0,c1]=b[j];mk('tank-'+p(j+1),name+' tank / equipment shell '+p(j+1),'IfcTank',[box(a0+1,a1-1,b0+1,b1-1,c1,c1+3.7)],C.tank,{stage:'equipment',unit:j+1})}
    mk('manifold',name+' service manifold','IfcPipeSegment',[strip(.04,.065,.04,.93,.6)],C.pipe,{stage:'services'});
   }else if(key==='services'){
    mk('base-slab',name+' slab zone','IfcSlab',[strip(.04,.96,.06,.94,.4)],C.concrete,{stage:'foundation'});
    for(let j=0;j<8;j++){const yy=y0+L*(.1+j*.1);mk('portal-'+p(j+1),name+' frame bay '+p(j+1),'IfcColumn',[box(x0+W*.06,x0+W*.075,yy,yy+.4,z0+.4,z0+7),box(x0+W*.925,x0+W*.94,yy,yy+.4,z0+.4,z0+7),box(x0+W*.06,x0+W*.94,yy,yy+.4,z0+7,z0+7.35)],C.steel,{stage:'structure'})}
    mk('wall-panels',name+' insulated exterior panels','IfcWall',[box(x0+W*.04,x0+W*.045,y0+L*.06,y1-L*.06,z0+.4,z0+7),box(x1-W*.045,x1-W*.04,y0+L*.06,y1-L*.06,z0+.4,z0+7),box(x0+W*.04,x1-W*.04,y0+L*.06,y0+L*.065,z0+.4,z0+7)],C.wall,{stage:'enclosure'});
    mk('roof',name+' roof deck','IfcRoof',[box(x0+W*.035,x1-W*.035,y0+L*.05,y1-L*.05,z0+7.35,z0+7.75)],C.roof,{stage:'roof'});
   }else if(key==='distribution'){
    // Existing macro is an east-west workface. Keep trench and pipe aligned in X.
    mk('trench',name+' corridor excavation envelope','IfcEarthworksCut',[box(x0,x1,y0+L*.35,y0+L*.65,z0,z0+.18)],C.earth,{stage:'excavation'});
    for(let j=0;j<8;j++){const xx=x0+j*W/8;mk('run-'+p(j+1),name+' service run '+p(j+1),'IfcPipeSegment',[box(xx,xx+W/8-.12,y0+L*.47,y0+L*.52,z0+.15,z0+.50)],C.pipe,{stage:'pipe'})}
    mk('barricade',name+' temporary workface marker line','IfcRailing',[box(x0,x1,y0+L*.28,y0+L*.29,z0+.05,z0+1.05)],C.orange,{stage:'marker'});
   }
   const mDoc=docs.get(id('doc',key,tag));if(mDoc)mDoc.title=name+' turnover dossier';
  }
 }
 // Planned material quantities, interface-specific requirements and work
 // package sequencing are derived from their same macro geometry and scope.
 const basisBy={
  access:['granular road formation','m','t granular aggregate','Proof-roll and drainage record for named chainage; frost-season access condition review'],
  power:['equipment positions','position','skid/LV assembly','Match vendor envelope, pad identifier, service coordination and receiving checklist; separately review electrical acceptance'],
  water:['vessel or skid base','base','process package','Reconcile vendor asset ID, approved base arrangement, process connections and receiving evidence; retain commissioning dossier'],
  services:['slab / fit-out floor area','m²','m² fit-out material kit','Review coordinated room layout, door and utility-interface schedule; operator and quality acceptance remain separate'],
  distribution:['utility corridor length','m','m service pipe/duct','Coordinate crossing location and verify approved drawing, material records and pre-cover inspection index'],
  housing:['twin-room accommodation module','module','module','50 module serials, 50 twin rooms and 100 configured beds; room/door schedule, services checklist and reviewed turnover required']
 };
 const seq=(a,...pred)=>{a.after=join(String(a.after||'').split(', '),...pred)};
 for(const m of macros){
  const [,key,tag]=m.id.match(/^lc-el-(.+)-(\d\d)$/),n=+tag,comp=cs.get(m.component),a=acts.get(comp.activity),w=ws.get(comp.wbs),isHousing=key.startsWith('housing-'),kind=isHousing?'housing':key,basis=basisBy[kind],req=rs.get(id('req',key,tag)),mat=inventory.get(id('mat',key,tag)),doc=docs.get(id('doc',key,tag)),sub=subs.get(id('sub',key,tag)),[x0,x1,y0,y1]=m.box;
  const physical=isHousing?50:key==='access'?round(y1-y0):key==='power'?4:key==='water'?3:key==='services'?round((x1-x0)*(y1-y0)*.80):round(x1-x0);
  const matQty=key==='access'?round(physical*4.6):physical;
  const workface=m.element;req.title=workface+' · installation interface and turnover checklist';req.need=basis[3];req.have='Awaiting scope-specific inspection and coordinated release';req.source='Fictional owner requirements register / '+id('doc',key,tag);
  mat.title=workface+' · '+basis[2];mat.ordered=matQty;mat.unit=basis[2];mat.need=a.start;mat.location=isHousing?'Module fabricator yard':'Supplier staging / nominated receiving bay';mat.status='Ordered';
  doc.title=workface+' · turnover dossier';sub.title=workface+' · coordinated installation drawings / acceptance plan';sub.spec='Boreal Ridge illustrative scope specification · '+basis[0];
  if(!isHousing){w.plannedQuantity=physical;w.unit=basis[1];comp.quantity=physical;comp.unit=basis[1]}
  // Serial workfronts share a resource within each precinct, while
  // inter-area dependencies follow service availability and access.
  if(n>1)seq(a,id('act',key,'install',p(n-1)));
  if(isHousing&&key!=='housing-A')seq(a,id('act','distribution','install','01'));
  if(key==='distribution'&&n>1)seq(a,id('act','water','install','01'));
 }
 // Current progress tied to the six real geometric workfaces above. Enabling
 // work is supplied under separate early material releases rather than
 // pretending the overall fabrication activity has finished.
 const states={access:[632,220,'m','2027-03-01','2027-05-14',38,2900,2900,1800,'t'],power:[4,2,'equipment pads','2027-04-10','2027-05-14',18,4,2,2,'skid'],water:[3,1,'tank bases','2027-04-12','2027-05-26',16,3,2,0,'tank shell'],services:[6500,1850,'m²','2027-04-05','2027-06-02',36,6500,3100,1850,'m² slab materials'],distribution:[120,32,'m','2027-04-08','2027-05-21',22,120,48,0,'m pipe'], 'housing-A':[50,8,'module','2027-04-12','2027-06-28',32,50,12,8,'module']};
 const release=append('activities',id('act','temporary-access-release'),{name:'Temporary access route available for controlled deliveries (illustrative)',wbs:id('iwp','access','01'),start:'2027-04-07',finish:'2027-04-07',bstart:'2027-04-07',bfinish:'2027-04-07',pct:100,'actual-start':'2027-04-07','actual-finish':'2027-04-07',status:'Done','activity-type':'Milestone',crew:'Civil',size:0,owner:'Avery Pelletier',after:''});
 for(const sc of CAMP_PHOTO_SCENES){
  const [qty,cum,unit,start,finish,size,ordered,received,issued,matUnit]=states[sc.key],base=id('el',sc.key,sc.tag),m=es.get(base),w=ws.get(id('iwp',sc.key,sc.tag)),a=acts.get(w.control),check=acts.get(id('act',sc.key,'check',sc.tag)),key=sc.key,tag=sc.tag;
  const comp=cs.get(m.component),req=rs.get(id('req',key,tag)),doc=docs.get(id('doc',key,tag)),sub=subs.get(id('sub',key,tag)),mat=inventory.get(id('mat',key,tag)),rfi=refs.get(id('rfi',key)),risk=risks.get(id('risk',key)),action=actions.get(id('action',key));
  const early=id('act',key,'early-release'),design=id('act',key,'design');
  if(key!=='access')append('activities',early,{name:w.name+' · early delivery lot release',wbs:id('pwp',key),start:'2027-04-01',finish:'2027-04-07',bstart:'2027-04-01',bfinish:'2027-04-07',pct:100,'actual-start':'2027-04-01','actual-finish':'2027-04-07',status:'Done',crew:'Supply chain',size:4,owner:'Jamie Roy',after:join(design,release.id)});
  Object.assign(a,{start,finish,bstart:start,bfinish:finish,pct:round(cum/qty*100),'actual-start':start,status:'In progress',size,after:key==='access'?'':early,quantity:qty,completedQuantity:cum,unit,'as-of':D});
  Object.assign(check,{start:date(finish,3),finish:date(finish,17),bstart:date(finish,3),bfinish:date(finish,17),after:a.id});
  Object.assign(w,{status:'In progress',plannedQuantity:qty,completedQuantity:cum,unit,lastObservation:sc.date});
  if(key!=='housing-A')Object.assign(comp,{quantity:qty,unit});
  Object.assign(req,{title:sc.title+' · reviewed interface and hold-point acceptance',need:'Complete the remaining '+(qty-cum)+' '+unit+'; close linked interface and inspection records before handover',have:cum+' / '+qty+' '+unit+' reported; no acceptance',status:'Open'});
  Object.assign(mat,{title:sc.title+' · first material lot',unit:matUnit,ordered,received,issued,location:key==='housing-A'?'Precinct A staging lane':w.name+' marked laydown',status:received>issued?'On hold':'Partly issued',need:start});
  const portion=(i,amount,state)=>({id:id('portion',key,p(i)),lot:'BR-APR-'+key.toUpperCase()+'-01',qty:amount,state,location:mat.location,owner:'Boreal Ridge Minerals (fictional)',custodian:'Logistics lead',packageId:w.id,componentId:m.component,evidence:id('delivery-note',key)});
  const parts=[];if(issued)parts.push(portion(1,issued,key==='access'||key==='services'||key==='housing-A'?'Installed':'Issued'));if(received-issued)parts.push(portion(2,received-issued,'Inspection hold'));
  mat.stock={version:1,legacyLocation:mat.location,externalHold:false,portions:parts,expected:{ordered,received,issued,status:mat.status,unit:mat.unit,location:mat.location,po:mat.po}};
  Object.assign(rfi,{title:sc.title+' · interface clarification',question:sc.note,days:key==='distribution'?5:2,cost:'TBD',status:'Open',due:'2027-04-23'});
  Object.assign(action,{title:'Review '+sc.title.toLowerCase()+' and evidence',due:'2027-04-21',status:'Open'});
  Object.assign(risk,{title:sc.title+' · outstanding interface / delivery risk',cause:sc.note,effect:'Next workface release may be delayed',response:'Review inspection and interface status before further release'});
  sub.title=sc.title+' · inspection package';sub.status='Under review';sub.due='2027-04-21';doc.title=sc.title+' · inspection and progress dossier';doc.status='Draft';
  const target=base+'--'+sc.target,detail=db['model-elements'].find(x=>x.id===target);if(!detail)throw Error('Photo model target missing '+target);const [x,y]=sc.camera,compass=(Math.atan2(sc.look[0]-x,sc.look[1]-y)*180/Math.PI+360)%360;
  const fix={latitude:50.185+y/111320,longitude:-86.53+x/(111320*Math.cos(50.185*Math.PI/180)),accuracy:6,source:'Fictional modeled camera position; not a GPS measurement'};
  const field=id('field-rich',key),evidence=id('delivery-note',key),capture={id:field,project:P,type:sc.type,title:sc.title,at:sc.date,location:w.name,fix,compass:Math.round(compass),by:sc.by,notes:sc.note+' Synthetic, model-derived demonstration image; not a site photograph or approval.',note:sc.note,photo:{name:sc.asset,latitude:fix.latitude,longitude:fix.longitude,accuracy:fix.accuracy,synthetic:true,source:'Model-derived fictional visual'},fields:{description:sc.status,forecast:finish,percent:round(cum/qty*100),quantity:cum,unit},about:[{model:P,element:target,how:'selected'}],links:join(w.id,a.id,req.id,mat.id,rfi.id,action.id,evidence),demoImage:{asset:sc.asset,caption:sc.caption,modelElement:target,camera:sc.camera,look:sc.look,synthetic:true}};
  db['field-reports'].push(capture);append('messages',id('message-rich',key),{kind:'field-report',capture,photo:'/2/demo/longlac-camp/photos/'+sc.asset,thread:field,who:sc.by,at:sc.at,text:sc.title+' · synthetic model-derived illustration',place:w.name,cites:[field,w.id,a.id],apply:'',report:field,base:'','reply-to':'',undo:false});for(const x of [a,w,req,mat,rfi,action,risk,doc])links(x,field);
  append('documents',evidence,{title:sc.title+' · sample delivery/field evidence',number:'BR-APR-'+key.toUpperCase()+'-01',revision:'0',status:'Draft',owner:'Jamie Roy',wbs:w.id,links:join(field,mat.id,req.id),fictional:true});
  append('time',id('time-rich',key),{person:sc.by,scope:w.id,date:D,hours:8,status:'Submitted',note:'Field coordination and progress walkdown',links:join(field,a.id)});
  append('round-plans',id('round-rich',key),{title:sc.title+' follow-up',category:'Workface',cadence:'Daily',owner:sc.by,location:w.name,instructions:'Review linked field observation and open actions; no work approval implied.',first:D,until:'2027-04-30',active:true,links:join(field,w.id,action.id)});
 }
 // Record the exact illustrative 19-Apr model-stage geometry that drives
 // the six image references, alongside the complete intended design. These
 // shapes are separate from design solids; never sum the two.
 for(const sc of CAMP_PHOTO_SCENES){
  const root=es.get(id('el',sc.key,sc.tag)),group=db['model-elements'].filter(e=>e.macroOf===root.id);root.asOf=D;root.asOfBasis=sc.status;root.asOfStaging=[];
  for(const e of group){const st=e.stage;let sh=e.shapes.map(x=>x.slice());
   if(sc.key==='access'){
    if(!['formation','marker'].includes(st)||e.id.includes('remaining'))sh=[];
    else if(e.id.includes('shoulders'))sh=sh.map(b=>box(b[0],b[1],b[2],Math.min(b[3],-96),b[4],b[5]));
    else if(st==='marker'&&e.chainage>250)sh=[];
   }else if(sc.key==='power'){
    if(st==='foundation')sh=sh.slice(0,2);else if(st!=='equipment'||e.unit>2)sh=[];
   }else if(sc.key==='water'){
    if(st==='foundation')sh=sh.slice(0,1);else if(st==='equipment'&&e.unit<=2){root.asOfStaging.push(...sh.map(b=>({source:e.id,box:box(b[0]+25,b[1]+25,b[2]-5,b[3]-5,.5,b[5]-b[4]+.5),colour:e.colour,stage:'Receiving hold on temporary dunnage'})));sh=[]}else sh=[];
   }else if(sc.key==='services'){
    sh=st==='foundation'?sh.map(b=>box(b[0],b[1],b[2],b[2]+(b[3]-b[2])*1850/6500,b[4],b[5])):[];
   }else if(sc.key==='distribution'){
    if(st==='excavation'||st==='marker')sh=sh.map(b=>box(b[0],Math.min(b[1],b[0]+(st==='marker'?38:32)),b[2],b[3],b[4],b[5]));else sh=[];
   }else if(sc.key==='housing-A'){
    if(st==='foundation')sh=sh.map(b=>box(b[0],b[1],b[2],b[2]+(b[3]-b[2])*.39,b[4],b[5]));
    else if(!['modules','cladding'].includes(st)||e.level!==1||![1,2,3,4,14,15,16,17].includes(+e.room))sh=[];
   }
   e.asOf=D;e.asOfShapes=sh;e.asOfBasis='Fictional staging illustration, not surveyed installation or acceptance';
  }
  if(sc.key==='housing-A'){const e=group.find(e=>e.room==='01'&&e.stage==='modules'),b=e.box,w=b[1]-b[0],l=b[3]-b[2],h=b[5]-b[4];for(let j=0;j<4;j++)root.asOfStaging.push({source:e.id,box:box(-174+j*(w+.8),-174+j*(w+.8)+w,-220,-220+l,.4,.4+h),colour:e.colour,stage:'Delivered module in temporary staging position; no additional installed quantity'})}
  if(sc.key==='distribution'){const source=group.find(e=>e.stage==='pipe'),b=source.box,dx=b[1]-b[0];for(let j=0;j<4;j++)root.asOfStaging.push({source:source.id,box:box(b[0]+1,b[0]+dx+1,b[2]-7-j*.6,b[3]-7-j*.6,.18,.53),colour:C.pipe,stage:'Received pipe bundle on hold, not installed'})}
 }
 // Close planning date gaps caused by realistic sequential workfaces.
 // Preserve durations and actual starts; propagate the predecessor finishes
 // into the future dates and per-area / occupancy handover milestones.
 const allActs=new Map(db.activities.map(a=>[a.id,a])),done=new Set(),visiting=new Set();
 for(let i=2;i<=4;i++){const wave=allActs.get(id('act','wave',i));seq(wave,id('act','wave',i-1))}
 function reconcile(a){
  if(done.has(a.id))return;if(visiting.has(a.id))throw Error('Boreal network cycle '+a.id);visiting.add(a.id);
  let earliest=a.start;for(const k of String(a.after||'').split(',').map(x=>x.trim()).filter(Boolean)){const prev=allActs.get(k);if(!prev)throw Error('Boreal predecessor missing '+k);reconcile(prev);earliest=[earliest,date(prev.finish,1)].sort().at(-1)}
  if(!a['actual-start']&&earliest>a.start){const dur=Math.round((Date.parse(a.finish)-Date.parse(a.start))/864e5);a.start=earliest;a.finish=date(earliest,dur);a.bstart=a.start;a.bfinish=a.finish}
  visiting.delete(a.id);done.add(a.id);
 }
 for(const a of allActs.values())reconcile(a);
 for(const milestone of db.milestones){if(milestone.activity){milestone.date=allActs.get(milestone.activity)?.finish||milestone.date;continue}const key=milestone.id.replace('lc-milestone-',''),rs=db.activities.filter(a=>a.id.startsWith(id('act',key,'check')));if(rs.length)milestone.date=rs.map(a=>a.finish).sort().at(-1)}
 for(const delivery of db.deliverables){const [,key,tag]=delivery.id.match(/^lc-deliverable-(.+)-(\d\d)$/)||[];const check=allActs.get(id('act',key, 'check',tag));if(check)delivery.due=check.finish}
 // Quantities in the specialist workspace share source WBS, activity and
 // component IDs. Claims remain pending until an authorized user reviews
 // them; planned physical amounts are never multiplied by detail geometry.
 for(const m of macros){
  const [,key,tag]=m.id.match(/^lc-el-(.+)-(\d\d)$/),comp=cs.get(m.component),a=acts.get(comp.activity),w=ws.get(comp.wbs),isHousing=key.startsWith('housing-'),scenario=CAMP_PHOTO_SCENES.find(s=>s.key===key&&s.tag===tag),active=scenario&&states[key];
  const measure=id('measure',key,tag),planned=active?active[0]:isHousing?50:Number(w.plannedQuantity),unit=active?active[2]:isHousing?'module':String(w.unit);
  if(!(planned>0))continue;
  append('progress-measures',measure,{title:m.element+' · '+unit+' installation',package:w.id,activity:a.id,component:comp.id,planned,unit,budget:null,labourRate:120,equipmentRate:null,basis:'Illustrative quantity basis derived from the named macro workface; verify against released quantities and source dossier.',steps:[{id:'step-1',title:'Placed / installed',weight:85},{id:'step-2',title:'Inspection and handover reviewed',weight:15}],created:'2027-04-01',by:'Cameron James',status:'Defined',links:join(w.id,a.id,comp.id)});
  if(active){const field=id('field-rich',key),claim=id('claim',key,tag,D);append('progress-claims',claim,{title:m.element+' · reported progress '+D,measure,package:w.id,activity:a.id,component:comp.id,date:D,by:scenario.by,step:'step-1',unit,quantity:active[1],hours:null,equipmentHours:null,crew:'',equipment:'',report:field,note:scenario.status+'; pending quantity review; not a certified claim.',quantityStatus:'Pending',hoursStatus:'Not entered',equipmentStatus:'Not entered',links:join(measure,w.id,a.id,comp.id,field)})}
 }
 append('daily',id('daily','20270419'),{title:'Boreal Ridge construction report · 19APR2027',date:D,day:D,weather:'Cloudy, 4 °C · fictional spring thaw',status:'Draft',summary:'Six active workfaces; 220 m south access formation, two temporary power pads, one water tank base, 1,850 m² dining slab, 32 m utility corridor and eight accommodation modules reported. No accommodation turnover. Six linked coordination/quality actions outstanding.',by:'Morgan Rivers',links:join(CAMP_PHOTO_SCENES.map(s=>id('field-rich',s.key))),headcount:162});
 return db;
}
