// Workspace boundaries are storage boundaries, not merely a WHERE clause.
// A tab chooses a workspace explicitly; links preserve that choice. A new
// tab with no workspace context starts on Boreal Ridge.
export const HARBOUR='harbour-island', MINING='longlac-camp', WORKSPACE_KEY='taskiap.workspace.selected';
export const storeName=workspace=>workspace===MINING?'taskiap2-longlac-camp':'taskiap2';
export const workspaceOfURL=address=>{try{const u=new URL(address,'https://taskiap.com'),x=u.searchParams.get('workspace')||u.searchParams.get('project');return x===MINING?MINING:x===HARBOUR?HARBOUR:null}catch{return null}};
let documentWorkspace;
export function activeWorkspace(address=globalThis.location?.href,storage=globalThis.sessionStorage){
 const current=typeof document!=='undefined'&&address===globalThis.location?.href&&storage===globalThis.sessionStorage;if(current&&documentWorkspace)return documentWorkspace;
 if(!address)return HARBOUR;
 const explicit=workspaceOfURL(address);
 try{const pick=explicit||(storage?.getItem(WORKSPACE_KEY)===HARBOUR?HARBOUR:MINING);if(current||explicit)storage?.setItem(WORKSPACE_KEY,pick);if(current)documentWorkspace=pick;return pick}catch{const pick=explicit||MINING;if(current)documentWorkspace=pick;return pick}
}
export function workerWorkspace(){return workspaceOfURL(globalThis.location?.href)||workspaceOfURL(import.meta.url)||HARBOUR}
export function workerURL(relative,base,workspace=activeWorkspace()){
 const u=new URL(relative,base);u.searchParams.set('workspace',workspace);return u;
}
export const miningHome='/2/apps/camp-home.html?project='+MINING;
export const harbourHome='/app/home/?project='+HARBOUR;
// Supported shared native pages use the empty app shell rather than the
// Harbour-specific prerendered first paint. Deliberately fixed demo views
// and CAD/lab experiments never silently substitute Harbour data.
export const miningNative=new Set(['editor','ide','today','pulse','field-reports','rfi','minutes','punch','submittals','daily','toolbox-talks','report','path','schedule','wbs','org-chart','portfolio','sops','metrics','requirements','actions','issues','risks','assumptions','lessons','time','fleet','modules','standards','factors','rentals','people-on-site','milestones-ahead','carbon','holdback','learning-curve','till-receipt','lessons-ahead']);
export const miningPlain=new Set(["camp-home","pack","pack-unlock","pack-jar","stock","atlas","core-workbench","requirements","risks","assumptions","lessons","commitments","document-workspace","commercial-controls","change-orders","transmittal-workspace","quantity-progress","estimate-control","turnover-systems","path-controls","schedule-studio","path-multiverse","path-hail-mary","site-inspect","model-federation","site-pack","scope-detail","scope-path","handoff","field-reports","site-pulse","pulse-path","trace-legal","feature-comparison","about","rounds","rounds-pack","iap-room","sprout","sqlite"]);
export function miningWriteGuard(put){
 for(const [kind,id,value] of put){
  const r=typeof value==='string'?JSON.parse(value):value;
  if(id===HARBOUR||String(id).startsWith('hi-')||String(id).includes('harbour-island')||(r?.project&&r.project!==MINING)||(kind==='projects'&&id!==MINING)||(kind==='meta'&&id==='kinds'&&r?.workspace!==MINING))throw Error('The mining workspace accepts only its own project records.');
 }
}

export function harbourWriteGuard(put){
 for(const [kind,id,value] of put){const r=typeof value==='string'?JSON.parse(value):value;
  if(r?.project===MINING||id===MINING||id==='boreal-infrastructure'||id==='north-operations-program'||String(id).startsWith('lc-'))throw Error('Select the Boreal Ridge portfolio before editing its records.');
 }
}
