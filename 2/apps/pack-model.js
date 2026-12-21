// PACK works on the shared project record graph, not a fixture. This pure module
// is also usable by future combined views (SITE/PACK and ROUNDS/PACK).
export const LABELS = {rfis:'RFI',submittals:'Submittal',permits:'Permit',inventory:'Materials',packages:'Design package',requirements:'Requirement',issues:'Issue',commitments:'Commitment',wbs:'Work package'};
export {recordURL as sourceURL} from '../host/core-directory.js';
import {recordURL as sourceURL} from '../host/core-directory.js';
import {hierarchy} from '../host/project-graph.js';
import {validDate as dated} from '../../engine/time.js';
const titleOf=r=>r.title||r.name||r.id;
const array=x=>Array.isArray(x)?x:[];
const min=xs=>xs.filter(dated).sort()[0]||'';
const max=xs=>xs.filter(dated).sort().at(-1)||'';
const unfinished=a=>a.pct===''||a.pct==null||Number(a.pct)<100;
export function withForecast(rows,plan,error=''){
 const by=new Map((plan?.rows||[]).map(a=>[a.id,a]));
 return rows.map(r=>{const scheduled=r.packageActs.map(a=>by.get(a.id)).filter(Boolean), complete=scheduled.length===r.packageActs.length&&scheduled.every(a=>dated(a.start)&&dated(a.finish));return {...r,controlForecast:r.controlRecord?by.get(r.controlRecord.id)||null:null,packageActs:r.packageActs.map(a=>({...a,forecastStart:by.get(a.id)?.start||'',forecastFinish:by.get(a.id)?.finish||'',forecastFloat:by.get(a.id)?.float??null,forecastCritical:by.get(a.id)?.critical===true})),forecastStart:complete?min(scheduled.map(a=>a.start)):'',forecastFinish:complete?max(scheduled.map(a=>a.finish)):'',forecastError:error||(!complete&&r.packageActs.length?'Forecast did not include all linked activities.':'')}})
}
const normalized=s=>String(s||'').toLowerCase();
export function packageRows(db, project, analysis) {
 const scoped=kind=>array(db[kind]).filter(r=>!r.project||r.project===project);
 const wbs=scoped('wbs'), acts=scoped('activities'), graph=hierarchy(wbs), actBy=new Map(acts.map(a=>[a.id,a]));
 const ancestry=id=>graph.ancestors(id).slice(1).reverse().map(k=>graph.byId.get(k)).filter(Boolean).map(titleOf);
 const lookup=new Map(); for(const k of Object.keys(LABELS))for(const r of scoped(k))lookup.set(k+'|'+r.id,r);
 const touches=new Map(); for(const item of array(analysis?.open))touches.set(item.kind+'|'+item.id,item);
 const allOpen=array(analysis?.review);
 return wbs.filter(r=>(r.type==='IWP'||r.type==='CWP')&&r.project===project).map(r=>{
  const descendants=graph.branch(r.id),branch=new Set(descendants.map(x=>x.id)),workDetails=descendants.filter(x=>x.id!==r.id&&x.planningDetail),childDetails=(graph.children.get(r.id)||[]).filter(x=>x.planningDetail||graph.branch(x.id).some(y=>y.planningDetail)),controlRecord=r.planningDetail?actBy.get(r.control)||null:null, packageActs=acts.filter(a=>branch.has(a.wbs)), activityIds=new Set(packageActs.map(a=>a.id)), unfinishedActs=packageActs.filter(unfinished);
  const holds=[],masterHolds=[],componentIds=new Set(array(r.componentIds)),masterIds=new Set([...array(r.activityIds),...(controlRecord?[controlRecord.id]:[])]);
  for(const item of allOpen){
   const key=item.kind+'|'+item.id, linked=touches.get(key), hit=array(linked?.holds).filter(a=>activityIds.has(a));
   // Direct package references remain visible even with no activity assignment.
   // A reference to an activity already complete is not an open-work mapping.
   const direct=item.kind==='wbs'&&branch.has(item.id)||array(item.refs).some(id=>branch.has(id)||componentIds.has(id))||array(r.constraintRefs).includes(key);
   const masterHit=array(linked?.holds).filter(id=>masterIds.has(id));if(!hit.length&&!direct&&!masterHit.length)continue;
   const record=lookup.get(key)||{};
   const paths=hit.map(id=>({id,via:array(linked.by?.[linked.holds.indexOf(id)])}));
   const mapped={...item,title:titleOf(record)||item.id,status:record.status||'Not stated',
    owner:record.owner||record.to||record.raised||record.from||record.firm||record.vendor||'',
    activity:paths,direct,href:project==='harbour-island'?sourceURL(item.kind,item.id,{project}):'atlas.html?project='+encodeURIComponent(project)+'#rec='+encodeURIComponent(item.kind)+'/'+encodeURIComponent(item.id)};if(hit.length||direct)holds.push(mapped);else if(masterHit.length)masterHolds.push({...mapped,activity:masterHit.map(id=>({id,via:array(linked.by?.[linked.holds.indexOf(id)])}))});
  }
  holds.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.id.localeCompare(b.id));
  const stored=String(r.status||'Not stated'), complete=/^complete[d]?$/i.test(stored), ownHold=/^constrained$|^on hold$|^held$/i.test(stored);
  const known=holds.length>0||ownHold;
  const state=known?'hold':r.modelElementIds?.length&&complete?'complete':(r.planningDetail||r.modelElementIds?.length)&&!packageActs.length?'detail':complete?'complete':!packageActs.length?'unmapped':'review';
  return {...r,stored,complete,state,holds,masterHolds,controlRecord,contextActivities:[...masterIds].map(id=>actBy.get(id)).filter(Boolean),planningStart:r.planningDetail?r.start:'',planningFinish:r.planningDetail?r.finish:'',workDetailCount:workDetails.length,childDetails,parentCwp:graph.ancestors(r.id).slice(1).find(id=>graph.byId.get(id)?.type==='CWP')||'',packageActs,unfinishedActs,start:min(packageActs.map(a=>a.start)),finish:max(packageActs.map(a=>a.finish)),ancestry:ancestry(r.id)};
 }).sort((a,b)=>Number(b.state==='hold')-Number(a.state==='hold')||(a.start||'9999').localeCompare(b.start||'9999')||String(a.name||a.id).localeCompare(String(b.name||b.id)));
}
export function filterRows(rows,{type='IWP',filter='all',q=''}={}) {
 const terms=normalized(q).trim().split(/\s+/).filter(Boolean);
 return rows.filter(r=>(type==='all'||r.type===type)&&(filter==='all'||r.state===filter)&&terms.every(t=>normalized([r.name,r.id,r.owner,r.discipline,r.stored,...r.ancestry,...r.holds.map(x=>x.title)].join(' ')).includes(t)));
}
export function stateLabel(r) {
 return r.state==='hold'?(r.complete?'Completed · hold flagged':'Known hold'):r.modelElementIds?.length&&r.stored==='Planned'?'Planned · release review':r.state==='detail'?(r.complete?'Detail · master complete':'Detail · release review'):r.state==='complete'?'Stored complete':r.state==='unmapped'?'No activity link':'No mapped open holds';
}
