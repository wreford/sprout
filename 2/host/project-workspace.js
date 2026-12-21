// Workspace boundaries are storage boundaries, not merely a WHERE clause.
// A tab chooses a workspace explicitly; links preserve that choice. A new
// tab with no workspace context starts on Boreal Ridge.
export const HARBOUR='harbour-island', MINING='longlac-camp', TRAIL='cedar-creek-trail', WORKSPACE_KEY='taskiap.workspace.selected';
export const storeName=workspace=>workspace===MINING?'taskiap2-longlac-camp':workspace===TRAIL?'taskiap2-cedar-creek-trail':'taskiap2';
const known=x=>[HARBOUR,MINING,TRAIL].includes(x);
export const workspaceOfURL=address=>{try{const u=new URL(address,'https://taskiap.com'),x=u.searchParams.get('workspace')||u.searchParams.get('project');if(u.pathname.endsWith('/2/apps/trail-home.html'))return TRAIL;return known(x)?x:null}catch{return null}};
let documentWorkspace;
export function activeWorkspace(address=globalThis.location?.href,storage=globalThis.sessionStorage){
 const current=typeof document!=='undefined'&&address===globalThis.location?.href&&storage===globalThis.sessionStorage;if(current&&documentWorkspace)return documentWorkspace;
 if(!address)return HARBOUR;
 const explicit=workspaceOfURL(address);
 try{const prior=storage?.getItem(WORKSPACE_KEY),pick=explicit||(known(prior)?prior:MINING);if(current||explicit)storage?.setItem(WORKSPACE_KEY,pick);if(current)documentWorkspace=pick;return pick}catch{const pick=explicit||MINING;if(current)documentWorkspace=pick;return pick}
}
export function workerWorkspace(){return workspaceOfURL(globalThis.location?.href)||workspaceOfURL(import.meta.url)||HARBOUR}
export function workerURL(relative,base,workspace=activeWorkspace()){
 const u=new URL(relative,base);u.searchParams.set('workspace',workspace);return u;
}
export const miningHome='/2/apps/camp-home.html?project='+MINING;
export const harbourHome='/app/home/?project='+HARBOUR;
export const trailHome='/2/apps/trail-home.html?project='+TRAIL;
export const portfolioHome=workspace=>workspace===TRAIL?trailHome:workspace===MINING?miningHome:harbourHome;
// Supported shared native pages use the empty app shell rather than the
// Harbour-specific prerendered first paint. Deliberately fixed demo views
// and CAD/lab experiments never silently substitute Harbour data.
export const miningNative=new Set(['editor','ide','today','pulse','field-reports','rfi','minutes','punch','submittals','daily','toolbox-talks','report','path','schedule','wbs','org-chart','portfolio','sops','metrics','requirements','actions','issues','risks','assumptions','lessons','time','fleet','modules','standards','factors','rentals','people-on-site','milestones-ahead','carbon','holdback','learning-curve','till-receipt','lessons-ahead']);
export const miningPlain=new Set(["camp-home","pack","pack-unlock","pack-jar","stock","atlas","core-workbench","requirements","risks","assumptions","lessons","commitments","document-workspace","commercial-controls","change-orders","transmittal-workspace","quantity-progress","estimate-control","turnover-systems","path-controls","schedule-studio","path-multiverse","path-hail-mary","site-inspect","model-federation","site-pack","scope-detail","scope-path","handoff","field-reports","site-pulse","pulse-path","trace-legal","feature-comparison","about","rounds","rounds-pack","iap-room","sprout","sqlite"]);
export function miningWriteGuard(put){
 for(const [kind,id,value] of put){
  const r=typeof value==='string'?JSON.parse(value):value;
  if(isTrail(id,r)||id===HARBOUR||String(id).startsWith('hi-')||String(id).includes('harbour-island')||(r?.project&&r.project!==MINING)||(kind==='projects'&&id!==MINING)||(kind==='meta'&&id==='kinds'&&r?.workspace!==MINING))throw Error('The mining workspace accepts only its own project records.');
 }
}

export function harbourWriteGuard(put){
 for(const [kind,id,value] of put){const r=typeof value==='string'?JSON.parse(value):value;
  if(isTrail(id,r)||r?.project===MINING||id===MINING||id==='boreal-infrastructure'||id==='north-operations-program'||String(id).startsWith('lc-'))throw Error('Select the Boreal Ridge portfolio before editing its records.');
 }
}

function isTrail(id,r){return r?.project===TRAIL||id===TRAIL||id==='cedar-creek-greenway'||id==='neighbourhood-trails'||String(id).startsWith('cedar-trail-')}
export function trailWriteGuard(put){
 for(const [kind,id,value] of put){const r=typeof value==='string'?JSON.parse(value):value;
  if(!r||(r.project&&r.project!==TRAIL)||(kind==='projects'&&id!==TRAIL)||(kind==='meta'&&(id!=='kinds'||r.workspace!==TRAIL))||(kind!=='meta'&&!(id===TRAIL||id==='cedar-creek-greenway'||id==='neighbourhood-trails'||String(id).startsWith('cedar-trail-')))||id===HARBOUR||id===MINING||String(id).startsWith('lc-')||String(id).startsWith('hi-'))throw Error('The trail workspace accepts only its own records.');
 }
}
export function workspaceWriteGuard(workspace,put,del=[]){
 (workspace===TRAIL?trailWriteGuard:workspace===MINING?miningWriteGuard:harbourWriteGuard)(put);
 for(const [kind,id] of del)if((workspace!==TRAIL&&isTrail(id))||(workspace===TRAIL&&kind!=='meta'&&!isTrail(id)))throw Error('Cannot delete a different workspace record.');
}
