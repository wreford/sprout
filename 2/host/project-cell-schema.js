// CURATED project-only schema shared by App Creator and Sprout context handoffs.
const spec=(label,text,number='',group='')=>({label,fields:['id',...text.split(' ').filter(Boolean),...number.split(' ').filter(Boolean)],numeric:number.split(' ').filter(Boolean),groups:group.split(' ').filter(Boolean)});
export const DATASETS={
 rfis:spec('RFIs','title discipline to due status court','days','status discipline court'),
 requirements:spec('Requirements','title source verify need have status owner verificationReviewer verificationDate legalApplicability','', 'status verify owner legalApplicability'),
 risks:spec('Risks','title owner cause effect response status trend treatment reviewDue','p i cost days inherentP inherentI inherentCost inherentDays targetP targetI targetCost targetDays','status trend owner treatment'),
 activities:spec('Schedule activities','name wbs start finish crew owner critical actual-start actual-finish status-date activity-type progress-mode','pct size float remaining-days budget-cost actual-cost','crew owner critical activity-type progress-mode'),
 wbs:spec('Work breakdown','name type discipline owner status','', 'type discipline status owner'),
 actions:spec('Action log','title owner due status','', 'status owner'),
 'field-reports':spec('PULSE observations','title type at level location','', 'type level'),
 permits:spec('Permits','title status applied issued expires','', 'status'),
 commitments:spec('Commitments','title kind vendor status wbs awarded','budget value invoiced','kind status'),
 inventory:spec('Materials inventory','title unit status need location','ordered received issued','status unit'),
 components:spec('Model components','name ifc part wbs activity end','cost carbon','ifc end'),
 assumptions:spec('Assumptions','title owner status made verify reviewedBy reviewedOn','', 'status owner'),
 decisions:spec('Decisions','title on by','', 'by'),
 punch:spec('Punch list','title location trade status','', 'trade status'),
 submittals:spec('Submittals','title from due status spec','', 'status spec'),
 'round-plans':spec('Recurring rounds','title category cadence owner active','', 'category cadence active'),
 documents:spec('Documents','title documentNo documentType rev status owner reviewer reviewed due issued','', 'documentType status owner'),
 deliverables:spec('Contract deliverables','title section owner due status code','', 'section status owner'),
 lessons:spec('Lessons learned','title category applied','', 'category')
};

export const SNAPSHOT_DATASETS={...DATASETS,
 packages:spec("Design packages","title name status discipline owner due planned","","status discipline owner"),
 issues:spec("Issues","title owner priority status","","status priority owner"),
 safety:spec("Safety register","title type status location owner","","type status owner"),
 changes:spec("Change orders","title kind cause status owner raised submitted decided","value days","kind status"),
 meetings:spec("Meeting minutes","title kind on chair status","","kind status"),
 milestones:spec("Milestones","title date wbs done","","done")
};
// Raw records from a project may carry other data. Only these explicitly exposed fields leave the owning view.
const extra={documents:['links'],rfis:['question','answer','raised','on','links'],requirements:['links','legalReference','legalApplicability','legalBasis','verificationReference','verificationEvidence'],activities:['after','with','finish-after','finish-with','lag','bstart','bfinish','not-before','finish-by','links'],wbs:['budget','parent','seq','links'],risks:['links','reviewNote'],actions:['from','links'],submittals:['rev','reviewer','links'],permits:['authority','links'],components:['links'],assumptions:['basis','ifwrong','reviewNote','links'],decisions:['why','links'],lessons:['happened','learned','links'],commitments:['links'],deliverables:['contract','wbs','activity','obligation','milestone'],meetings:['links'],packages:['links'],issues:['links'],safety:['links'],changes:['links'],milestones:['links']};
export const recordFields=kind=>[...new Set([...(SNAPSHOT_DATASETS[kind]?.fields||[]),...(extra[kind]||[])])];
