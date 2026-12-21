// This legacy URL is a compatibility entry, not another project directory.
// Resolve context before navigating so nothing opens a different store first.
import {activeWorkspace,portfolioHome,workspaceOfURL,MINING} from '../host/project-workspace.js';
export function legacyAppsDestination(address,storage){
 const from=new URL(address,'https://taskiap.com');
 const project=from.searchParams.get('project'),workspace=from.searchParams.get('workspace');
 // A conflicting or unrecognized explicit portfolio is ambiguous. Stay on
 // the project chooser and never silently substitute a different project.
 const valid=value=>workspaceOfURL('https://taskiap.com/?project='+encodeURIComponent(value))===value;
 if((project&&!valid(project))||(workspace&&!valid(workspace))||(project&&workspace&&project!==workspace))return null;
 let selected;try{selected=activeWorkspace(from.href,storage)}catch{selected=workspaceOfURL(from.href)||MINING}
 const to=new URL(portfolioHome(selected),from.origin);
 for(const [key,value] of from.searchParams)if(!['project','workspace'].includes(key))to.searchParams.append(key,value);
 to.hash=from.hash;
 return to.pathname+to.search+to.hash;
}
if(typeof document!=='undefined'){
 const status=document.getElementById('legacy-status');
 let storage=null;
 try{storage=window.sessionStorage}catch{}
 const target=legacyAppsDestination(location.href,storage);
 if(target)location.replace(target);
 else if(status)status.textContent='Choose which project to open. This link did not identify a single known portfolio.';
}
