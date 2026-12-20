// Document-control and parent-reference expansion for the fictional Harbour Island project.
// These fixed wave-1 work detail IDs are stable even when further subdivisions are introduced.
const DETAIL_IDS = [
 "work-detail-hi-reclaim-dredge-survey-pre-dredge-multibeam-survey",
 "work-detail-hi-reclaim-dredge-dredge-post-dredge-survey-and-acceptance",
 "work-detail-hi-reclaim-fill-cells-place-starter-berm",
 "work-detail-hi-reclaim-fill-quality-prepare-fill-completion-survey",
 "work-detail-hi-seawall-north-set-out-toe-and-crest",
 "work-detail-hi-seawall-west-place-filter-layer",
 "work-detail-hi-reclaim-surcharge-execution-set-out-wick-drain-zones",
 "work-detail-hi-reclaim-surcharge-execution-place-surcharge-stage-2",
 "work-detail-hi-reclaim-handover-execution-reclamation-boundary-and-level-survey",
 "work-detail-hi-reclaim-handover-execution-signed-area-responsibility-transfer",
 "work-detail-hi-reclaim-settlement-instrumentation-read-plate-and-piezometer-baseline",
 "work-detail-hi-reclaim-settlement-handover-record-outstanding-movements",
 "work-detail-hi-reclaim-closeout-execution-reconcile-survey-file-list",
 "work-detail-hi-reclaim-closeout-execution-agree-final-account-readiness",
 "work-detail-hi-tunnel-trench-execution-pre-dredge-alignment-and-seabed-survey",
 "work-detail-hi-tunnel-trench-execution-survey-bed-profile",
 "work-detail-hi-tunnel-casting-element-1-review-mould-and-embedded-interface",
 "work-detail-hi-tunnel-casting-element-18-place-concrete-and-cure",
 "work-detail-hi-tunnel-shore-portal-execution-survey-tie-in-and-known-utilities",
 "work-detail-hi-tunnel-shore-portal-execution-waterproof-and-backfill",
 "work-detail-hi-tunnel-tube-scope",
 "work-detail-hi-tunnel-tube-element-18-review-joint-and-alignment-inspection",
 "work-detail-hi-tunnel-cross-passages-execution-review-flood-recovery-access-controls",
 "work-detail-hi-tunnel-cross-passages-execution-inspect-fire-separation-and-interfaces",
 "work-detail-hi-tunnel-portal-execution-set-out-cut-and-cover-box",
 "work-detail-hi-tunnel-portal-execution-review-portal-joint-interfaces",
 "work-detail-hi-tunnel-cofferdam-open-execution-review-temporary-works-and-exclusion-zone-plan",
 "work-detail-hi-tunnel-cofferdam-open-execution-record-signed-release-decision",
 "work-detail-hi-tunnel-ramp-execution-check-ramp-profile-and-tie-in-survey",
 "work-detail-hi-tunnel-ramp-execution-finish-surfacing-and-interface-joints",
 "work-detail-hi-tunnel-deck-execution-survey-internal-clearance-and-levels",
 "work-detail-hi-tunnel-deck-execution-verify-service-access-and-clearances",
 "work-detail-hi-tunnel-systems-execution-review-coordinated-service-routes",
 "work-detail-hi-tunnel-systems-execution-perform-continuity-and-earth-bonding-checks",
 "work-detail-hi-tunnel-commission-execution-compile-mechanical-completion-dossiers",
 "work-detail-hi-tunnel-commission-execution-review-safety-case-closeout-actions",
 "work-detail-hi-tunnel-open-execution-confirm-commissioning-dossier-accepted",
 "work-detail-hi-tunnel-open-execution-record-authorised-opening-decision",
 "work-detail-hi-rafts-t1-set-out-pile-positions",
 "work-detail-hi-rafts-t5-install-raft-reinforcement-and-embeds",
 "work-detail-hi-t1-structure-levels-1-6-review-formwork-rebar-and-embedded-service-interfaces",
 "work-detail-hi-t1-structure-levels-67-72-construct-floor-slab-and-edge-details",
 "work-detail-hi-t2-structure-levels-1-6-review-formwork-rebar-and-embedded-service-interfaces",
 "work-detail-hi-t2-structure-levels-55-60-construct-floor-slab-and-edge-details",
 "work-detail-hi-t3-structure-levels-1-6-review-formwork-rebar-and-embedded-service-interfaces",
 "work-detail-hi-t3-structure-levels-43-48-construct-floor-slab-and-edge-details",
 "work-detail-hi-t4-structure-levels-1-6-review-formwork-rebar-and-embedded-service-interfaces",
 "work-detail-hi-t4-structure-levels-79-80-construct-floor-slab-and-edge-details",
 "work-detail-hi-t5-structure-levels-1-6-review-formwork-rebar-and-embedded-service-interfaces",
 "work-detail-hi-t5-structure-levels-31-36-construct-floor-slab-and-edge-details",
 "work-detail-hi-t1-cladding-levels-1-9-review-anchor-and-panel-identification",
 "work-detail-hi-t1-cladding-levels-64-72-install-fa-ade-units-and-interfaces",
 "work-detail-hi-t1-fitout-levels-1-12-partition-and-service-rough-in",
 "work-detail-hi-t1-fitout-levels-61-72-internal-finishes-and-fixtures",
 "work-detail-hi-t1-occupancy-execution-review-tower-construction-completion",
 "work-detail-hi-t1-occupancy-execution-record-authorised-occupancy-completion",
 "work-detail-hi-t2-finish-levels-1-12-envelope-installation-and-closure",
 "work-detail-hi-t2-finish-levels-49-60-mechanical-and-electrical-fit-out",
 "work-detail-hi-t3-finish-levels-1-12-envelope-installation-and-closure",
 "work-detail-hi-t3-finish-levels-37-48-mechanical-and-electrical-fit-out",
 "work-detail-hi-t4-finish-levels-1-12-envelope-installation-and-closure",
 "work-detail-hi-t4-finish-office-podium-review-testing-and-building-turnover",
 "work-detail-hi-t5-finish-levels-1-12-envelope-installation-and-closure",
 "work-detail-hi-t5-finish-levels-25-36-mechanical-and-electrical-fit-out",
 "work-detail-hi-t4-complete-execution-review-tower-construction-completion",
 "work-detail-hi-t4-complete-execution-record-authorised-occupancy-completion",
 "work-detail-hi-wwtp-earthworks-execution-confirm-embedded-utilities-and-set-out",
 "work-detail-hi-wwtp-earthworks-execution-cast-caps-and-equipment-foundation-interfaces",
 "work-detail-hi-wwtp-build-execution-set-out-process-building",
 "work-detail-hi-wwtp-build-execution-inspect-waterproofing-and-tank-interfaces",
 "work-detail-hi-outfall-shore-confirm-route-survey",
 "work-detail-hi-outfall-diffuser-install-pipe-and-connect-joints",
 "work-detail-hi-wwtp-membranes-execution-confirm-lifting-and-equipment-access",
 "work-detail-hi-wwtp-membranes-execution-check-mechanical-completion",
 "work-detail-hi-wwtp-electrical-execution-review-equipment-single-lines-and-load-schedule",
 "work-detail-hi-wwtp-electrical-execution-perform-continuity-and-isolation-checks",
 "work-detail-hi-wwtp-commission-execution-review-completion-dossiers",
 "work-detail-hi-wwtp-commission-execution-resolve-commissioning-punch-items",
 "work-detail-hi-wwtp-service-execution-confirm-performance-test-acceptance",
 "work-detail-hi-wwtp-service-execution-record-authorised-in-service-decision",
 "work-detail-hi-gas-tender-design-review-demand-and-pressure-design-basis",
 "work-detail-hi-gas-tender-award-record-delegated-award-approval",
 "work-detail-hi-gas-main-execution-review-route-and-utility-separation",
 "work-detail-hi-gas-main-execution-survey-and-backfill-accepted-sections",
 "work-detail-hi-gas-station-execution-review-station-access-and-foundation-interface",
 "work-detail-hi-gas-station-execution-verify-inspection-and-pressure-test-records",
 "work-detail-hi-energy-centre-execution-review-equipment-and-utility-coordination",
 "work-detail-hi-energy-centre-execution-verify-equipment-alignment-and-test-records",
 "work-detail-hi-energy-service-execution-review-pressure-functional-test-acceptance",
 "work-detail-hi-energy-service-execution-record-authorised-service-commencement",
 "work-detail-hi-solar-piles-north-east-check-pile-tolerances",
 "work-detail-hi-solar-piles-south-west-check-pile-tolerances",
 "work-detail-hi-solar-inverters-execution-confirm-inverter-equipment-foundations",
 "work-detail-hi-solar-inverters-execution-verify-electrical-test-dossier",
 "work-detail-hi-grid-connection-execution-confirm-export-route-and-landfall-interfaces",
 "work-detail-hi-grid-connection-execution-review-test-and-commissioning-records",
 "work-detail-hi-piers-north-set-out-pile-positions",
 "work-detail-hi-piers-south-install-edge-and-mooring-details",
 "work-detail-hi-breakwater-execution-check-marine-survey-and-alignment",
 "work-detail-hi-breakwater-execution-survey-crest-and-side-slopes",
 "work-detail-hi-terminal-foundations-execution-confirm-setting-out-and-service-sleeves",
 "work-detail-hi-terminal-foundations-execution-cast-slab-and-verify-finish-levels",
 "work-detail-hi-terminal-building-execution-set-structural-steel-bases",
 "work-detail-hi-terminal-building-execution-review-accessibility-and-functional-checks",
 "work-detail-hi-pier-fenders-execution-inspect-fender-mounting-interface",
 "work-detail-hi-pier-fenders-execution-complete-berth-signage",
 "work-detail-hi-terminal-commission-execution-review-building-and-pier-completion-dossiers",
 "work-detail-hi-terminal-commission-execution-resolve-handover-punch-items",
 "work-detail-hi-first-ferry-execution-confirm-operator-acceptance",
 "work-detail-hi-first-ferry-execution-record-authorised-service-opening",
 "work-detail-hi-airfield-approval-design-review-proposed-runway-orientation",
 "work-detail-hi-airfield-approval-approvals-record-formal-approval-disposition",
 "work-detail-hi-airfield-fill-execution-confirm-area-limits-and-foundation-conditions",
 "work-detail-hi-airfield-fill-execution-trim-formation-to-runway-grading-plan",
 "work-detail-hi-runway-west-survey-formation-and-check-crossfalls",
 "work-detail-hi-runway-taxi-apron-install-pavement-marking-interfaces",
 "work-detail-hi-airfield-lighting-execution-set-out-light-fixtures-and-conduits",
 "work-detail-hi-airfield-lighting-execution-terminate-and-identify-cable-circuits",
 "work-detail-hi-air-terminal-execution-verify-foundation-and-apron-tie-ins",
 "work-detail-hi-air-terminal-execution-review-public-and-accessible-route-completion",
 "work-detail-hi-helipad-execution-check-setting-out-and-landing-area-limits",
 "work-detail-hi-helipad-execution-verify-drainage-levels-and-access-route",
 "work-detail-hi-airfield-certify-execution-compile-runway-surface-inspection-records",
 "work-detail-hi-airfield-certify-execution-submit-certification-evidence-package",
 "work-detail-hi-first-flight-execution-verify-certification-and-operator-acceptance",
 "work-detail-hi-first-flight-execution-record-authorised-operation-commencement",
 "work-detail-hi-quay-pad-execution-locate-underground-services-and-work-limits",
 "work-detail-hi-quay-pad-execution-check-drainage-levels-and-load-bearing-surface",
 "work-detail-hi-site-offices-execution-check-trailer-and-lift-access",
 "work-detail-hi-site-offices-execution-check-unit-alignment-and-access-features",
 "work-detail-hi-site-power-execution-confirm-temporary-service-isolation-and-interface",
 "work-detail-hi-site-power-execution-confirm-temporary-services-handover",
 "work-detail-hi-campus-ground-execution-inspect-bearing-pads-and-setting-out",
 "work-detail-hi-campus-ground-execution-complete-module-connections-and-access-check",
 "work-detail-hi-campus-upper-execution-confirm-ground-floor-release-and-bearing-interfaces",
 "work-detail-hi-campus-upper-execution-verify-connections-access-and-inspection-dossier",
 "work-detail-hi-reclaim-dredge-dredge-establish-marine-traffic-control",
 "work-detail-hi-reclaim-fill-cells-final-trim-to-grade",
 "work-detail-hi-seawall-south-set-out-toe-and-crest",
 "work-detail-hi-reclaim-surcharge-execution-install-south-tower-zone-wick-drains",
 "work-detail-hi-reclaim-handover-execution-drainage-and-temporary-access-handover",
 "work-detail-hi-reclaim-settlement-readings-month-7",
 "work-detail-hi-reclaim-closeout-execution-reconcile-disposal-documentation",
 "work-detail-hi-tunnel-trench-execution-dredge-island-approach",
 "work-detail-hi-tunnel-casting-element-10-review-mould-and-embedded-interface",
 "work-detail-hi-tunnel-shore-portal-execution-cast-base-and-drainage-sump",
 "work-detail-hi-tunnel-tube-element-9-review-joint-and-alignment-inspection",
 "work-detail-hi-tunnel-cross-passages-execution-complete-cross-passage-lining",
 "work-detail-hi-tunnel-portal-execution-place-base-slab-reinforcement-and-concrete",
 "work-detail-hi-tunnel-cofferdam-open-execution-review-approved-clearance-checks",
 "work-detail-hi-tunnel-ramp-execution-cast-road-deck-zones",
 "work-detail-hi-tunnel-deck-execution-install-ventilation-support-systems",
 "work-detail-hi-tunnel-systems-execution-install-control-and-communications-devices",
 "work-detail-hi-tunnel-commission-execution-verify-drainage-alarm-interfaces",
 "work-detail-hi-tunnel-open-execution-verify-outstanding-punch-list-disposition",
 "work-detail-hi-rafts-t3-install-raft-reinforcement-and-embeds",
 "work-detail-hi-t1-structure-levels-37-42-review-formwork-rebar-and-embedded-service-interfaces",
 "work-detail-hi-t2-structure-levels-31-36-review-formwork-rebar-and-embedded-service-interfaces",
 "work-detail-hi-t3-structure-levels-25-30-review-formwork-rebar-and-embedded-service-interfaces",
 "work-detail-hi-t4-structure-levels-43-48-review-formwork-rebar-and-embedded-service-interfaces"
];

const PROJECT='harbour-island',TODAY='2027-04-19';
const shift=(date,days)=>new Date(Date.parse(date+'T00:00:00Z')+days*864e5).toISOString().slice(0,10);
const earlier=(a,b)=>a<b?a:b;
const link=(...parts)=>[...new Set(parts.flat().filter(Boolean))].join(', ');
const refs=r=>(r?.links||'').split(/\s*,\s*/).filter(Boolean);
const record=(prefix,token)=>prefix+'-hi-next-'+token;
const token=t=>t.id.replace(/^work-detail-hi-/,'');
const ownTitle=t=>t.name.split(' · ')[0];
const org=n=>'organization-'+String(n).padStart(2,'0');

// A task-specific dossier classification. These are administrative document reviews, not
// safety, construction, receipt, IFC-release or physical test certificates.
const PROFILES=[
 {pattern:/survey|datum|level|alignment|set.out|coordinate|mark|monitor|measure|settlement/i,doc:'Survey control',item:'drawing datum and survey-file identifier',evidence:'survey point register and control-reference revision',question:'Which survey-control reference identifies this workface?',answer:'Use the control-activity index and the named workface ID on each survey-file reference; retain the actual survey result as its own record.'},
 {pattern:/receiv|deliver|shipment|stock|supply|material|transport|logistics|laydown|lot|pack|storage/i,doc:'Receipt documentation',item:'receipt-lot and packing-list crosswalk',evidence:'packing-list, inspection and parent inventory references',question:'Which parent purchase/receipt record covers this item?',answer:'Use the parent procurement or stock record and the specific workface reference; record actual quantities and inspection status only on the parent inventory or physical receipt.'},
 {pattern:/inspect|test|check|verify|witness|accept|quality|confirm|release|certif|assess|review|approval/i,doc:'Inspection evidence',item:'inspection-reference and review-boundary index',evidence:'inspection form identifier, responsible role and review register',question:'How should the inspection reference be attached to the workface?',answer:'Index the documentary requirement to the workface, leaving actual inspection findings, signatures and release decisions in their controlling records.'},
 {pattern:/design|coordination|drawing|detail|layout|interface|scheme|plan|schedule|specif/i,doc:'Design coordination',item:'drawing-register and interface crosswalk',evidence:'parent package revision and affected interface identifiers',question:'Which package revision governs the document index?',answer:'Keep the controlling package ID and its current revision in the cross-reference; if not issued for construction, retain that state and seek the independent release.'},
 {pattern:/install|place|erect|assemble|cast|pour|fix|construct|build|connect|wire|fit|set |secure|clad|pav|excavat|dredg/i,doc:'Installation dossier',item:'workface assembly and supply-document cross-reference',evidence:'drawing, material and inspection references named in the work package',question:'How is this workface identifiable within the parent contract?',answer:'Use the named work detail and the linked control activity as separate identifiers; an accepted reference does not establish physical completion or permit release.'},
 {pattern:/handover|commission|occup|open|operate|manual|closeout|as.built|document|register|record|index/i,doc:'Handover documentation',item:'asset-file and dossier index',evidence:'asset record, contract boundary and handover checklist references',question:'Where should this documentary handover item be filed?',answer:'Index the workface under its control activity and parent handover scope; actual acceptance remains in the operator and commissioning records.'}
];
const fallback={doc:'Workface coordination',item:'parent scope and workface cross-reference',evidence:'parent contract, current drawing and responsibility register references',question:'Which parent record defines the workface boundary?',answer:'Keep the parent activity and named workface ID on the document index; actual scope, release and acceptance remain in the controlling records.'};

export function expandCommercialNext(db){
 const out={packages:[],rfis:[],submittals:[],issues:[],inventory:[],permits:[],changes:[],commitments:[]};
 const map=new Map(db.wbs.map(w=>[w.id,w])),activities=new Map(db.activities.filter(a=>a.project===PROJECT).map(a=>[a.id,a]));
 const tasks=DETAIL_IDS.map(k=>{const t=map.get(k);if(!t||!t.control||!activities.has(t.control))throw Error('Commercial work detail absent: '+k);return t});
 const leaves=db.wbs.filter(w=>w.project===PROJECT&&w.planningDetail&&w.type==='Task'&&w.control&&/^work-detail-hi-/.test(w.id));
 // Use wave-one leaf tasks as exact scope references; never depend on later leaf shape.
 const parentIds=new Set(db.wbs.map(w=>w.parent));const leafs=leaves.filter(w=>!parentIds.has(w.id));
 const workByControl=new Map();for(const w of leafs){const xs=workByControl.get(w.control)||[];xs.push(w);workByControl.set(w.control,xs)}
 // The selected IDs also remain valid if a later expansion adds children to a detail.
 for(const t of tasks){const xs=workByControl.get(t.control)||[];if(!xs.some(w=>w.id===t.id))xs.push(t);workByControl.set(t.control,xs)}
 const baseById=new Map();for(const rows of Object.values(db))if(Array.isArray(rows))for(const r of rows)if(r?.id)baseById.set(r.id,r);
 const byControl=(rows,control)=>rows.filter(r=>r.project===PROJECT&&refs(r).includes(control));
 const ancestorList=id=>{const a=[];const seen=new Set();while(id&&!seen.has(id)){seen.add(id);a.push(id);id=map.get(id)?.parent}return a};
 const originalRows=(kind)=>db[kind].filter(r=>r.project===PROJECT&&!r.id.includes('-hi-next-'));
 const packageBase=originalRows('packages'),contractBase=originalRows('commitments'),requirementBase=originalRows('requirements');
 const parentContract=a=>{
  const direct=byControl(contractBase,a.id);
  if(direct.length)return direct.find(r=>r.status==='Committed')||direct[0];
  // The original five-tower and immersed-tube contracts expressly cover the named
  // principal scopes; keep those values at the parent rather than estimating them again.
  if(/^activity-hi-(t[1-5]-|rafts)/.test(a.id))return contractBase.find(r=>r.id==='commitment-hi-02');
  if(/^activity-hi-(tunnel-trench|tunnel-tube|tunnel-casting|tunnel-cross-passages)/.test(a.id))return contractBase.find(r=>r.id==='commitment-hi-01');
  if(/^activity-hi-(gas-|energy-)/.test(a.id))return contractBase.find(r=>r.id==='commitment-hi-04');
  if(/^activity-hi-campus-/.test(a.id))return contractBase.find(r=>r.id==='commitment-hi-05');
  const parents=ancestorList(a.wbs);
  return contractBase.find(r=>parents.includes(r.wbs));
 };
 const parentPackage=a=>byControl(packageBase,a.id)[0];
 const cwpOf=a=>ancestorList(a.wbs).find(id=>map.get(id)?.type==='CWP')||a.wbs;
 const knownByDocument=(a,t)=>{const req=byControl(requirementBase,a.id)[0];return req||null};
 for(const [i,t] of tasks.entries()){
  const a=activities.get(t.control),id=token(t),name=ownTitle(t),profile=PROFILES.find(x=>x.pattern.test(name))||fallback;
  const parent=parentPackage(a),contract=parentContract(a),requirement=knownByDocument(a,t);
  const context=parent?.id||contract?.id||a.id,firm=parent?.firm||contract?.vendor||org(21);
  // A register annex can be shared at document/tender stage without implying an IFC
  // package. The approved physical release stays on the existing controlling package.
  const planned=earlier(shift(t.start,-28),shift(TODAY,-5-i%7));
  const p=record('design-package',id),r1=record('rfi',id+'-register'),r2=record('rfi',id+'-evidence'),s1=record('submittal',id+'-register'),s2=record('submittal',id+'-evidence');
  const inherited=parent?.status==='Issued for construction'&&t.status==='Complete';
  const note='Administrative dossier annex / reference only. Not an independently released design, work package or safety clearance. Actual construction, commercial and acceptance state remains on the named controlling record.';
  out.packages.push({id:p,project:PROJECT,title:profile.doc+' annex: '+name,discipline:t.discipline||parent?.discipline||'Co-ordination',firm,rev:inherited?parent.rev||'A':'A',status:inherited?'Issued for construction':'Issued for tender',planned,forecast:planned,cwp:cwpOf(a),links:link(t.id,a.id,context,requirement?.id,r1,r2,s1,s2),detailReference:true,parentRecord:context,detailBasis:note});
  const due=shift(planned,-4),question=profile.question+' ['+name+']';
  const answer=profile.answer+' Controlling reference: '+context+'.';
  const q2='Which '+profile.evidence+' should the '+name.toLowerCase()+' dossier index expose?';
  const a2='Keep the '+profile.item+' for '+name+' in the dossier. '+(requirement?'The related project criterion '+requirement.id+' remains '+requirement.status+'; the criterion is not reset by this response.':'The responsible '+(t.owner||a.owner)+' retains the project acceptance record; none is inferred from this index review.');
  for(const [rid,q,ans,sid,n] of [[r1,question,answer,s1,1],[r2,q2,a2,s2,2]]){
   out.rfis.push({id:rid,project:PROJECT,title:n===1?'Dossier mapping: '+name:'Evidence index: '+name,question:q,answer:ans,discipline:t.discipline||'Co-ordination',raised:t.owner||a.owner,to:t.owner||a.owner,on:shift(due,-9-n),due:shift(due,-n),status:'Closed',court:'—',cost:'No',days:0,links:link(t.id,p,context,sid,requirement?.id),detailReference:true,parentRecord:context,detailBasis:note});
  }
  for(const [sid,title,rid,n] of [[s1,profile.item,r1,1],[s2,profile.evidence,r2,2]]){
   const review=shift(due,n-3);
   out.submittals.push({id:sid,project:PROJECT,title:'Reference index — '+name+': '+title,from:firm,spec:'Owner document control register',rev:1,submitted:shift(review,-8),due:review,reviewed:shift(review,-1),status:'Approved',reviewer:t.owner||a.owner,links:link(t.id,p,context,rid,requirement?.id),detailReference:true,parentRecord:context,detailBasis:'Approved means the index reference was reviewed. It is not evidence of shop-drawing approval, material acceptance or work release. '+note});
  }
  if(i<100){
   // Resolved clerical crosswalk issues, not unverified physical defects.
   const title=profile.doc+' record reconciliation: '+name;
   out.issues.push({id:record('issue',id),project:PROJECT,title,owner:t.owner||a.owner,raised:shift(due,-7),status:'Resolved',priority:'Low',links:link(t.id,r1,s1,context),detailReference:true,parentRecord:context,detailBasis:'Scope identifier and document index reconciled using '+context+'. This closes only the administrative reconciliation.'});
  }
 }
 // Contract detail is deliberately a zero-valued, non-billable reference under an
 // existing commitment. A "Parent reference" is neither a new award nor a hold.
 for(const t of tasks){
  if(out.commitments.length>=150)break;
  const a=activities.get(t.control),parent=parentContract(a);
  if(!parent)continue;
  const k=token(t);
  out.commitments.push({id:record('commitment',k),project:PROJECT,title:'Included in parent: '+ownTitle(t),vendor:parent.vendor||'',kind:parent.kind||'Subcontract',wbs:t.id,budget:0,value:0,invoiced:0,status:'Parent reference',awarded:'',links:link(t.id,parent.id,record('design-package',k)),detailReference:true,parentRecord:parent.id,detailBasis:'Non-billable scope reference. '+parent.id+' carries all budget, contract value, invoice amounts, award and outstanding commitments; no additional commitment or release.'});
 }
 // Resolve actual controlling activity links from the original register rows, including
 // indirect RFI/issue links on change orders. No invented links across unrelated scopes.
 const controls=r=>{
  const found=new Set(),seen=new Set();
  const visit=(row,depth)=>{
   if(!row||depth<0||seen.has(row.id))return;seen.add(row.id);
   for(const id of refs(row)){
    if(activities.has(id))found.add(id);
    else if(depth>0)visit(baseById.get(id),depth-1);
   }
  };
  visit(r,2);
  if(r.id==='inventory-hi-01')found.add('activity-hi-tunnel-casting');
  if(r.id==='inventory-hi-02')found.add('activity-hi-solar-rows');
  return [...found];
 };
 const scopeOf=r=>{const all=controls(r).flatMap(c=>workByControl.get(c)||[]);return [...new Map(all.map(t=>[t.id,t])).values()]};
 const addReferences=(parents,limit,fn)=>{
  const choices=parents.map(parent=>[parent,scopeOf(parent)]).filter(([,ts])=>ts.length);
  // Round robin by existing parent, so a single big tunnel/tower does not dominate.
  for(let round=0,count=0;count<limit;round++){
   let used=0;
   for(const [parent,ts] of choices){
    if(round>=ts.length||count>=limit)continue;
    fn(parent,ts[round],round+1);used++;count++;
   }
   if(!used)break;
  }
 };
 addReferences(originalRows('inventory'),100,(parent,t,i)=>{
  const k=token(t);
  out.inventory.push({id:record('inventory',parent.id.replace(/^inventory-hi-/,'')+'-'+i+'-'+k),project:PROJECT,title:'Lot reference — '+parent.title+' / '+ownTitle(t),unit:'reference only',ordered:0,received:0,issued:0,location:parent.location||'See parent lot',pwp:'',po:parent.po||'',need:parent.need||'',status:'Parent reference',links:link(t.id,parent.id,parent.po),detailReference:true,parentRecord:parent.id,detailBasis:'Receipt traceability only: no physical quantities or receipt asserted. '+parent.id+' carries all ordered, received and issued quantities and their status.'});
 });
 addReferences(originalRows('permits').filter(r=>r.status==='Issued'&&r.issued),110,(parent,t,i)=>{
  const k=token(t);
  out.permits.push({id:record('permit',parent.id.replace(/^permit-hi-/,'')+'-'+i+'-'+k),project:PROJECT,title:'Permit citation — '+ownTitle(t)+' (parent approval only)',authority:parent.authority||'',applied:parent.applied||'',issued:parent.issued,expires:parent.expires||'',status:'Issued',links:link(t.id,parent.id),detailReference:true,parentRecord:parent.id,detailBasis:'Parent citation only. '+parent.id+' has the displayed issue/expiry dates and status. This record is not a new permit or evidence that the parent covers or releases the workface; confirm scope and conditions in the parent.'});
 });
 addReferences(originalRows('changes'),80,(parent,t,i)=>{
  const k=token(t);
  out.changes.push({id:record(parent.kind==='Change order'?'change-order':'potential-change',parent.id+'-'+i+'-'+k),project:PROJECT,title:'Change scope reference — '+ownTitle(t),kind:parent.kind||'Potential change',reason:'Workface cross-reference to '+parent.title+' ('+parent.id+').',cause:parent.cause||'RFI',basis:'Non-billable reference. The parent carries the whole requested/approved value, time effect and decision status; no incremental change or approval.',value:0,days:0,status:parent.status,raised:parent.raised||'',submitted:parent.submitted||'',decided:parent.decided||'',links:link(t.id,parent.id),detailReference:true,parentRecord:parent.id});
 });
 return out;
}
