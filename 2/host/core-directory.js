// CORE owns register navigation; the existing register pages still own their data and actions.
// Each tuple is [record kind, working page stem, label, opens a selected record].  Keep this
// explicit: discovering an owner from a page's read dependencies can send a record to its consumer.
export const REGISTER_SECTIONS = [
  ["Plan & design", [
    ["rfis","rfi","RFIs",true],
    ["submittals","submittals","Submittals",true],
    ["packages","packages","Design packages",true],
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
    ["inventory","inventory","Inventory",true]
  ]],
  ["Commercial & resources", [
    ["changes","change-orders","Change orders",false],
    ["commitments","commitments","Commitments",true],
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
  ["round-plans","../lab/rounds","ROUNDS · Recurring checks",true],
  ["wbs","wbs","SCOPE",true],
  ["model-sites","site","SITE",false],
  ["model-elements","site","SITE",false],
  ["laydown","site","SITE",false],
  ["components","site","SITE",false],
  ["positions","org-chart","Org chart",true],
  ["grants","org-chart","Org chart",false],
  ["milestones","portfolio","Portfolio schedule",false],
  ["monthly-reports","report","Monthly report",false],
  ["sops","sops","PROCS",false],
  ["proposals","waiting","Changes waiting",false],
  ["library","library","Component library",false],
  ["time","time","Time",false]
].map(descriptor)].map(r => [r.kind,r]));
export const ownerOf = kind => OWNER_BY_KIND.get(kind);
export function ownerURL(kind,id="") {
  const owner=ownerOf(kind);
  if (!owner) return "";
  return owner.route+".html"+(id && owner.select ? "?show="+encodeURIComponent(id) : "");
}
export const coreKindURL = kind => "atlas.html#kind="+encodeURIComponent(kind);

// Source links must open that exact record, not the first row of another view.
// A capture is the field-facing representation; the CORE register stays editable.
export function recordURL(kind,id,{capture=false,project=''}={}) {
  if(!kind||!id)return '';
  if(kind==='field-reports'&&capture)return 'pulse.html?show='+encodeURIComponent(id);
  const owner=ownerOf(kind);
  if(owner?.select)return ownerURL(kind,id);
  return 'atlas.html'+(project?'?project='+encodeURIComponent(project):'')+'#rec='+encodeURIComponent(kind)+'/'+encodeURIComponent(id);
}
