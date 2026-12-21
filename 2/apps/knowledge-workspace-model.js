// Shared project records, not a second register. No simulated approval or learning status.
export const ASSUMPTION_STATES=['Open','Validated','Invalidated'];
export const LESSON_CATEGORIES=['Procurement','Planning','Estimating','Design','Safety','Quality'];
export const clean=v=>String(v??'').trim();
export const name=r=>clean(r?.title||r?.name||r?.summary||r?.element||r?.id);
export const isDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(clean(s))&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const textFields=(r,fields)=>fields.map(k=>clean(r[k])).join('\n').toLowerCase();
const words=q=>clean(q).toLowerCase().split(/\s+/).filter(Boolean);
export function ids(value){
 if(Array.isArray(value))return [...new Set(value.map(clean).filter(Boolean))];
 const s=clean(value);if(!s)return [];
 if(s.startsWith('['))try{const a=JSON.parse(s);if(Array.isArray(a))return ids(a)}catch{}
 return [...new Set(s.split(',').map(clean).filter(Boolean))];
}
export const recordLinks=r=>[...new Set([...ids(r?.from),...ids(r?.links)])];
// The original register writes comma-separated links. Preserve that contract and all unknown fields.
export function externalLink(value){
 const s=clean(value); if(!s.startsWith('https://')||s.includes(','))return '';
 try{const u=new URL(s);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?u.href:''}catch{return ''}
}
export function addLink(r,id,directory){
 const https=externalLink(id);if(https){if(recordLinks(r).includes(https))return {...r};return {...r,links:[...ids(r.links),https].join(', ')}}
 const target=directory.get(id);
 if(!target||target.length!==1||id===r.id)throw Error('Choose one existing, unambiguous linked project record.');
 if(recordLinks(r).includes(id))return {...r};
 return {...r,links:[...ids(r.links),id].join(', ')};
}
export function unlink(r,id){return {...r,links:ids(r.links).filter(x=>x!==id).join(', ')}}
export function directoryOf(rows){
 const byId=new Map(),incoming=new Map();
 for(const row of rows){if(row.kind==='meta')continue;
  if(!byId.has(row.id))byId.set(row.id,[]);byId.get(row.id).push(row);
  for(const target of recordLinks(row.r)){if(!incoming.has(target))incoming.set(target,[]);incoming.get(target).push(row)}
 }
 return {byId,incoming};
}
export function association(row,dir){
 const direct=recordLinks(row.r).map(id=>({id,record:dir.byId.get(id)?.length===1?dir.byId.get(id)[0]:null,repeated:(dir.byId.get(id)?.length||0)>1,direction:'out'}));
 const incoming=(dir.incoming.get(row.id)||[]).filter(x=>x.id!==row.id).map(x=>({id:x.id,record:x,direction:'in'}));
 return [...direct,...incoming];
}
export function timing(record,today){
 if(record.status!=='Open')return ASSUMPTION_STATES.includes(record.status)?record.status.toLowerCase():'unknown';
 if(!isDay(record.verify))return 'undated';
 if(record.verify<today)return 'overdue';
 if(record.verify===today)return 'today';
 const days=(Date.parse(record.verify)-Date.parse(today))/86400000;
 return days<=14?'soon':'upcoming';
}
export function assumptionGaps(r){
 return [['basis','No basis'],['owner','No owner'],['verify','No verification date'],['ifwrong','No consequence described']].filter(([k])=>k==='verify'?!isDay(r[k]):!clean(r[k])).map(([,label])=>label);
}
export function assumptionStats(records,today){
 const out={total:records.length,open:0,overdue:0,soon:0,undated:0,validated:0,invalidated:0,gaps:0};
 for(const {r} of records){
  if(r.status==='Open')out.open++;
  const t=timing(r,today);if(t==='today'||t==='soon')out.soon++;else if(Object.hasOwn(out,t))out[t]++;
  if(assumptionGaps(r).length)out.gaps++;
 }return out;
}
const urgency={overdue:0,today:1,soon:2,undated:3,upcoming:4,invalidated:5,unknown:6,validated:7};
export function assumptionRows(records,{project='',owner='',focus='open',query='',today}={}){
 const q=words(query);
 return records.filter(({r,id})=>(!project||(project==='@shared'?!clean(r.project):r.project===project))&&(!owner||clean(r.owner)===owner)&&
  (!focus||focus==='all'||focus==='open'&&r.status==='Open'||focus==='gaps'&&assumptionGaps(r).length||focus==='soon'&&['today','soon'].includes(timing(r,today))||focus===timing(r,today))&&
  q.every(w=>textFields({...r,id},['title','id','basis','ifwrong','owner','links','reviewNote']).includes(w)))
 .sort((a,b)=>urgency[timing(a.r,today)]-urgency[timing(b.r,today)]||String(a.r.verify||'9999').localeCompare(String(b.r.verify||'9999'))||name(a.r).localeCompare(name(b.r)));
}
export function lessonRows(records,{project='',category='',focus='all',query=''}={}){
 const q=words(query);
 return records.filter(({r,id})=>(!project||(project==='@shared'?!clean(r.project):r.project===project))&&(!category||r.category===category)&&
 (focus==='all'||focus===lessonDisposition(r))&&
 q.every(w=>textFields({...r,id},['id','title','happened','learned','category','applied','links']).includes(w)))
 .sort((a,b)=>name(a.r).localeCompare(name(b.r)));
}
export function lessonDisposition(r){
 const note=clean(r.applied);if(!note||note==='—')return 'none';
 // A proposed use (common in the illustrative data) is NOT implementation.
 // Even a narrative with feedback is a reported result, not independent verification.
 if(/(?:^|\n)\d{4}-\d{2}-\d{2} · [^\n]+\nApplied:[\s\S]+?\nObserved: [^\n]+/.test(note))return 'feedback';
 if(/(?:^proposed|not yet verified|not implemented|not verified|planned for)/i.test(note))return 'proposed';
 return 'note';
}
export function lessonStats(records){
 const result={total:records.length,feedback:0,proposed:0,note:0,none:0};
 for(const {r} of records)result[lessonDisposition(r)]++;
 return result;
}
const STOP=new Set('this that what were with when from their about because before after would could should while using use which there have each across must they into these those project work activity plan planned stage construction'.split(' '));
export function terms(text){return [...new Set(clean(text).toLowerCase().match(/[\p{L}\p{N}]{4,}/gu)||[])].filter(w=>!STOP.has(w))}
export function lessonMatches(rows,target,limit=150){
 if(!target)return [];
 const t=terms([name(target.r),target.r.weather,target.r.description,target.r.notes,target.r.discipline,target.r.crew,target.r.location].filter(Boolean).join(' '));
 return rows.map(row=>{const full=new Set(terms([row.r.title,row.r.happened,row.r.learned].join(' ')));return {row,shared:t.filter(w=>full.has(w))}})
 .filter(x=>x.shared.length).sort((a,b)=>b.shared.length-a.shared.length||name(a.row.r).localeCompare(name(b.row.r))).slice(0,limit);
}
function required(v,label,max=2000){const t=clean(v);if(!t)throw Error(label+' is required.');if(t.length>max)throw Error(label+' is too long.');return t}
function optional(v,label,max=2000){const t=clean(v);if(t.length>max)throw Error(label+' is too long.');return t}
function dayOrEmpty(v,label){v=clean(v);if(v&&!isDay(v))throw Error(label+' must be a valid date.');return v}
export function assumptionChange(original,draft,{actor,today,newRecord=false}){
 const who=required(actor,'Reviewer name',80);
 if(!isDay(today))throw Error('Choose a valid review date.');
 const title=required(draft.title,'Assumption',240),basis=optional(draft.basis,'Basis'),owner=optional(draft.owner,'Owner',120),verify=dayOrEmpty(draft.verify,'Verify by'),ifwrong=optional(draft.ifwrong,'Consequence');
 const status=clean(draft.status);
 if(!ASSUMPTION_STATES.includes(status))throw Error('Choose an actual assumption status.');
 const changed=['title','basis','ifwrong'].some(k=>clean(original[k])!==({title,basis,ifwrong})[k]);
 const needsReview=status!==original.status||!newRecord&&status!=='Open'&&changed;
 // New, still-open assumptions can be incomplete. A review outcome cannot.
 if(status!=='Open'&&(!basis||!owner||!ifwrong))throw Error('A disposition needs a basis, accountable owner and consequence.');
 const result={...original,title,basis,owner,verify,ifwrong,status};
 if(newRecord)result.made=today;
 if((needsReview&&(!newRecord||status!=='Open'))||clean(draft.reviewNote)){
  result.reviewNote=required(draft.reviewNote,'Reason or verification result');
  result.reviewedBy=who;result.reviewedOn=today;
 }return result;
}
export function lessonChange(original,draft,{actor}){
 required(actor,'Editor name',80);
 const category=clean(draft.category);
 if(!category)throw Error('Choose a category.');
 return {...original,title:required(draft.title,'Lesson',240),category,happened:required(draft.happened,'What happened'),learned:required(draft.learned,'What we do now')};
}
export const APPLICATION_KINDS=new Set(['activities','wbs','requirements','sops','packages','actions','decisions','rfis','submittals','risks','issues','round-plans','deliverables','commitments','field-reports','punch','inventory','components','model-elements']);
export function applicationTarget(dir,id){
 const rows=dir.byId.get(id);
 if(rows?.length!==1||!APPLICATION_KINDS.has(rows[0].kind)||!clean(rows[0].r.project))throw Error('Choose a unique, project-specific work record.');
 return rows[0];
}
export function relatedActions(source,dir,target=''){
 return [...new Map((dir.incoming.get(source.id)||[]).filter(x=>x.kind==='actions'&&x.r.from===source.id&&(!target||recordLinks(x.r).includes(target))).map(x=>[x.id,x])).values()];
}
export function makeAction(source,target,{id,owner,due,description,actor},dir){
 required(actor,'Planner name',80);
 target=applicationTarget(dir,target.id);
 if(!isDay(due))throw Error('Set a due date for the follow-up.');
 if(!id||dir.byId.has(id))throw Error('Follow-up id is not unique.');
 if(!clean(target.r.project))throw Error('A follow-up needs a project.');
 if(relatedActions(source,dir,target.id).some(x=>x.r.status==='Open'))throw Error('An open follow-up already links this source and work record.');
 const note=required(description,'Follow-up action',350);
 return {id,project:target.r.project,title:note,owner:required(owner,'Action owner',120),due,status:'Open',from:source.id,links:target.id};
}
export function recordApplication(source,target,{actor,today,what,outcome,closeId=''},dir){
 const reviewer=required(actor,'Reviewer name',80);
 target=applicationTarget(dir,target.id);
 if(!isDay(today))throw Error('Choose a valid application date.');
 const applied=required(what,'What changed in actual work'),feedback=required(outcome,'Observed result / feedback');
 const row=addLink(source,target.id,dir.byId);
 const entry=today+' · '+name(target.r)+' ('+target.id+') · '+reviewer+'\nApplied: '+applied+'\nObserved: '+feedback;
 const old=clean(source.applied);row.applied=old?old+'\n\n'+entry:entry;
 let close=null;
 if(closeId){const candidate=relatedActions(source,dir,target.id).find(x=>x.id===closeId&&x.r.status==='Open'&&x.r.project===target.r.project);if(!candidate)throw Error('The selected open follow-up no longer matches.');close={...candidate,r:{...candidate.r,status:'Done'}}}
 return {row,close};
}
