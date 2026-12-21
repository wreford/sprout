// Fictional contract register. The acceptance snapshots below are illustrative
// deliverable review outcomes, never inferred from schedule percentage or a
// requirement's state. Only the immersed-tube commitment's own WBS is included.
export const CONTRACT = 'commitment-hi-01';
export const PROJECT = 'harbour-island';
export const AS_OF = '2027-04-19';
export const SECTIONS = ['Trench & bedding', 'Dry dock / fabrication', 'Marine / placement', 'Cross-passages', 'Tube handover'];
const A='activity-hi-',M='milestone-hi-detail-',W='construction-work-package-hi-tunnel-';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i+1));
const ref=(kind,id)=>({kind,id});
const d=(section,code,title,activity,milestone,status,obligation,acceptance,other=[])=>({section,code,title,activity:A+activity,milestone:M+milestone,status,obligation,acceptance,other});
const specs=[
 d(0,'T01','Pre-dredge survey package','tunnel-trench','tunnel-trench-execution-pre-dredge-alignment-and-seabed-survey-step-closeout','Accepted','requirement-hi-203','Hydrographic survey and signed survey review supplied.'),
 d(0,'T02','Shore approach dredge records','tunnel-trench','tunnel-trench-execution-mobilise-marine-spread-step-closeout','Accepted','requirement-hi-203','Dredge logs, survey and inspection package supplied.'),
 d(0,'T03','Central trench as-built','tunnel-trench','tunnel-trench-execution-dredge-central-trench-step-closeout','Accepted','requirement-hi-203','Signed survey drawing and record of final profile supplied.'),
 d(0,'T04','Island approach disposal logs','tunnel-trench','tunnel-trench-execution-dredge-island-approach-step-closeout','Accepted','requirement-hi-203','Disposal and inspection logs supplied.'),
 d(0,'T05','Bedding placement dossier','tunnel-trench','tunnel-trench-execution-place-gravel-levelling-bed-step-closeout','Accepted','requirement-hi-203','Placement records and final bed inspection supplied.'),
 d(0,'T06','Bed profile & release survey','tunnel-trench','tunnel-trench-execution-survey-bed-profile-step-closeout','Accepted','requirement-hi-203','Accepted pre-placement survey is the referenced obligation.'),
 d(0,'T07','Trench final turnover index','tunnel-trench','tunnel-trench-closeout-review','Submitted','requirement-hi-203','Consolidated index, revision reconciliation and review disposition.'),
 ...seq(18,n=>d(1,'F'+String(n).padStart(2,'0'),'Element '+n+' fabrication dossier','tunnel-casting','tunnel-casting-element-'+n+'-review',n<=10?'Accepted':n<=14?'Submitted':n===15?'Blocked':n<=17?'In progress':'Not started',n===15?'requirement-hi-202':'','Pour records, dimensional survey and controlled review of element dossier.',n===15?[ref('submittals','submittal-hi-01')]:[])),
 ...seq(18,n=>d(2,'P'+String(n).padStart(2,'0'),'Element '+n+' placement survey','tunnel-tube','tunnel-tube-element-'+n+'-review',n<=9?'Accepted':n<=12?'Submitted':n<=14?'In progress':n===15||n===16?'Blocked':'Not started',n>=15?'requirement-hi-201':'','Placement survey, elevation/alignment records and controlled installation dossier.',n>=15?[ref('rfis','rfi-hi-01'),ref('submittals','submittal-hi-01')]:[])),
 d(3,'X01','Recovery access review','tunnel-cross-passages','tunnel-cross-passages-execution-review-flood-recovery-access-controls-step-closeout','Accepted','requirement-hi-204','Access review document delivered; does not release the separate reopening hold point.'),
 d(3,'X02','Dewatering and condition dossier','tunnel-cross-passages','tunnel-cross-passages-execution-temporary-dewatering-and-condition-assessment-step-closeout','Submitted','requirement-hi-204','Condition assessment and recovery dossier awaiting review.'),
 d(3,'X03','Passage openings interface record','tunnel-cross-passages','tunnel-cross-passages-execution-prepare-openings-and-interfaces-step-closeout','Accepted','requirement-hi-01','Interface documentation and spacing check delivered.'),
 d(3,'X04','Passage 7 repair disposition','tunnel-cross-passages','tunnel-cross-passages-execution-temporary-dewatering-and-condition-assessment-step-closeout','Blocked','requirement-hi-204','Engineer disposition and controlled acceptance of the repair required.',[ref('rfis','rfi-hi-01')]),
 d(3,'X05','Lining, doors and seals dossier','tunnel-cross-passages','tunnel-cross-passages-execution-complete-cross-passage-lining-step-closeout','Submitted','requirement-hi-01','Lining and interface inspection dossier awaiting review.'),
 d(3,'X06','Drainage interfaces turnover','tunnel-cross-passages','tunnel-cross-passages-execution-install-drainage-interfaces-step-closeout','In progress','requirement-hi-01','Drainage interface records and handoff review.'),
 d(3,'X07','Fire separation & as-built index','tunnel-cross-passages','tunnel-cross-passages-execution-inspect-fire-separation-and-interfaces-step-closeout','Not started','requirement-hi-01','Controlled as-built package, inspection results and disposition.'),
 d(3,'X08','Cross-passage turnover dossier','tunnel-cross-passages','tunnel-cross-passages-closeout-review','Not started','requirement-hi-204','Consolidated scope dossier and open issue disposition.'),
 d(4,'H01','Fabrication final document index','tunnel-casting','tunnel-casting-closeout-review','In progress','','Consolidated fabrication dossiers and outstanding revision disposition.'),
 d(4,'H02','Placement final as-built index','tunnel-tube','tunnel-tube-closeout-review','Not started','requirement-hi-201','Placement records, interface register and final revision index.'),
 d(4,'H03','Elements 15–18 joint acceptance package','tunnel-tube','tunnel-tube-closeout-review','Blocked','requirement-hi-201','Both project-specified leak tests and signed review required.',[ref('rfis','rfi-hi-01'),ref('submittals','submittal-hi-01')]),
 d(4,'H04','Immersed-tube contractual turnover','tunnel-tube','tunnel-tube-closeout-review','Not started','requirement-hi-201','Owner review of the contract-scope turnover index; not permission to open tunnel.'),
];
// Pass actual current records as [kind,id,record,position]. Omit missing
// dependencies (deleted/migrated records), never make replacement sources up.
export function deliverableRows(rows) {
 const all=new Map(rows.map(([k,id,r])=>[k+'\0'+id,r])), find=(k,id)=>all.get(k+'\0'+id);
 const contract=find('commitments',CONTRACT);
 if(!contract||contract.project!==PROJECT||contract.wbs!=='harbour-island-tunnel.1'||!find('projects',PROJECT))return [];
 const out=[];
 for(const s of specs){
  const activity=find('activities',s.activity), milestone=find('milestones',s.milestone);
  if(!activity||activity.project!==PROJECT||!milestone||milestone.project!==PROJECT||!find('wbs',activity.wbs)||!find('wbs',contract.wbs)|| (s.obligation&&!find('requirements',s.obligation))||s.other.some(x=>!find(x.kind,x.id)))continue;
  const id='deliverable-hi-tube-'+s.code.toLowerCase(), status=s.status;
  const sources=[ref('commitments',CONTRACT),ref('wbs',activity.wbs),ref('activities',s.activity),ref('milestones',s.milestone),...(s.obligation?[ref('requirements',s.obligation)]:[]),...s.other.map(x=>({...x}))];
  out.push(['deliverables',id,{id,project:PROJECT,contract:CONTRACT,wbs:activity.wbs,activity:s.activity,milestone:s.milestone,obligation:s.obligation,section:SECTIONS[s.section],sectionOrder:s.section,code:s.code,title:s.title,owner:activity.owner||'Tomas Lindqvist',vendor:contract.vendor,due:milestone.date,status,acceptance:s.acceptance,sources,links:sources.map(x=>x.id).join(', '),
    reviewedBy:status==='Accepted'?'Illustrative contract review':'',reviewReference:status==='Accepted'?'Example review disposition · '+s.code:'',reviewNote:status==='Blocked'?'Source disposition or prerequisite outstanding.':status==='Submitted'?'Example package submitted for review.':'',updated:AS_OF,illustrative:true},out.length]);
 }
 return out;
}
