// A link must come from the actual selected record or its explicit X-ray edge.
// Keep route adapters here so cards don't guess URL params from an app's name.
import {recordURL} from './core-directory.js';
const path=(stem,values)=>{const q=new URLSearchParams(Object.entries(values).filter(([,v])=>v));return stem+(q.size?'?'+q:'')};
const apps='/2/apps/', lab='/2/lab/';
const realDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';
const isPack=r=>r?.kind==='wbs'&&['CWP','IWP'].includes(r.type);
const roundsAction=r=>r.kind==='actions'&&(/^action-rounds-/.test(r.id)||/^ROUNDS · /.test(r.title||''));
export function recordRoute(r,project,date){
  if(!r?.id||!r.kind)return '';
  if(r.kind==='activities')return path(apps+'schedule-studio.html',{project,activity:r.id,date:realDate(date)});
  if(r.kind==='field-reports')return path(apps+'site-pulse.html',{project,report:r.id});
  if(roundsAction(r))return path(lab+'rounds.html',{project,view:'saved',show:r.id});
  const route=recordURL(r.kind,r.id,{project});return route?apps+route:'';
}
const direct=x=>x.reasons.some(v=>v.startsWith('Component ')||v.startsWith('Selection '));
const activityHop=x=>x.reasons.some(v=>v.startsWith('Via activity'));
const relatedDate=r=>realDate(r.date)||realDate(r.day)||realDate(r.reported)||realDate(r.start)||'';
const closed=r=>/^(closed|met|done|complete|compliant|verified|accepted|cancelled)$/i.test(String(r.status||'').trim());
export function orderedConnections(rows) {
  const order=x=>direct(x)?0:activityHop(x)?1:2;
  return [...rows].sort((a,b)=>order(a)-order(b)||
    (+closed(a.record))-(+closed(b.record))||
    relatedDate(b.record).localeCompare(relatedDate(a.record))||
    String(a.record.id).localeCompare(String(b.record.id)));
}
export function connectionActions(result,{project,date,model}){
  const row=orderedConnections(result.rows), first=fn=>row.find(x=>fn(x.record))?.record;
  const options=[];
  function put(label,r,href){if(r&&href)options.push({label,record:r,href})}
  const activity=first(r=>r.kind==='activities'), photo=first(r=>r.kind==='field-reports'&&r.photo)||first(r=>r.kind==='field-reports');
  const requirement=first(r=>r.kind==='requirements'), risk=first(r=>r.kind==='risks');
  const pack=first(isPack), round=first(roundsAction);
  put('Schedule',activity,recordRoute(activity,project,date));put('PULSE',photo,recordRoute(photo,project,date));
  put('TRACE',requirement,recordRoute(requirement,project,date));put('Risks',risk,recordRoute(risk,project,date));
  if(pack)put('PACK',pack,path(apps+'pack.html',{project,type:pack.type,show:pack.id}));
  if(round)put('ROUNDS',round,recordRoute(round,project,date));
  else if(photo)put('ROUNDS',photo,path(lab+'rounds.html',{project,view:'observations',kind:'field-reports',show:photo.id,date:realDate(date)}));
  if(result.root?.kind==='model-elements'){
    put('Inspect',result.root,path(apps+'site-inspect.html',{project,model,object:result.root.id}));
    if(project==='harbour-island')put('Xtrůd',result.root,path('/parametricIDE/',{part:result.root.id,kind:'model-elements'}));
  }
  if(result.component)put('CORE',result.component,recordRoute(result.component,project,date));
  return options;
}
export function relationType(x){return direct(x)?'Direct link':activityHop(x)?'Via activity':'Package context'}
