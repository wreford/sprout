import {enrichCamp,CAMP_RICH_VERSION} from "./rich.js";
// Fictional remote northern Ontario camp. Independent project, program,
// portfolio, contractors, workers and record IDs. No Harbour Island input.
// The location is a deliberately illustrative map anchor, not land tenure,
// surveyed coordinates or a proposed actual development.
export const CAMP='longlac-camp', CAMP_PORTFOLIO='boreal-infrastructure', CAMP_PROGRAM='north-operations-program', CAMP_DATE='2027-04-19';
const own=(id,obj)=>({id,project:CAMP,...obj});
const code=(...parts)=>['lc',...parts].join('-'), pad=(n,w=2)=>String(n).padStart(w,'0');
const date=(s,days)=>new Date(Date.parse(s+'T12:00:00Z')+86400000*days).toISOString().slice(0,10);
const anchor={latitude:50.185,longitude:-86.53,turn:0};
const fieldFix=box=>({latitude:anchor.latitude+(box[2]+box[3])/2/111320,longitude:anchor.longitude+(box[0]+box[1])/2/(111320*Math.cos(anchor.latitude*Math.PI/180)),accuracy:12});
const roles=[
 ['project','Morgan Rivers','Project manager'],['civil','Avery Pelletier','Civil manager'],['modular','Casey Boucher','Modular construction manager'],
 ['power','Jordan McKay','Electrical superintendent'],['water','Robin Caron','Water systems manager'],['logistics','Jamie Roy','Logistics lead'],
 ['assurance','Riley Levesque','Quality manager'],['environment','Taylor Brooks','Environmental lead'],['commissioning','Sam Bennett','Commissioning lead'],
 ['camp','Alex Chen','Camp operations manager'],['safety','Drew Patel','Safety lead'],['controls','Cameron James','Project controls lead']
];
const firms=[
 ['owner','Boreal Ridge Minerals (fictional)','Owner'],['civil','Northern Aggregate Works (fictional)','Civil contractor'],
 ['modular','Aurora Modular Systems (fictional)','Modular supplier'],['mechanical','Spruce Mechanical (fictional)','Mechanical contractor'],
 ['electrical','Northshield Power (fictional)','Electrical contractor'],['transport','Tamarack Freight (fictional)','Logistics contractor'],
 ['water','Clear Springs Process Systems (fictional)','Process supplier'],['camp','Pine Hearth Camp Services (fictional)','Camp operator'],
 ['quality','Shield Field Testing (fictional)','Testing contractor'],['engineering','Marten Engineering (fictional)','Designer']
];
export function baseCampData(){
 const db=Object.fromEntries(['portfolios','programs','projects','wbs','model-sites','model-elements','components','activities','milestones','requirements','assumptions','risks','rfis','actions','issues','decisions','commitments','packages','submittals','documents','deliverables','inventory','field-reports','punch','meetings','daily','round-plans','contacts','orgs','positions','grants','time','sops','changes','lessons','laydown','camp-workers','camp-beds','progress-measures','progress-claims','model-federation-sources','quotes','invoices','transmittals','permits','safety','toolbox-talks','fleet','standards','factors','modules','surface-models','site-gis-layers','flex-jobs','monthly-reports','proposals','opportunities','interactions'].map(k=>[k,[]]));
 const add=(k,id,r)=>{const x=own(id,r);db[k].push(x);return x};
 const owner=k=>roles.find(x=>x[0]===k)?.[1]||roles[0][1], roleID=k=>code('person',k), orgID=k=>code('org',k);
 db.portfolios.push({id:CAMP_PORTFOLIO,title:'Boreal Ridge infrastructure portfolio',name:'Boreal Ridge infrastructure portfolio',summary:'Fictional northern infrastructure investment portfolio.',owner:owner('project')});
 db.programs.push({id:CAMP_PROGRAM,title:'Northern mine establishment program',name:'Northern mine establishment program',portfolio:CAMP_PORTFOLIO,parent:CAMP_PORTFOLIO,owner:owner('project'),summary:'Camp, logistics and enabling infrastructure; mine operations are outside this project.'});
 const project={id:CAMP,title:'Boreal Ridge Mining Camp',client:'Boreal Ridge Minerals (fictional)',kind:'Remote mining workforce camp, 4,000 planned residents',city:'North of Longlac, Ontario (fictional location)',phase:'Construction',portfolio:CAMP_PORTFOLIO,program:CAMP_PROGRAM,parent:CAMP_PROGRAM,budget:420000000,forecast:437000000,start:'2027-01-04',finish:'2028-09-29',pm:owner('project'),health:'watch',summary:'Eight accommodation precincts, each 500 beds, with independent utilities, logistics, dining and services. Staged turnover in four waves of 1,000 beds.',capacity:4000,projectType:'Mining workforce accommodation and infrastructure',fictional:true,indirect:125000,hourRate:120,delay:{time:{on:true,low:100000,likely:125000,high:160000,per:'working day',basis:'Illustrative camp construction general conditions'}}};
 db.projects.push(project);
 for(const [k,name,type] of firms)add('orgs',orgID(k),{name,type,city:'Northern Ontario',relationship:k==='owner'?'Owner':'Fictional project supplier',owner:owner('logistics')});
 roles.forEach(([k,name,role],i)=>{add('contacts',roleID(k),{name,role,org:orgID(k==='project'?'owner':k==='civil'?'civil':k==='modular'?'modular':k==='power'?'electrical':k==='water'?'water':k==='camp'?'camp':'owner')});add('positions',code('position',k),{title:role,'reports-to':i?code('position','project'):'','held-by':roleID(k),'held-from':'2027-01-04'})});
 add('model-sites',CAMP,{model:CAMP,title:project.title,latitude:anchor.latitude,longitude:anchor.longitude,turn:0,lot:[],coordinateBasis:'Illustrative site-local grid in metres; not surveyed and not an actual lease or proposed mine.'});
 add('wbs',CAMP,{parent:'',name:project.title,type:'Project',owner:owner('project'),budget:project.budget,status:'In progress',program:CAMP_PROGRAM,portfolio:CAMP_PORTFOLIO});
 const areas=[
  ['access','Access and laydown','Civil','civil',32000000,[-720,-460,-320,320,0,2]],
  ['power','Temporary and permanent power','Electrical','power',47000000,[-410,-260,220,340,0,14]],
  ['water','Potable water and wastewater systems','Mechanical','water',41000000,[-410,-220,-340,-220,0,13]],
  ['services','Dining, medical, recreation and administration','Building','camp',62000000,[-170,170,-65,65,0,14]],
  ['distribution','Utility corridors and site services','Civil','civil',38000000,[-210,410,-250,-225,0,3]]
 ];
 // 8 precincts, 5 buildings each, 100 beds per building.
 for(let i=0;i<8;i++){const row=Math.floor(i/4),col=i%4,x=-180+col*200,y=row?95:-205;areas.push(['housing-'+String.fromCharCode(65+i),'Accommodation precinct '+String.fromCharCode(65+i),'Modular','modular',25000000,[x,x+175,y,y+115,0,10]])}
 const scopeIds=[],areaBy=new Map();
 function act(id,name,wbs,day,finish,crew,size,ownerKey,pct=0,after=[]){
  const a=add('activities',id,{name,wbs,start:day,finish,pct,crew,size,owner:owner(ownerKey),bstart:day,bfinish:finish,after:after.join(', '),status:pct===100?'Done':pct?'In progress':'Not started',fastest:Math.max(1,Math.round((Date.parse(finish)-Date.parse(day))/864e5*.55)),slowest:Math.max(1,Math.round((Date.parse(finish)-Date.parse(day))/864e5*1.15))}); if(pct>0){a['actual-start']=day;if(pct===100)a['actual-finish']=finish}return a;
 }
 function element(key,label,box,ifc,kind,activity,wbs,opts={}){
  const id=code('el',key),comp=code('component',key);
  add('model-elements',id,{model:CAMP,element:label,colour:kind==='Modular'?'#86b8cb':kind==='Electrical'?'#d2ab6b':kind==='Mechanical'?'#78b4ac':'#b0b4a8',box,shapes:[box],ifc,component:comp,...opts});
  add('components',comp,{name:label,part:label,ifc,wbs,activity,modelElement:id,quantity:opts.beds||1,unit:opts.beds?'bed':'each',cost:opts.cost||0,maintainer:'Camp operations',links:[id,activity,wbs].filter(Boolean).join(', ')});
  return {id,comp};
 }
 for(const [key,title,discipline,ownerKey,budget,bounds] of areas){
  const cwa=code('cwa',key),cwp=code('cwp',key),ewp=code('ewp',key),pwp=code('pwp',key);
  areaBy.set(key,{cwa,cwp,ewp,pwp,title,discipline,ownerKey,bounds});
  add('wbs',cwa,{parent:CAMP,name:title,type:'CWA',discipline,owner:owner(ownerKey),budget,status:'Planned',box:bounds});
  add('wbs',cwp,{parent:cwa,name:title+' construction',type:'CWP',discipline,owner:owner(ownerKey),budget,status:'Planned'});
  add('wbs',ewp,{parent:cwp,name:title+' engineering',type:'EWP',discipline,owner:owner('assurance'),status:'Under review'});
  add('wbs',pwp,{parent:cwp,name:title+' procurement',type:'PWP',discipline,owner:owner('logistics'),status:'Planned'});
  const engineering=act(code('act',key,'design'),title+' detailed design',ewp,'2027-01-04','2027-03-31','Design',12,'assurance',100);
  const procure=act(code('act',key,'supply'),title+' procurement and fabrication',pwp,'2027-04-01','2027-07-30','Supply chain',15,'logistics',20,[engineering.id]);
  const isHousing=key.startsWith('housing-'),count=isHousing?5:5;
  const source=key==='access'?[]:[code('act','access','install','01')];
  for(let j=0;j<count;j++){
   const tag=pad(j+1),iwp=code('iwp',key,tag),prefix=isHousing?title+' building '+tag:title+' segment '+tag;
   const begin=date('2027-08-02',isHousing?(key.at(-1).charCodeAt(0)-65)*21+j*7:j*14);
   const end=date(begin,isHousing?49:56),qty=isHousing?100:1;
   const install=act(code('act',key,'install',tag),prefix+' installation',iwp,begin,end,discipline+' crew',isHousing?48:64,ownerKey,0,[procure.id,...source]);
   if(key==='access'&&j===0){install.start='2027-03-01';install.finish='2027-05-14';install.bstart=install.start;install.bfinish=install.finish;install.predecessors=[];install.after='';install.pct=35;install.status='In progress';install['actual-start']=install.start}
   const check=act(code('act',key,'check',tag),prefix+' inspection and handover',iwp,date(install.finish,3),date(install.finish,17),discipline+' review',8,'commissioning',0,[install.id]);
   const w=add('wbs',iwp,{parent:cwp,name:prefix,type:'IWP',discipline,owner:owner(ownerKey),budget:Math.round(budget/count),status:key==='access'&&j===0?'In progress':'Planned',control:install.id,activity:install.id,plannedQuantity:qty,unit:isHousing?'bed':'each'});
   const [x0,x1,y0,y1]=bounds;
   const width=isHousing?28:(x1-x0)/count-4, xx=x0+j*(x1-x0)/count;
   const box=[xx,xx+width,y0+4,y1-4,1,isHousing?9:Math.max(3,bounds[5])];
   const e=element(key+'-'+tag,prefix,box,isHousing?'IfcBuilding':'IfcBuildingElementProxy',discipline,install.id,iwp,{beds:isHousing?100:0,cost:w.budget});
   w.modelElementIds=[e.id];w.componentIds=[e.comp];
   scopeIds.push({key,tag,iwp,install,check,e,qty,prefix,ownerKey,discipline,isHousing,box});
   // 4,000 independently allocated illustrative beds and resident assignments.
   if(isHousing){
    const precinct=key.at(-1).toUpperCase();
    for(let bed=1;bed<=100;bed++){
     const bedID=code('bed',precinct.toLowerCase(),tag,pad(bed,3)),num=db['camp-workers'].length+1,workerID=code('worker',pad(num,4)),trade=['Civil','Mechanical','Electrical','Mining operations','Logistics','Camp services','Quality','Maintenance'][(num-1)%8];
     add('camp-beds',bedID,{title:'Precinct '+precinct+' / '+tag+' / bed '+pad(bed,3),precinct,building:e.id,package:iwp,room:pad(Math.ceil(bed/2),2),slot:bed%2?'A':'B',status:'Planned',resident:workerID,links:[iwp,e.id,workerID].join(', ')});
     add('camp-workers',workerID,{title:'Resident '+pad(num,4),rosterCode:'WR-'+pad(num,4),trade,rotation:num%2?'Rotation A':'Rotation B',bed:bedID,precinct,package:iwp,status:'Planned allocation',links:[bedID,iwp].join(', ')});
    }
   }
   const ri=code('req',key,tag),sub=code('sub',key,tag),doc=code('doc',key,tag),contract=code('contract',key),packageID=code('design',key);
   add('requirements',ri,{title:prefix+' accepted handover checklist',source:'Fictional owner requirements · approved checklist required',verify:'Inspection / test',need:isHousing?'100 configured beds plus reviewed service and life-safety interfaces':'Verified scope and accepted interface checks',have:'Pending',status:'Open',owner:owner('assurance'),links:[iwp,check.id,e.comp,doc].join(', ')});
   add('submittals',sub,{title:prefix+' installation and inspection package',from:orgID(isHousing?'modular':discipline==='Electrical'?'electrical':discipline==='Mechanical'?'mechanical':'civil'),spec:'Project specification · illustrative',reviewer:owner('assurance'),rev:'A',status:j===0?'Under review':'Not yet due',due:date(begin,-35),links:[iwp,ri,packageID].join(', ')});
   add('documents',doc,{title:prefix+' turnover dossier',number:'LC-'+key.toUpperCase()+'-'+tag,revision:'A',rev:'A',status:'Draft',owner:owner('commissioning'),wbs:iwp,links:[ri,check.id,iwp].join(', ')});
   add('deliverables',code('deliverable',key,tag),{title:prefix+' turnover dossier',contract,wbs:iwp,obligation:ri,owner:owner('commissioning'),due:check.finish,status:'Not submitted',links:[doc,ri,check.id].join(', ')});
   add('inventory',code('mat',key,tag),{title:isHousing?prefix+' accommodation modules':prefix+' material kit',unit:isHousing?'module':'lot',ordered:isHousing?50:1,received:0,issued:0,location:'Supplier yard',po:contract,need:begin,status:'Ordered',wbs:iwp,links:[iwp,procure.id,sub].join(', ')});
  }
  add('packages',code('design',key),{title:title+' design package',discipline,firm:orgID('engineering'),rev:'B',status:'Under review',planned:'2027-03-31',forecast:'2027-04-30',cwp,links:[engineering.id,cwa].join(', ')});
  add('commitments',code('contract',key),{title:title+' delivery contract',vendor:orgID(isHousing?'modular':ownerKey==='power'?'electrical':ownerKey==='water'?'water':ownerKey==='camp'?'camp':'civil'),kind:'Subcontract',wbs:cwp,budget,value:Math.round(budget*.86),invoiced:Math.round(budget*.12),status:'Committed',awarded:'2027-02-15',links:[cwa,pwp,procure.id].join(', ')});
  add('milestones',code('milestone',key),{wbs:cwa,title:title+' handover',date:db.activities.filter(a=>a.wbs.startsWith(code('iwp',key))).map(a=>a.finish).sort().at(-1),done:false});
  const risk=code('risk',key),assum=code('assumption',key),rfi=code('rfi',key),issue=code('issue',key),action=code('action',key),meeting=code('meeting',key),first=scopeIds.find(x=>x.key===key);
  const concern=isHousing?'Module deliveries competing for unloading space':key==='access'?'Spring thaw access and delivery interruption':key==='power'?'Generator and permanent feeder interface delay':key==='water'?'Water treatment equipment delivery and commissioning interface':key==='services'?'Kitchen and medical fit-out sequencing':'Utility corridor interface and staged connection';
  add('risks',risk,{title:title+' – '+concern,cause:'Remote supply chain and weather-sensitive logistics',effect:'Delayed commissioning and staged occupancy',p:3,i:3,cost:750000,days:10,status:'Open',owner:owner(ownerKey),response:'Review delivery windows, buffer inventory and staged installation plan',links:[first.iwp,first.install.id,rfi].join(', ')});
  add('assumptions',assum,{title:title+' working access and delivery window',basis:'Fictional planning assumption; validate against supplier and condition reports',owner:owner('logistics'),made:'2027-01-12',verify:'2027-05-05',status:'Open',ifwrong:'Review procurement and installation dates before releasing work',links:[procure.id,risk].join(', ')});
  add('rfis',rfi,{title:title+' interface clarification',question:'Confirm current coordination drawing and applicable interface requirements before detailed work packaging.',discipline,raised:owner(ownerKey),to:owner('assurance'),on:'2027-04-04',due:'2027-04-24',status:'Open',court:'Designer',cost:'TBD',days:5,expected:'2027-04-26',answerHours:4,links:[first.iwp,first.install.id,risk,issue].join(', ')});
  add('issues',issue,{title:concern,owner:owner(ownerKey),raised:'2027-04-12',status:'Open',priority:'Medium',links:[rfi,action,first.e.id].join(', ')});
  add('actions',action,{title:'Review '+title.toLowerCase()+' interfaces and outstanding checks',owner:owner(ownerKey),due:'2027-04-26',status:'Open',from:meeting,links:[rfi,issue,first.iwp].join(', ')});
  add('meetings',meeting,{title:title+' weekly coordination',kind:'Planning',on:'2027-04-14',chair:owner(ownerKey),attendees:[owner(ownerKey),owner('assurance'),owner('logistics')].join(', '),status:'Issued',items:[['Action','Review interface before work package issue',action],['Info','Delivery window and unresolved design question',rfi]]});
  add('punch',code('punch',key),{title:title+' – verify temporary identification labels',location:title,trade:discipline,due:'2027-04-28',status:'Open',owner:owner(ownerKey),links:[first.e.comp,first.iwp,issue].join(', ')});
  add('field-reports',code('field',key),{type:'observation',title:title+' coordination walkdown',at:'2027-04-18T13:00:00Z',location:title,fix:fieldFix(first.box),by:owner(ownerKey),note:'Fictional inspection note: confirm current workface and outstanding interface before planning work.',about:[{model:CAMP,element:first.e.id,how:'selected'}],links:[first.iwp,action].join(', ')});
  add('time',code('time',key),{person:owner(ownerKey),scope:first.iwp,date:'2027-04-18',hours:8,status:'Submitted',note:'Planning and coordination'});
  add('laydown',code('laydown',key),{title:title+' staged delivery buffer',box:[bounds[0],bounds[0]+20,bounds[2]-10,bounds[2]],from:'2027-04-19',until:'2028-09-29',links:[cwa,cwp].join(', ')});
 }
 // Integrated milestone plan: four system handover waves, each at 1,000 beds.
 for(let i=0;i<4;i++){
  const target=scopeIds.filter(x=>x.isHousing&&Math.floor((x.key.at(-1).charCodeAt(0)-65)/2)===i);
  const tEnd=target.map(x=>x.check.finish).sort().at(-1);
  const support=scopeIds.filter(x=>!x.isHousing).map(x=>x.check.id);
  const a=act(code('act','wave',i+1),'Occupancy wave '+(i+1)+' · cumulative '+((i+1)*1000)+' beds',CAMP,date(tEnd,1),date(tEnd,1),'Commissioning',0,'commissioning',0,[...target.map(x=>x.check.id),...support]);
  a['activity-type']='Milestone';
  add('milestones',code('milestone','wave',i+1),{wbs:CAMP,title:'Wave '+(i+1)+' · '+((i+1)*1000)+' planned beds available',date:a.finish,done:false,activity:a.id});
 }
 add('sops',code('sop','handover'),{title:'Camp handover review',owner:owner('commissioning'),rev:'A',effective:'2027-04-01',review:'2027-10-01',phase:'Construction',notes:'Fictional procedure placeholder. No operational authorization.'});
 add('lessons',code('lesson','module-staging'),{title:'Separate arrival slots and storage space',category:'Planning',happened:'Illustrative planning review identified delivery queue constraints',learned:'Coordinate delivery sequence with the unloading crew and confirmed laydown availability.',owner:owner('logistics')});
 add('daily',code('daily','20270418'),{title:'Construction report · 18APR2027',date:'2027-04-18',day:'2027-04-18',weather:'Cloudy (fictional)',status:'Draft',summary:'Access works in progress; staging and housing design review ongoing.',by:owner('civil')});
 // Scale and traceability are validated by tests, not visual placeholders.
 return db;
}
export function campData(){return enrichCamp(baseCampData())}
export function campSeedRows(){
 const db=campData(),lists=Object.keys(db);
 return [...lists.flatMap(k=>db[k].map((r,i)=>[k,r.id,r,i])),['meta','kinds',{id:'kinds',workspace:CAMP,list:lists,version:CAMP_RICH_VERSION},0]];
}
export function campPast(rows,serialize=JSON.stringify){
 const at=Date.parse(CAMP_DATE+'T12:00:00Z');
 return rows.map(([k,id,r])=>[at,k,id,serialize(r),null]);
}

// An upgrade is a deterministic plan against the exact v10 seed, not a reset.
// Rows that differ from that original (including deletions) are preserved.
// If a principal workface/element/activity was changed or deleted, its
// related new model components and illustrative evidence are withheld too.
const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const tuple=(k,id)=>k+'\0'+id;
export function campUpgradePlan(live,history){
 const original=baseCampData(),revised=campData(),old=new Map(Object.entries(original).flatMap(([k,rs])=>rs.map(r=>[tuple(k,r.id),r]))),current=new Map(live.map(([k,id,data,pos])=>[tuple(k,id),{r:typeof data==='string'?JSON.parse(data):data,pos}])),pastIds=new Set(history.map(([k,id])=>tuple(k,id)));
 const touched=(k,id)=>{const base=old.get(tuple(k,id)),now=current.get(tuple(k,id));return !!base&&(!now||!equal(base,now.r))};
 const blocked=new Set(),scopes=new Map();
 for(const e of original['model-elements']){
  const match=e.id.match(/^lc-el-(.+)-(\d\d)$/);if(!match)continue;const [,key,tag]=match;
  const component=e.component,work=idFor('iwp',key,tag),activity=idFor('act',key,'install',tag),check=idFor('act',key,'check',tag);
  const critical=[['model-elements',e.id],['components',component],['wbs',work],['activities',activity],['activities',check],['inventory',idFor('mat',key,tag)],['requirements',idFor('req',key,tag)],['documents',idFor('doc',key,tag)],['submittals',idFor('sub',key,tag)]];
  if(critical.some(([k,id])=>touched(k,id)))blocked.add(e.id);
  for(const [,id] of critical)scopes.set(id,e.id);
  for(const name of ['measure','claim'])scopes.set(idFor(name,key,tag),e.id);
  if(tag==='01'){for(const name of ['rfi','action','risk','field-rich','message-rich','delivery-note','time-rich','round-rich'])scopes.set(idFor(name,key),e.id);scopes.set(idFor('act',key,'early-release'),e.id)}
 }
 const related=r=>{
  if(r.macroOf&&blocked.has(r.macroOf))return true;
  const candidates=[r.id,r.wbs,r.package,r.activity,r.component,r.modelElement,r.detailOf,r.control,r.capture?.id,r.report,...String(r.links||'').split(',').map(s=>s.trim())];
  if(r.id?.includes('--'))candidates.push(r.id.split('--')[0]);
  for(const x of candidates.filter(Boolean))if(blocked.has(scopes.get(x)||x))return true;
  return false;
 };
 // A historical deletion can never become a new seeded row or a dangling
 // reference added to a record by the importer.
 const deleted=new Set([...pastIds].filter(x=>!current.has(x)).map(x=>x.split('\0')[1]));
 const references=r=>[r.detailOf,r.macroOf,r.wbs,r.package,r.activity,r.modelElement,r.component,r.control,r.report,r.capture?.id,...String(r.links||'').split(',').map(s=>s.trim())].filter(Boolean);
 const nextPos=new Map();for(const [k,, ,pos] of live)nextPos.set(k,Math.max(nextPos.get(k)||0,(Number(pos)||0)+1));
 const added=[],updated=[];
 for(const [kind,rs] of Object.entries(revised))for(const row of rs){
  const key=tuple(kind,row.id),base=old.get(key),now=current.get(key);
  if(related(row)||references(row).some(x=>deleted.has(x)))continue;
  if(!base){if(!now&&!pastIds.has(key)){const pos=nextPos.get(kind)||0;nextPos.set(kind,pos+1);added.push([kind,row.id,row,pos])}}
  else if(now&&equal(base,now.r)&&!equal(base,row))updated.push([kind,row.id,row,now.pos]);
 }
 // Remove new rows whose linked new deterministic row was withheld.
 // Existing foreign/user-defined references are not treated as new rows.
 const revisedIds=new Set(Object.values(revised).flat().map(r=>r.id)),liveIds=new Set(live.map(([,id])=>id));
 let dropped=true;
 while(dropped){dropped=false;const proposed=new Set([...liveIds,...added.map(([,id])=>id)]);for(let i=added.length-1;i>=0;i--)if(references(added[i][2]).some(x=>revisedIds.has(x)&&!proposed.has(x))){added.splice(i,1);dropped=true}}
 const proposed=new Set([...liveIds,...added.map(([,id])=>id)]);
 return {added,updated:updated.filter(([,id,r])=>!references(r).some(x=>revisedIds.has(x)&&!proposed.has(x))),blocked:[...blocked],version:CAMP_RICH_VERSION};
}
function idFor(...parts){return ['lc',...parts].join('-')}
