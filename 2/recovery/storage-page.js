import {readStorageCapacity} from "../host/storage-capacity.js";
const $=id=>document.getElementById(id),facts=$('facts'),status=$('status'),backup=$('backup'),note=$('backup-note');
const recover=$('recover'),recoveryNote=$('recovery-note');
const cedar=new URLSearchParams(location.search).get("project")==="cedar-creek-trail";
if(cedar){document.querySelector("h1").textContent="Cedar Creek storage diagnostics";$("private").textContent="Check saved Cedar project"}
let worker,url,pendingPlan;
function clear(){if(url)URL.revokeObjectURL(url);url=null;backup.hidden=note.hidden=recover.hidden=recoveryNote.hidden=true;backup.removeAttribute('href');facts.replaceChildren();$('results').hidden=true}
const format=n=>Intl.NumberFormat('en-CA').format(n);
const size=n=>typeof n==='number'?format(Math.round(n/1048576*10)/10)+' MiB':'Not reported';
function fact(key,value){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;facts.append(dt,dd)}
function buttons(disabled){$('private').disabled=$('memory').disabled=recover.disabled=disabled}
function check(source){
 const expected=source==='recover'?pendingPlan:null;pendingPlan=null;worker?.terminate();clear();buttons(true);status.textContent='Checking the selected local copy. Do not close this page.';
 worker=new Worker(new URL('./storage-worker.js?rev=cedar1',import.meta.url),{type:'module'});
 worker.onmessage=({data:r})=>{
  buttons(false);$('results').hidden=false;
  if(r.estimate){fact('Storage used',size(r.estimate.usage));fact('Estimated quota',size(r.estimate.quota))}
  if(r.pending){
   status.textContent='An associated SQLite auxiliary file was found. The main database alone cannot be verified.';
   fact('Source',r.source);fact('Main file',size(r.mainBytes));fact('Auxiliary file',r.auxiliaryName);fact('Auxiliary size',size(r.auxiliaryBytes));fact('Type',r.kind==='journal'?'Rollback journal':'Write-ahead log');
   pendingPlan={kind:r.kind,auxiliaryName:r.auxiliaryName,mainBytes:r.mainBytes,auxiliaryBytes:r.auxiliaryBytes};recover.hidden=recoveryNote.hidden=false;
  }else if(r.ok){status.textContent=r.report.recovery?'SQLite recovered and verified a separate copy. The original files remain unchanged.':'SQLite integrity check passed. A validated local backup is ready.';
   fact('Source',r.source);if(r.files!==null)fact('Pool files',format(r.files));fact('Verified copy size',size(r.report.bytes));fact('Records',format(r.report.records));fact('Projects',format(r.report.projects));fact('Integrity','OK');if(r.report.recovery){fact('Recovery type',r.report.recovery);fact('Auxiliary file',r.auxiliaryName);fact('Auxiliary size',size(r.auxiliaryBytes));fact('Validated page images',format(r.report.validatedPages));fact('Uncommitted tail images ignored',format(r.report.ignoredTail));fact('Record checks',r.report.semantics)}
   url=URL.createObjectURL(new Blob([r.bytes],{type:'application/vnd.sqlite3'}));backup.href=url;backup.download=(cedar?'cedar-creek-':'taskiap-')+(source==='memory'?'saved-copy':r.report.recovery?'recovered-copy':'verified-backup')+'-'+new Date().toISOString().slice(0,10)+'.sqlite';backup.hidden=note.hidden=false;
  }else{status.textContent='No backup could be verified. Existing files were left untouched.';fact('Failed during',r.error.phase);fact('Reported error',r.error.name+': '+r.error.message);if(r.error.code!==null)fact('SQLite result code',String(r.error.code));for(const d of r.error.identityDiagnostics||[])fact(d.table+' · '+d.kind,d.category+': '+format(d.count))}
  worker.terminate();worker=null;
 };
 worker.onerror=e=>{buttons(false);status.textContent='The diagnostic worker could not run: '+(e.message||'unknown worker error')+'. Existing files were not reset.';worker?.terminate();worker=null};
 worker.postMessage({mode:source,expected,project:cedar?"cedar-creek-trail":undefined});
}
$('private').onclick=()=>check('private');$('memory').onclick=()=>check('memory');recover.onclick=()=>check('recover');
addEventListener('pagehide',()=>{worker?.terminate();if(url)URL.revokeObjectURL(url)});

// StorageManager's origin-wide estimate requires no database read, lock or
// recovery worker. It is available before the user requests a snapshot.
async function estimateCapacity(){
 const output=$('capacity'),button=$('capacity-refresh');
 button.disabled=true;output.textContent='Checking capacity…';
 try{const estimate=await readStorageCapacity();output.textContent=estimate?
   'Approximately '+size(estimate.usage)+' used of '+size(estimate.quota)+' browser quota; '+size(estimate.available)+' estimated headroom.':
   'This browser did not provide an available-space estimate. A storage write can still fail because of device space or browser limits.'}
 finally{button.disabled=false}
}
$('capacity-refresh').onclick=estimateCapacity;estimateCapacity();
