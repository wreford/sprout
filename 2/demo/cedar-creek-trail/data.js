// Fictional neighbourhood trail repair. Local metre grid with no surveyed
// coordinates, construction permit, engineering specification or sign-off.
export const TRAIL_PROJECT='cedar-creek-trail',TRAIL_PORTFOLIO='cedar-creek-greenway',TRAIL_PROGRAM='neighbourhood-trails',TRAIL_DATE='2027-05-14',TRAIL_VERSION=1;
const P=TRAIL_PROJECT,p=n=>String(n).padStart(2,'0'),id=(...x)=>['cedar-trail',...x].join('-'),join=a=>a.filter(Boolean).join(', '),r=n=>Math.round(n*100)/100;
const B=(...b)=>b.map(r);
export const creekX=y=>1.3*Math.sin(y/12)+.45*Math.cos(y/5);
export function elevation(x,y){
 const dx=x-creekX(y),bank=2.55-3.05*Math.exp(-((dx/4.7)**2)),rolling=.30*Math.sin(y/11)*Math.cos(x/15)+.15*Math.sin(x/7+y/18);
 return bank+rolling-.006*y;
}
// Detail only the fictional published envelope. No structural design or
// code-compliant clearance is implied by this visual decomposition.
export function refineTrailShapes(element,shapes){
 const key=String(element).replace('cedar-trail-el-','');
 if(/^rail-(south|north)$/.test(key)&&shapes.length===11){
  const [x0,x1,y0,y1,z0,z1]=shapes[0],base=shapes[1][4],top=shapes[0][4],w=y1-y0;
  return [...shapes,B(x0,x1,y0+.01,y1-.01,base+.10,base+.18),B(x0,x1,y0+.015,y1-.015,base+.56,base+.61),...Array.from({length:71},(_,i)=>B(x0+(i+1)*.25-.018,x0+(i+1)*.25+.018,y0+w*.25,y1-w*.25,base+.18,top))];
 }
 if(key==='bridge-beams'&&shapes.length===12){const q=[...shapes];q.push(B(-9,9,-.055,.055,2.39,2.59));return q}
 if(/^approach-(west|east)$/.test(key)&&shapes.length===1){
  const [x0,x1,y0,y1,z0,z1]=shapes[0],west=key.endsWith('west');
  // Small illustrative landings, then an approach rising to the deck.
  return Array.from({length:19},(_,i)=>{const x=x0+i*(x1-x0)/19,xx=x0+(i+1)*(x1-x0)/19,t=west?(i+1)/19:(19-i)/19,h=2.56+.26*t;return B(x,xx,y0,y1,h-.11,h)});
 }
 return shapes;
}
function surface(){
 const origin=[-40,-32],step=1,nx=81,ny=65,z=[];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)z.push(Math.round(elevation(origin[0]+i*step,origin[1]+j*step)*10));
 return {id:id('terrain'),project:P,model:P,name:'Cedar Creek illustrated stream valley',kind:'existing',origin,step,nx,ny,unit:'dm',z,waterLevel:.60,basis:'Fictional deterministic elevation grid, not surveyed ground or flood model'};
}
export function trailData(){
 const db=Object.fromEntries(['portfolios','programs','projects','wbs','activities','components','model-sites','model-elements','surface-models','requirements','actions','field-reports','messages','contacts','orgs','commitments','inventory','documents','milestones','round-plans','progress-measures','progress-claims'].map(k=>[k,[]]));
 const add=(k,key,row)=>{const v={id:key,project:P,...row};db[k].push(v);return v},owner='Morgan Bell',crew='Cedar Trail crew',root=P,cwa=id('cwa','crossing'),cwp=id('cwp','bridge');
 db.portfolios.push({id:TRAIL_PORTFOLIO,title:'Cedar Creek greenway',summary:'Fictional neighbourhood trail improvements'});
 db.programs.push({id:TRAIL_PROGRAM,parent:TRAIL_PORTFOLIO,portfolio:TRAIL_PORTFOLIO,title:'Neighbourhood trail renewal'});
 db.projects.push({id:P,portfolio:TRAIL_PORTFOLIO,program:TRAIL_PROGRAM,parent:TRAIL_PROGRAM,title:'Cedar Creek Footbridge',city:'Illustrative Ontario trail · fictional location',kind:'Small pedestrian trail crossing',summary:'One crew replaces a trail crossing with an 18 m modular footbridge and reinstates short approach paths.',owner,pm:owner,budget:148000,forecast:148000,start:'2027-05-03',finish:'2027-05-28',phase:'Construction',fictional:true});
 add('model-sites',P,{model:P,title:'Cedar Creek Footbridge',coordinateBasis:'Local fictional metres, height not geodetic; no real-world location.'});
 db['surface-models'].push(surface());
 for(const [key,name,role] of [['lead',owner,'Crew lead / coordinator'],['operator','Sam Rivera','Equipment operator'],['carpenter','Jamie Chen','Carpenter / installer'],['labour','Alex Roy','General trades']])add('contacts',id('person',key),{name,role,org:id('org','contractor'),crew});
 add('orgs',id('org','contractor'),{name:'Cedar Trail Works (fictional)',type:'Small civil contractor'});
 add('wbs',P,{name:'Cedar Creek Footbridge',type:'Project',parent:'',owner,budget:148000,program:TRAIL_PROGRAM});
 add('wbs',cwa,{name:'Creek crossing',type:'CWA',parent:root,owner,budget:148000,box:[-29,29,-7,7,0,4.5]});
 add('wbs',cwp,{name:'Trail crossing replacement',type:'CWP',parent:cwa,owner,budget:148000});
 const groups=[['prep','Prepare crossing and protect site',24000,'2027-05-03','2027-05-07'],['supports','Place west and east supports',52000,'2027-05-10','2027-05-17'],['bridge','Install bridge and restore trail',72000,'2027-05-18','2027-05-28']];
 groups.forEach(([k,name,budget,start,finish])=>add('wbs',id('iwp',k),{name,type:'IWP',parent:cwp,owner,budget,start,finish,status:k==='prep'?'Complete':k==='supports'?'In progress':'Planned'}));
 add('commitments',id('contract'),{title:'Cedar Creek pedestrian crossing · small works contract',vendor:id('org','contractor'),kind:'Lump sum',wbs:cwp,budget:148000,value:148000,invoiced:24000,forecast:148000,status:'Committed',awarded:'2027-04-23',links:join(groups.map(x=>id('iwp',x[0])))});
 const schedule=[
  ['prep','brief','Review released scope and mobilize','2027-05-03','2027-05-03',100,0],
  ['prep','boundary','Mark access and protection area','2027-05-04','2027-05-04',100,4],
  ['prep','setout','Record crossing set-out for review','2027-05-05','2027-05-05',100,4],
  ['prep','west-access','Lay temporary west approach','2027-05-06','2027-05-06',100,4],
  ['prep','east-access','Lay temporary east approach','2027-05-07','2027-05-07',100,4],
  ['supports','west-excavate','Prepare west support area','2027-05-10','2027-05-10',100,4],
  ['supports','west-base','West base preparation','2027-05-11','2027-05-11',100,4],
  ['supports','west-place','Place west support unit','2027-05-12','2027-05-12',100,4],
  ['supports','east-excavate','Prepare east support area','2027-05-13','2027-05-13',100,4],
  ['supports','east-base','East base preparation','2027-05-14','2027-05-14',50,4],
  ['supports','east-place','Place east support unit','2027-05-17','2027-05-17',0,4],
  ['bridge','delivery','Receive bridge assembly and review shipment','2027-05-18','2027-05-18',0,4],
  ['bridge','install','Position bridge assembly','2027-05-19','2027-05-19',0,4],
  ['bridge','deck','Complete pedestrian deck','2027-05-20','2027-05-21',0,4],
  ['bridge','rails','Complete edge protection','2027-05-24','2027-05-24',0,4],
  ['bridge','approaches','Restore both trail approaches','2027-05-25','2027-05-26',0,4],
  ['bridge','reinstatement','Remove temporary works and reinstate banks','2027-05-27','2027-05-27',0,4],
  ['bridge','handover','Complete inspection records and handover review','2027-05-28','2027-05-28',0,4]
 ];
 // A single fictional crew working across the two banks. These task notes
 // describe record scope; observed progress remains in actual dates and pct.
 const taskNotes={
  brief:'Morgan Bell briefs the four-person crew on the crossing replacement, temporary access and the planned May 28 handover review. Work limits and controlled public access are recorded separately.',
  boundary:'Record the crossing boundary and access review before temporary approaches are prepared. Keep the review associated with the access check.',
  setout:'Capture the crossing set-out record for review. This example does not contain a surveyed layout or engineering acceptance.',
  'west-access':'Prepare the west-side approach first so the crew can reach the west support area. The May 6 diary entry records this stage.',
  'east-access':'Prepare the east-side approach next. Both temporary approaches are included in the preparation package.',
  'west-excavate':'Prepare the west support workface. Record the task separately from the base preparation and subsequent placement.',
  'west-base':'Complete the west preparation record before the west support placement review.',
  'west-place':'Place the first supplied unit in the west workface. Retain the associated review and the material issue record; neither constitutes engineering acceptance.',
  'east-excavate':'Prepare the east workface after the west support is placed. Keep this task separate from the review of the prepared base.',
  'east-base':'The May 14 diary records work partway through. The east review must reconcile the checklist with the preparation observation before the planner records completion.',
  'east-place':'Do not record this task complete until the east-base predecessor and linked review are resolved. The second supplied unit is already received; its issue is separate.',
  delivery:'Supplier delivery is planned for May 18. Coordinate the slot, verify actual receipt in Materials, then record completion of this delivery task; a scheduled date is not a receipt.',
  install:'Position the supplied assembly only after prior planned tasks and receipt have been recorded. Material issue and installation completion are separate from engineering approval.',
  deck:'The planned deck work follows assembly positioning. Keep supplier information and the installation observation together for the linked document review.',
  rails:'Record the planned edge protection work after deck completion. Review requirements and actual inspection records separately.',
  approaches:'Restore the short trail connections to the two banks after bridge work. Do not infer public opening from a task status.',
  reinstatement:'Record temporary works removal and bank reinstatement separately from the final handover review.',
  handover:'The contractual target is May 28. Complete the inspection-record review before recording this task; a local planner completion does not reopen the trail.'
 };
 schedule.forEach(([k,key,name,start,finish,pct,size],i)=>{const row={name,notes:taskNotes[key],wbs:id('iwp',k),crew,size,owner,start,finish,bstart:start,bfinish:finish,pct,status:pct===100?'Done':pct?'In progress':'Not started',after:i?id('act',schedule[i-1][1]):''};if(pct)row['actual-start']=start;if(pct===100)row['actual-finish']=finish;add('activities',id('act',key),row)});
 groups.forEach(([k])=>{const w=db.wbs.find(x=>x.id===id('iwp',k)),acts=db.activities.filter(a=>a.wbs===w.id);w.control=acts[0].id;w.activityIds=acts.map(x=>x.id);});
 const C={trail:'#b5a389',mat:'#a59473',concrete:'#afb3b0',steel:'#73848b',wood:'#b49769',rail:'#888f8e',orange:'#dd9145',stone:'#8c9690'};
 const elems=[
  ['west-mats','West temporary path','prep','west-access','IfcSlab',[B(-29,-10,-1.5,1.5,2.53,2.68)],C.mat,57,'m²'],
  ['east-mats','East temporary path','prep','east-access','IfcSlab',[B(10,29,-1.5,1.5,2.53,2.68)],C.mat,57,'m²'],
  ['protection','Temporary workface markers','prep','boundary','IfcRailing',[...[-13,13].flatMap(x=>[-3.5,3.5].map(y=>B(x-.05,x+.05,y-.05,y+.05,2.45,3.65)))],C.orange,4,'markers'],
  ['west-support','West support envelope','supports','west-place','IfcFooting',[B(-9.9,-8.1,-1.8,1.8,1.7,2.38)],C.concrete,1,'unit'],
  ['east-base','East support base preparation','supports','east-base','IfcSlab',[B(8.1,9.9,-1.8,1.8,1.55,1.7)],C.stone,1,'base'],
  ['east-support','East support envelope','supports','east-place','IfcFooting',[B(8.1,9.9,-1.8,1.8,1.7,2.38)],C.concrete,1,'unit'],
  ['bridge-beams','Bridge assembly envelope','bridge','install','IfcBeam',[B(-9,9,-1.05,-.86,2.39,2.72),B(-9,9,.86,1.05,2.39,2.72),...Array.from({length:10},(_,i)=>B(-8.9+i*1.95,-8.75+i*1.95,-1.05,1.05,2.39,2.59))],C.steel,18,'m'],
  ['deck','Deck panels','bridge','deck','IfcSlab',Array.from({length:60},(_,i)=>B(-9+i*.30,-8.715+i*.30,-1.2,1.2,2.72,2.82)),C.wood,43.2,'m²'],
  ['rail-south','South edge envelope','bridge','rails','IfcRailing',[B(-9,9,-1.22,-1.15,3.88,4),...Array.from({length:10},(_,i)=>B(-9+i*2,-8.91+i*2,-1.22,-1.15,2.82,3.88))],C.rail,18,'m'],
  ['rail-north','North edge envelope','bridge','rails','IfcRailing',[B(-9,9,1.15,1.22,3.88,4),...Array.from({length:10},(_,i)=>B(-9+i*2,-8.91+i*2,1.15,1.22,2.82,3.88))],C.rail,18,'m'],
  ['approach-west','West restored trail','bridge','approaches','IfcRoad',[B(-28,-9,-1.2,1.2,2.60,2.72)],C.trail,45.6,'m²'],
  ['approach-east','East restored trail','bridge','approaches','IfcRoad',[B(9,28,-1.2,1.2,2.60,2.72)],C.trail,45.6,'m²']
 ];
 const bounds=sh=>[0,1,2,3,4,5].map(i=>(i%2?Math.max:Math.min)(...sh.map(b=>b[i])));
 for(const [k,title,pack,act,ifc,sourceShapes,colour,quantity,unit] of elems){
  const shapes=refineTrailShapes(k,sourceShapes);
  const e=id('el',k),c=id('component',k),w=id('iwp',pack),a=id('act',act);
  add('model-elements',e,{model:P,element:title,ifc,shapes,box:bounds(shapes),colour,component:c,temporary:['west-mats','east-mats','protection'].includes(k),modelBasis:'Illustrative local-metre geometry only; no engineered dimensions, capacity or code-compliance claim',material:k.startsWith('rail')?'Generic steel':k==='bridge-beams'?'Generic steel':k==='deck'?'Timber finish':k.includes('support')?'Conceptual precast concrete':'Illustrative siteworks'});
  add('components',c,{name:title,part:title,ifc,wbs:w,activity:a,modelElement:e,quantity,unit,quantityBasis:'Illustrative planning quantity, not takeoff or payment certification',links:join([w,a,e])});
  const wr=db.wbs.find(x=>x.id===w);(wr.modelElementIds??=[]).push(e);(wr.componentIds??=[]).push(c);
 }
 const reqs=[
  ['access','Access and boundary review','prep','boundary','Mark the approved work limits and keep public access controlled.','Reviewed'],
  ['west','West support location review','supports','west-place','Retain location and supplied support evidence; reviewer confirms the next step.','Reviewed'],
  ['east','East support preparation review','supports','east-base','Reconcile the east preparation checklist with the May 14 observation, including the missing reference between the two records. Record the document review before closing the preparation task; no engineering acceptance is implied.','Open'],
  ['deck','Supplied bridge and pedestrian finish dossier','bridge','deck','Link supplier information, installation observations and edge protection inspection.','Open'],
  ['handover','Reinstatement and handover review','bridge','handover','Complete final inspection records and restore the approach trail before handover.','Open']
 ];
 for(const [k,title,pack,act,need,status] of reqs){
  add('requirements',id('req',k),{title,source:'Illustrative small contract scope',need,have:status==='Reviewed'?'Fictional document review recorded; not approval':k==='east'?'May 14: preparation is reported at 50%. The diary entry exists, but the checklist reference has not been reconciled. The reviewer has not recorded completion.':'Review outstanding',verify:'Review',status,owner,...(status==='Reviewed'?{reviewed:k==='access'?'2027-05-04':'2027-05-12'}:{}),links:join([id('iwp',pack),id('act',act)])});
 }
 add('inventory',id('mat','supports'),{title:'Two supplied support units',notes:'May 10 receipt: both units arrived. One was issued on May 12 for the west support. The remaining unit is available in laydown; availability does not resolve the east review.',unit:'unit',ordered:2,received:2,issued:1,status:'Partly issued',receivedOn:'2027-05-10',issuedOn:'2027-05-12',location:'West approach laydown',po:id('contract'),wbs:id('iwp','supports'),need:'2027-05-10'});
 add('inventory',id('mat','bridge'),{title:'Modular bridge assembly',notes:'May 14 supplier coordination: planned May 18 delivery. The assembly is at the supplier yard in this example; no receipt or issue has been recorded. The crew lead must confirm the delivery slot before recording receipt.',unit:'assembly',ordered:1,received:0,issued:0,status:'Ordered',location:'Supplier yard',po:id('contract'),wbs:id('iwp','bridge'),need:'2027-05-18'});
 add('actions',id('action','east-review'),{title:'Review east base checklist before next planned task',notes:'Morgan to reconcile the May 14 preparation observation with the checklist reference. Do not close the action just because the second support unit is in laydown; the review record is outstanding.',owner,status:'Open',due:'2027-05-14',links:join([id('req','east'),id('act','east-place')])});
 add('actions',id('action','delivery'),{title:'Confirm delivery slot with crew',notes:'Morgan to confirm the May 18 supplier slot and crew laydown arrangements on May 17. Availability of the west support and the second supplied unit does not establish readiness for bridge delivery. Record actual receipt separately.',owner,status:'Open',due:'2027-05-17',links:join([id('mat','bridge'),id('act','delivery')])});
 const diaryLinks={before:[id('act','brief'),id('req','access')],access:[id('act','west-access'),id('act','east-access')],west:[id('act','west-place'),id('req','west'),id('mat','supports')],east:[id('act','east-base'),id('req','east'),id('action','east-review'),id('mat','supports')],delivery:[id('act','delivery'),id('act','install'),id('mat','bridge'),id('action','delivery')]};
 for(const [key,title,day,pack,object,note] of [
 ['before','Before work · crossing overview','2027-05-03','prep','protection','Morgan briefs the crew at the crossing. The brief is logged today; boundary and set-out reviews follow on May 4 and 5. The bridge is still planned, not built. AI-generated illustration, not a site photograph.'],
 ['access','Temporary west approach laid','2027-05-06','prep','west-mats','Sam and Jamie lay the temporary west approach in the fictional schedule. East approach is next on May 7, then the crew moves to the west support. AI-generated illustration.'],
 ['west','West support placed','2027-05-12','supports','west-support','One of the two support units received May 10 is now issued to the west task. Morgan logs the west document review. The crew moves to the east preparation on May 13; one unit remains in laydown. AI-generated illustration, not sign-off.'],
 ['east','East base preparation underway','2027-05-14','supports','east-base','At May 14, Morgan records east base preparation at 50%. The checklist reference has not been reconciled with this observation; the linked review and action remain open. The second support unit is already received, so material availability is not the outstanding item. AI-generated illustration.'],
 ['delivery','Bridge delivery planning note','2027-05-14','bridge','bridge-beams','Morgan has a planned May 18 supplier delivery. Confirm the slot on May 17, after the east review and planned support work are addressed. The assembly remains unreceived; the May 19 positioning task is still planned. AI-generated supplier-yard illustration.']
 ]){const report=id('field',key),el=id('el',object),r=add('field-reports',report,{type:'observation',title,at:day+'T15:00:00Z',by:owner,location:'Fictional creek crossing',notes:note,about:[{model:P,element:el,how:'selected'}],links:join([id('iwp',pack),el,...diaryLinks[key]]),demoImage:{asset:'trail-'+key+'.webp',synthetic:true,modelElement:el},photo:{name:'trail-'+key+'.webp',synthetic:true,source:'AI-generated fictional illustration based on the model'}});
  add('messages',id('message',key),{kind:'field-report',capture:r,photo:'/2/demo/cedar-creek-trail/images/trail-'+key+'.webp',thread:report,who:owner,at:day+' 11:00',text:title+' · AI-generated fictional illustration',place:'Fictional creek crossing',cites:[report,el,...diaryLinks[key]],apply:'',report,base:'','reply-to':'',undo:false});
 }
 add('milestones',id('milestone','finish'),{title:'Contract handover review',wbs:P,activity:id('act','handover'),date:'2027-05-28',done:false});
 return db;
}
export function trailSeedRows(){const d=trailData();return [...Object.entries(d).flatMap(([k,rs])=>rs.map((v,i)=>[k,v.id,v,i])),['meta','kinds',{id:'kinds',workspace:P,list:Object.keys(d),version:TRAIL_VERSION},0]]}
export function trailPast(rows,serialize=JSON.stringify){const at=Date.parse(TRAIL_DATE+'T12:00:00Z');return rows.map(([k,id,r])=>[at,k,id,serialize(r),null])}
