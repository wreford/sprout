// CORE owns register navigation; domain workspaces and the universal editor share the store.
// Each tuple is [record kind, working page stem, label, opens a selected record].  Keep this
// explicit: discovering an owner from a page's read dependencies can send a record to its consumer.
export const REGISTER_SECTIONS = [
  ["Plan & design", [
    ["rfis","rfi","RFIs",true],
    ["submittals","submittals","Submittals",true],
    ["packages","packages","Design packages",true],
    ["documents","document-workspace","Documents",true],
    ["requirements","requirements","TRACE · Requirements",true],
    ["assumptions","assumptions","Assumptions",true],
    ["decisions","decisions","Decisions",true],
    ["meetings","minutes","Meeting minutes",true],
    ["actions","actions","Actions",true]
  ]],
  ["Field & assurance", [
    ["field-reports","field-reports","PULSE · Data register",true],
    ["punch","punch","Punch list",true],
    ["issues","issues","Issues",true],
    ["permits","permits","Permits",true],
    ["safety","safety","Safety",true],
    ["daily","daily","Daily site reports",false],
    ["toolbox-talks","toolbox-talks","Toolbox talks",false],
    ["inventory","stock","STOCK · Materials",true]
  ]],
  ["Commercial & resources", [
    ["changes","change-orders","Change orders",true],
    ["commitments","commitments","Commitments",true],
    ["deliverables","../lab/contract-blackout","Contract deliverables",true],
    ["risks","risks","Risks",true],
    ["fleet","fleet","Trailer fleet",true],
    ["modules","modules","Offsite modules",true],
    ["standards","standards","Standard items",true],
    ["factors","factors","Estimating factors",true]
  ]],
  ["People & knowledge", [
    ["orgs","orgs","Organizations",true],
    ["contacts","contacts","Contacts",true],
    ["opportunities","pipeline","Opportunities",true],
    ["interactions","interactions","Interactions",true],
    ["lessons","lessons","Lessons learned",true]
  ]]
];
const descriptor = ([kind,route,label,select]) => ({ kind,route,label,select });
export const REGISTERS = REGISTER_SECTIONS.flatMap(([,rs]) => rs.map(descriptor));
export const REGISTER_BY_KIND = new Map(REGISTERS.map(r => [r.kind,r]));
export const REGISTER_BY_ROUTE = new Map(REGISTERS.map(r => [r.route,r]));
// TRACE stays a primary tool. The other register routes are still accessible via CORE.
export const CORE_REGISTER_ROUTES = new Set(REGISTERS.filter(r => r.route !== "requirements").map(r => r.route));
export const OWNER_BY_KIND = new Map([...REGISTERS, ...[
  ["activities","schedule","IAP · Schedule",true],
  ["progress-measures","quantity-progress","PACK · Measured progress",true],
  ["progress-claims","quantity-progress","PACK · Quantity and hours claims",true],
  ["quotes","commercial-controls","SCOPE · Supplier quotes",true],
  ["invoices","commercial-controls","SCOPE · Invoices",true],
  ["transmittals","transmittal-workspace","TRACE · Transmittals",true],
  ["model-federation-sources","model-federation","SITE · Model coordination sources",true],
  ["flex-jobs","pack","PACK · FLEX job jar",false],
  ["round-plans","../lab/rounds","ROUNDS · Recurring checks",true],
  ["wbs","wbs","SCOPE",true],
  ["model-sites","site","SITE",false],
  ["model-elements","site","SITE",false],
  ["site-gis-layers","site","SITE · GIS layers",false],
  ["laydown","site","SITE",false],
  ["components","site","SITE",false],
  ["positions","org-chart","Org chart",true],
  ["grants","org-chart","Org chart",false],
  ["milestones","portfolio","Portfolio schedule",false],
  ["monthly-reports","report","Monthly report",false],
  ["sops","sops","PROCS",true],
  ["proposals","waiting","Changes waiting",false],
  ["library","library","Component library",false],
  ["time","time","Time",false]
].map(descriptor)].map(r => [r.kind,r]));
export const ownerOf = kind => OWNER_BY_KIND.get(kind);
// Most original Sprout registers only edit Harbour Island (and shared records).
// Do not silently route a different project's records into those pages.
const DEMO_PROJECT='harbour-island';
// The owning workspaces project the same records differently. Their generic
// register routes remain available for compatibility; no new record kinds.
const SPECIALIZED=Object.freeze({
 'progress-measures':['quantity-progress',{}],
 'progress-claims':['quantity-progress',{}],
 quotes:['commercial-controls',{mode:'procurement'}],
 invoices:['commercial-controls',{mode:'invoices'}],
 transmittals:['transmittal-workspace',{}],
 changes:['commercial-controls',{mode:'changes'}],
 'model-federation-sources':['model-federation',{}],
 risks:['risk-workspace',{}],
 requirements:['requirements-workspace',{}],
 assumptions:['knowledge-workspace',{view:'assumptions'}],
 lessons:['knowledge-workspace',{view:'lessons'}],
 commitments:['commitment-workspace',{}],
 packages:['document-workspace',{kind:'packages'}],
 submittals:['document-workspace',{kind:'submittals'}],
 deliverables:['document-workspace',{kind:'deliverables'}],
 documents:['document-workspace',{kind:'documents'}]
});
export const hasSpecializedWorkspace=kind=>Object.hasOwn(SPECIALIZED,kind);
// Only historic register pages are redirected through the shared link resolver.
// Existing generic pages remain usable with ?generic=1.
export function specializedForLegacy(path){
 const match=/^\/2\/apps\/([a-z-]+)\.html$/.exec(path),reg=match&&REGISTER_BY_ROUTE.get(match[1]);
 if(!reg||reg.route==='document-workspace'||!hasSpecializedWorkspace(reg.kind))return null;
 const [route,params]=SPECIALIZED[reg.kind];
 return {path:'/2/apps/'+route+'.html',params};
}

const projectOnly=new Set(['requirements','changes','commitments','packages','submittals','deliverables','documents','progress-measures','progress-claims','quotes','invoices','transmittals','model-federation-sources']);
export const ownerSupportsProject=(kind,project)=>
  !(project==='@shared'&&projectOnly.has(kind))&&(hasSpecializedWorkspace(kind)||!project||project==='ALL'||project==='@shared'||project===DEMO_PROJECT||['round-plans','sops','flex-jobs','inventory'].includes(kind));
export function ownerURL(kind,id="",project="") {
  const owner=ownerOf(kind);
  if (!owner||!ownerSupportsProject(kind,project)) return "";
  const spec=SPECIALIZED[kind];
  if(spec){
    const params=new URLSearchParams(spec[1]);
    if(project)params.set('project',project);
    if(id)params.set('show',id);
    return spec[0]+'.html'+(params.size?'?'+params:'');
  }
  const params=new URLSearchParams();
  if(id&&owner.select)params.set('show',id);
  if(['round-plans','flex-jobs','inventory'].includes(kind)&&project&&project!=='ALL'&&project!=='@shared')params.set('project',project);
  if(kind==='flex-jobs')params.set('view','jar');
  return owner.route+".html"+(params.size?'?'+params:'');
}
export const coreKindURL = kind => "atlas.html#kind="+encodeURIComponent(kind);

// Source links must open that exact record, not the first row of another view.
// A capture is the field-facing representation; the CORE register stays editable.
export function recordURL(kind,id,{capture=false,project=''}={}) {
  if(!kind||!id)return '';
  if(kind==='field-reports'&&capture&&ownerSupportsProject(kind,project))return 'pulse.html?show='+encodeURIComponent(id);
  const owner=ownerOf(kind);
  if(owner?.select&&ownerSupportsProject(kind,project))return ownerURL(kind,id,project);
  return 'atlas.html'+(project?'?project='+encodeURIComponent(project):'')+'#rec='+encodeURIComponent(kind)+'/'+encodeURIComponent(id);
}
