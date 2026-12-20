// Wave 2 expands each specific workface item into six scope, readiness,
// execution and verification steps. These are planned evidence/checklist
// nodes, not separate CPM activities, costs, crew allocations, or approvals.
// The existing leaf's location, master control, owner and known source links
// are retained, so the new steps remain traceable back to the actual plan.
const DAY=86400000,project='harbour-island';
const groups={
 design:[
  ['inputs','Design inputs register','Gather the current approved inputs, interface data and relevant source revision for this work item.'],
  ['limits','Scope/interface review','Check scope boundary, coordination and discipline interfaces; document the still-unresolved inputs.'],
  ['deliverable','Design deliverable preparation','Prepare or assemble the named technical deliverable for review against the recorded scope.'],
  ['check','Independent design check','Arrange the required responsible-person check; capture calculations, revisions and comments without declaring compliance.'],
  ['disposition','Comment disposition','Record each unresolved technical comment, accountable owner and required resolution.'],
  ['transmittal','Revision and issue readiness','Check revision identification, recipients and issue/review purpose; retain the authorised transmittal when available.']
 ],
 procurement:[
  ['spec','Scope and material specification','Verify the requisition or bid scope against the design revision, material identification and required delivery window.'],
  ['validation','Supplier qualification and interfaces','Review supplier capability, submittals and interface responsibilities before the purchasing decision.'],
  ['quote','Quantity, lead-time and commercial comparison','Reconcile quantities, quotations, delivery dates and exceptions against the planned requirement.'],
  ['tracking','Procurement disposition and tracking','Record approved disposition or outstanding procurement constraints, owner and planned next update.'],
  ['receipt','Receiving inspection and identification','Check delivery identity, condition, quantity and required certificates against the ordered scope.'],
  ['release','Material traceability and handoff','Retain receiving records and confirm the workface has the intended material; release requires its responsible owner.']
 ],
 survey:[
  ['datum','Survey datum and control verification','Confirm the coordinate reference, benchmark and accepted survey control for the named workface.'],
  ['scope','Extent and access confirmation','Define survey limits, access constraints and areas requiring re-observation.'],
  ['collect','Field measurement and record acquisition','Collect the specified measurements with instrument, location, time and identification recorded.'],
  ['quality','Measurement quality and repeat checks','Review coverage, outliers, control closure and any locations needing additional measurements.'],
  ['compare','Plan/design comparison and exceptions','Compare the survey record with the specified design or baseline; identify deviations for review.'],
  ['archive','Survey drawing/data handoff','Prepare the bounded survey dataset, revision, exception list and accepted record handoff.']
 ],
 earthworks:[
  ['survey','Formation and limits check','Confirm the surveyed work limits, planned formation levels and interfaces before disturbance.'],
  ['environment','Ground and environmental readiness','Review existing utility, drainage, material and environmental constraints for the workface.'],
  ['materials','Material source and quantity verification','Identify the approved materials, staging location and quantities required for the named ground work.'],
  ['placement','Controlled earthworks/layer record','Record the named excavation, preparation or placement operation against surveyed limits.'],
  ['testing','Formation/compaction inspection records','Collect specified material, layer or compaction inspection records and document exceptions.'],
  ['asbuilt','Formation survey and turnover','Verify final surveyed levels, disposition open deviations and prepare handoff evidence.']
 ],
 marine:[
  ['envelope','Marine work envelope confirmation','Review the documented alignment, water-side limits and affected ship/shore interfaces for the specific element.'],
  ['readiness','Marine interface and access review','Confirm authorised marine access arrangements, weather limitations and documented interface responsibility.'],
  ['equipment','Element/material and equipment inspection','Reconcile identified components or marine materials with inspection and handling documentation.'],
  ['placement','Workface placement documentation','Document the named dredge, fill, marine placement or installation scope within its accepted work envelope.'],
  ['inspect','Marine inspection and survey records','Collect the applicable condition, alignment, quantity or joint inspection records and unresolved exceptions.'],
  ['handoff','Marine as-built and release evidence','Retain completed survey, inspection and turnover records; leave any operational release to authorised roles.']
 ],
 concrete:[
  ['draw','Structural revision and set-out','Check the applicable structural drawing revision, line/level and interface with adjacent workfaces.'],
  ['materials','Material and embedded-item trace','Verify specified concrete, reinforcement, embeds and relevant certificates for the named work item.'],
  ['precheck','Pre-placement interface inspection','Record required formwork, reinforcement, embedded services and access checks before the planned placement.'],
  ['execute','Structural construction record','Document the named structural formwork, reinforcement or concrete scope and location; record deviations.'],
  ['quality','Quality, curing and tolerance records','Compile applicable material test, curing, dimensional or structural inspection records.'],
  ['handoff','Workface acceptance evidence','Reconcile inspection results and outstanding nonconformances before responsible-person handoff.']
 ],
 steel:[
  ['layout','Support positions and connection review','Check support layout, tolerances and applicable connection detail revision for the workface.'],
  ['identity','Steel or support material identification','Verify piece identification, condition, traceability and required certificates.'],
  ['ready','Installation interface readiness','Review adjacent work, access, supporting structures and applicable temporary works documentation.'],
  ['fit','Installation and fit-up records','Record the identified support, steel or assembly installation with its location and relevant fit-up observations.'],
  ['inspect','Connection and dimensional inspection','Compile specified connection inspection results and sorted dimensional exceptions.'],
  ['turnover','Item traceability and completion review','Prepare as-built location and inspection evidence with unresolved items assigned to the responsible owner.']
 ],
 enclosure:[
  ['revision','Envelope revision and opening coordination','Check the current envelope detail, opening schedule and adjacent construction interfaces.'],
  ['material','Panel/fixture and delivery identity','Verify relevant unit identification, finish/material, condition and required certificates.'],
  ['substrate','Substrate and interface readiness','Review the named opening, substrate alignment, backing and weatherproofing interfaces before installation.'],
  ['install','Workface envelope/fit-out record','Document the named installation or finish operation for the identified area.'],
  ['inspect','Finish, sealing and dimensional review','Compile applicable finishing, seal, tolerance or weatherproofing inspection records and deficiencies.'],
  ['close','Deficiency and handoff evidence','Record the workface deficiency list, remaining corrections and inspection/turnover evidence.']
 ],
 mechanical:[
  ['coord','Mechanical drawing and tie-in review','Check current mechanical drawings, connection schedule, equipment designation and related interfaces.'],
  ['material','Equipment and pipe material trace','Confirm identified equipment, line components, materials and required inspection certificates.'],
  ['base','Support, access and isolation readiness','Review foundation/support, maintenance access and approved isolation/installation prerequisites.'],
  ['install','Mechanical assembly and connection records','Document the named equipment, support or piping workface scope with IDs and locations.'],
  ['quality','Mechanical inspection/test dossier','Collect applicable joint, alignment, insulation, pressure/functional or mechanical completion records; resolve exceptions.'],
  ['handoff','System turnover interface','Reconcile tags, inspection records and outstanding completion items for responsible-person system handoff.']
 ],
 electrical:[
  ['revision','Circuit/tag and drawing revision check','Confirm the applicable single-line, circuit/control schedule, tags and related discipline interfaces.'],
  ['material','Cable/equipment identification and receipt','Verify cable/equipment identifiers, quantities, condition and required certificates.'],
  ['interface','Containment and installation readiness','Review routes, supports, penetrations, segregation, access and approved electrical safety prerequisites.'],
  ['install','Installation/termination record by tag','Document the named installation scope, route, equipment/circuit tag and connection status.'],
  ['test','Electrical inspection and test documentation','Retain applicable continuity, identification, insulation or functional inspection/test results and deficiencies.'],
  ['handoff','Electrical turnover and as-built record','Reconcile drawings, tag list, test evidence and unresolved commissioning interfaces.']
 ],
 solar:[
  ['layout','Array workface and circuit layout review','Confirm current row, module group and circuit/interface layout for the named workface.'],
  ['stock','Rack/module material and serial trace','Reconcile the specified module, rack, connectors or supports with receipt identity and condition.'],
  ['ready','Row support and access readiness','Review anchorage/support, access, weather and documented safe installation prerequisites.'],
  ['place','Array workface installation record','Document the named physical installation or string work with location, unit identity and disposition.'],
  ['verify','Row inspection and electrical evidence','Retain specified alignment, fastening, label and applicable electrical inspection records.'],
  ['handoff','Array completion and punch list','Reconcile row completeness, serials, inspection record and outstanding handoff items.']
 ],
 commissioning:[
  ['basis','Test basis, system limits and revisions','Check approved test intent, system boundary, acceptance criteria and current controlled document revision.'],
  ['records','Prerequisite evidence reconciliation','Review mechanical/electrical completion dossiers and unresolved prerequisite inspections or deviations.'],
  ['readiness','Authorised test readiness review','Confirm that the required responsible parties have reviewed readiness and documented outstanding constraints.'],
  ['capture','Controlled test or demonstration evidence','Retain the specified test/demo observations, readings and controlled documentation; no test result is assumed.'],
  ['defects','Result comparison and corrective actions','Compare documented results against the recorded criteria, assign anomalies and capture retest requirements.'],
  ['disposition','Test conclusion and turnover review','Capture authorised result disposition, unresolved exceptions and evidence handoff to the next control gate.']
 ],
 closeout:[
  ['index','Evidence and record index','Identify the applicable source records, revisions and workface IDs that must be present for this closeout item.'],
  ['complete','Completion evidence reconciliation','Check the completeness of the named dossier/record set; identify missing or unsigned items.'],
  ['deviations','Open item and exception review','Reconcile deviations, punch items, assumptions and dependencies against the responsible-owner list.'],
  ['validate','Responsible-party verification','Arrange and retain the required review/signature; do not infer acceptance from a planned date.'],
  ['transfer','Handoff responsibility and record transfer','Document the recipient, required deliverable and outstanding responsibilities at handoff.'],
  ['archive','Controlled revision and archive index','Retain the final controlled revision or unresolved status, links, dates and responsible owner.']
 ],
 logistics:[
  ['inventory','Workface material and asset identification','Reconcile named asset, quantity, identifier, delivery documents and intended placement location.'],
  ['route','Route/staging and interface review','Check staging limits, access, movement restrictions and documented adjacent-work interfaces.'],
  ['readiness','Approved movement and placement prerequisites','Review the applicable approved movement/placement documentation, roles and readiness constraints.'],
  ['movement','Delivery or placement trace','Document the named move, receipt or placement with asset ID, location, timing and condition.'],
  ['inspect','Post-placement condition and access review','Record location/condition checks, access requirements and outstanding installation interfaces.'],
  ['handoff','Asset handover and open action review','Reconcile asset register, inspection evidence and responsibility for remaining constraints.']
 ],
 safetyreview:[
  ['scope','Review boundary and current information','Confirm the location, activity interface and current approved review inputs for this workface.'],
  ['roles','Responsible-person and participation check','Identify accountable roles and record the required review participants or approvers.'],
  ['review','Documented site/office review','Capture the named readiness or coordination review using its existing controlled scope.'],
  ['issues','Constraint and corrective-action log','Record any identified open issues, assumptions, restrictions and owners without implying they are resolved.'],
  ['verify','Evidence and disposition confirmation','Check that the required evidence and any reviewed actions are traceable to the current revision.'],
  ['record','Review record and escalation status','Retain the review record, dates and unresolved escalation; only authorised roles may release the work.']
 ]
};
const clean=s=>String(s).split(' · ')[0];
function classify(parent,control){
 const action=clean(parent.name).toLowerCase(), context=(control.name+' '+parent.discipline+' '+parent.name).toLowerCase();
 if(/test|commission|functional|performance run|demonstration|continuity|loop checks/.test(action))return 'commissioning';
 if(/authori[sz]ed|acceptance|turnover|handover|closeout|final account|archive|dossier|substantial completion|opening decision|record transfer/.test(action))return 'closeout';
 if(/survey|measur|settlement reading|instrumentation baseline|monitoring|readings|levels and profile/.test(action))return 'survey';
 if(/bid|tender|procure|quotation|vendor qualification|award|supplier|receiv.*module|deliver.*identify/.test(action))return 'procurement';
 if(/design|drawings|technical definition|permit|approval submission|assessment|calculation|revision/.test(action)&&/review|prepare|compile|define|confirm|submit|check/.test(action))return 'design';
 if(/review.*(?:readiness|access|controls|scope|constraints|plan|condition)|confirm.*(?:readiness|responsibility|approval)|verify.*(?:access|readiness)|check.*(?:readiness|access)/.test(action))return 'safetyreview';
 if(/move|relocat|trailer|modulink|receive|set.*modules|set.*trailers|lift access|staging/.test(action))return 'logistics';
 if(/solar|module panels|inverters|dc string|array/.test(context)&&!/substation|grid connection|switchgear|cable/.test(action))return 'solar';
 if(/electr|cable|control|lighting|instrument|navigation|switchgear|inverter|bonding|earthing|circuits|terminat/.test(action))return 'electrical';
 if(/gas main|pipe|pump|mechanical|chiller|boiler|blowers|membrane|headers|heat exchang|ventilation|duct/.test(action)||/mechanical|district energy|gas station/.test(context))return 'mechanical';
 if(/rebar|reinforc|concrete|cast|formwork|slab|foundation|pile cap|core wall|concrete crew/.test(action))return 'concrete';
 if(/steel|rack|bracket|support|frame|fenders|rails|anchor/.test(action))return 'steel';
 if(/dredg|revetment|seawall|rock placement|marine zone|float|joint and alignment|tube element|pontoon|marine crew|outfall|berth/.test(context)&&/place|dredg|prepare|survey|inspect|alignment|joint|install/.test(action))return 'marine';
 if(/earthwork|fill|ground|excavat|formation|pavement|layer|gravel|bedding|drainage|surcharge|trim/.test(action))return 'earthworks';
 if(/cladding|façade|envelope|partition|finishes|roof|wall|floor|fit-out|fixture|opening|weatherproof|door/.test(action+' '+context))return 'enclosure';
 if(/marine|tunnel|pier|breakwater/.test(context))return 'marine';
 if(/structural|concrete/.test(context))return 'concrete';
 if(/electrical|power|lighting/.test(context))return 'electrical';
 if(/civil|earthworks|ground|dredg/.test(context))return 'earthworks';
 return 'safetyreview';
}
function days(start,finish){
 const a=Date.parse(start),b=Date.parse(finish);
 if(!Number.isFinite(a+b)||a>b)return [];
 const out=[];for(let d=a;d<=b;d+=DAY){let x=new Date(d);if(x.getUTCDay()!==0&&x.getUTCDay()!==6)out.push(x.toISOString().slice(0,10))}
 return out.length?out:[start];
}
function window(ds,i,n){
 if(!ds.length)return null;
 const a=Math.min(ds.length-1,Math.floor(i*ds.length/n));
 const b=Math.max(a,Math.min(ds.length-1,Math.floor((i+1)*ds.length/n)-1));
 return {start:ds[a],finish:ds[b],length:b-a+1};
}
export function expandPlanningNext(db){
 const rows=[],milestones=[],parentIds=new Set(db.wbs.map(r=>r.parent)),master=new Map(db.activities.map(r=>[r.id,r])),ids=new Set(db.wbs.map(r=>r.id)),gateIds=new Set(db.milestones.map(r=>r.id));
 const leaves=db.wbs.filter(r=>r.project===project&&r.planningDetail&&!r.detailWave&&!parentIds.has(r.id));
 for(const parent of leaves){
  const a=master.get(parent.control);if(!a)throw Error('Missing master for '+parent.id);
  const cat=classify(parent,a),stages=groups[cat],planned=days(parent.start,parent.finish),baselines=days(parent.bstart,parent.bfinish);
  if(!planned.length)throw Error('Missing detail window '+parent.id);
  const scope=parent.name,complete=a.pct>=100,sourceLinks=(parent.links||'').split(',').map(x=>x.trim()).filter(x=>/^(rfi|requirement|decision|submittal|permit|risk|assumption)-/.test(x));
  let previous='';
  for(let i=0;i<stages.length;i++){
   const [key,title,instruction]=stages[i],id=parent.id+'-step-'+key;
   if(ids.has(id))throw Error('Duplicate step '+id);ids.add(id);
   const date=window(planned,i,stages.length),base=window(baselines,i,stages.length),nominal=parent.detailDays===0?0:date.length;
   const min=nominal?Math.max(1,Math.floor(nominal*.9)):0,max=nominal?Math.max(nominal,Math.ceil(nominal*1.4)):0;
   const links=[...new Set([parent.id,a.id,...sourceLinks,...(previous?[previous]:[])])];
   rows.push({id,parent:parent.id,project,name:title+' · '+scope,type:'Task',discipline:parent.discipline,owner:parent.owner,budget:0,status:complete?'Complete':'Planned',seq:i+1,planningDetail:true,detailWave:2,control:a.id,stage:title,links:links.join(', '),...(previous?{after:previous}:{}),start:date.start,finish:date.finish,...(base?{bstart:base.start,bfinish:base.finish}:{}),detailDays:nominal,fastest:min,slowest:max,detailBasis:'Allocated inside this workface planning window. Steps can share a date; review order is not a CPM relationship.',notes:'Scope: '+scope+'. '+instruction+' This is an illustrative planning checklist, not authorisation, extra budget or crew. '+(complete?'Completion inherited from the completed master, not independently verified.':'Progress/release remains to be independently verified.')});
   previous=id;
  }
  const gate=(suffix,date,title,kind,linked)=>{
   const id='milestone-hi-detail-'+parent.id.replace(/^work-detail-hi-/,'')+'-'+suffix;
   if(gateIds.has(id))throw Error('Duplicate step gate '+id);gateIds.add(id);
   milestones.push({id,project,wbs:parent.id,control:a.id,title,date,done:complete,planningDetail:true,detailWave:2,gate:kind,owner:parent.owner,links:[...new Set([parent.id,a.id,linked,...sourceLinks])].join(', '),notes:'Planned workface review checkpoint; evidence and disposition require the responsible role. Not a separate master CPM milestone or independent acceptance. '+(complete?'Completion inherited from the completed master.':'Planned review, not confirmed.')});
  };
  gate('step-closeout',parent.finish,stages.at(-1)[1]+' · '+scope,'Step evidence review',previous);
  if(parent.type==='IWP'&&!complete)gate('step-readiness',parent.start,stages[0][1]+' · '+scope,'Workface readiness',rows.at(-stages.length).id);
 }
 return {wbs:rows,milestones};
}
