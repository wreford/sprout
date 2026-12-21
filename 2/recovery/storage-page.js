const $=id=>document.getElementById(id),facts=$('facts'),status=$('status'),backup=$('backup'),note=$('backup-note');
let worker,url;
function clear(){if(url)URL.revokeObjectURL(url);url=null;backup.hidden=note.hidden=true;backup.removeAttribute('href');facts.replaceChildren();$('results').hidden=true}
const format=n=>Intl.NumberFormat('en-CA').format(n);
const size=n=>typeof n==='number'?format(Math.round(n/1048576*10)/10)+' MiB':'Not reported';
function fact(key,value){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;facts.append(dt,dd)}
function buttons(disabled){$('private').disabled=$('memory').disabled=disabled}
function check(source){
 worker?.terminate();clear();buttons(true);status.textContent='Checking the selected local copy. Do not close this page.';
 worker=new Worker(new URL('./storage-worker.js',import.meta.url),{type:'module'});
 worker.onmessage=({data:r})=>{
  buttons(false);$('results').hidden=false;
  if(r.estimate){fact('Storage used',size(r.estimate.usage));fact('Estimated quota',size(r.estimate.quota))}
  if(r.ok){status.textContent='SQLite integrity check passed. A validated local backup is ready.';
   fact('Source',r.source);if(r.files!==null)fact('Pool files',format(r.files));fact('Verified copy size',size(r.report.bytes));fact('Records',format(r.report.records));fact('Projects',format(r.report.projects));fact('Integrity','OK');
   url=URL.createObjectURL(new Blob([r.bytes],{type:'application/vnd.sqlite3'}));backup.href=url;backup.download='taskiap-'+(source==='memory'?'saved-copy':'verified-backup')+'-'+new Date().toISOString().slice(0,10)+'.sqlite';backup.hidden=note.hidden=false;
  }else{status.textContent='No backup could be verified. Existing files were left untouched.';fact('Failed during',r.error.phase);fact('Reported error',r.error.name+': '+r.error.message);if(r.error.code!==null)fact('SQLite result code',String(r.error.code))}
  worker.terminate();worker=null;
 };
 worker.onerror=e=>{buttons(false);status.textContent='The diagnostic worker could not run: '+(e.message||'unknown worker error')+'. Existing files were not reset.';worker?.terminate();worker=null};
 worker.postMessage(source);
}
$('private').onclick=()=>check('private');$('memory').onclick=()=>check('memory');
addEventListener('pagehide',()=>{worker?.terminate();if(url)URL.revokeObjectURL(url)});
