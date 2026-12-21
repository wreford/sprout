// FLEX is a separate support-work queue: neither claim nor completion releases a production package.
export const KIND='flex-jobs';
export const CATEGORIES=['Training','Lessons learned','Housekeeping','Tools','Planning'];
const EXAMPLES=[
 ['lessons','Lessons learned','Capture one lesson from the last shift',15,'At the crew room: discuss what happened and what to change. Submit a draft lesson for review.'],
 ['training','Training','Review a current crew procedure together',30,'In the crew room, review only a current approved procedure. This does not certify competence or replace required training.'],
 ['tools','Tools','Organize inactive toolbox inventory',20,'Use the designated tool store only; create a missing-tool list. No equipment maintenance, energization or inspections.'],
 ['housekeeping','Housekeeping','Tidy the designated crew room and store',30,'Only the designated safe support area. No restricted workface, waste handling, lifting or hazardous material work.'],
 ['planning','Planning','Review tomorrow’s handover questions',45,'Identify drawing, access or coordination questions at the crew room. Do not clear holds or change the work plan.']
];
const safeStatuses={requirements:['verified','accepted','closed'],permits:['issued'],rfis:['closed','answered'],submittals:['approved'],issues:['closed'],commitments:['awarded'],inventory:['received','available']};
const norm=s=>String(s??'').trim().toLowerCase();
const isDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'');
export const dayKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const recordId=(project,crew,task,date)=>'flex:'+encodeURIComponent(project)+':'+encodeURIComponent(crew)+':'+task+':'+date;
export function crewOptions(data,project,today){
 const wbs=new Map((data.wbs||[]).filter(r=>r.project===project).map(r=>[r.id,r]));
 const by=new Map();
 for(const a of data.activities||[]){
  if(a.project!==project||!a.crew?.trim()||a.pct==null||a.pct===''||Number(a.pct)>=100||Number(a.size)<=0||!wbs.has(a.wbs))continue;
  const scope=wbs.get(a.wbs);
  // Find the active or closest upcoming scheduled assignment. Links are context, never release.
  const rank=(a.start<=today&&a.finish>=today?0:a.finish<today?2:1);
  const old=by.get(a.crew);
  if(!old||rank<old.rank||rank===old.rank&&String(a.start).localeCompare(old.activity.start)<0)
   by.set(a.crew,{name:a.crew,activity:a,scope,rank});
 }
 return [...by.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
export function proposals(data,project,date,asOf){
 if(project!=='harbour-island')return [];
 return crewOptions(data,project,asOf).flatMap(c=>EXAMPLES.map(([key,category,title,minutes,description])=>({
  id:recordId(project,c.name,key,date),project,crew:c.name,category,title,minutes,description,day:date,recurring:true,example:true,scope:c.scope.id,activity:c.activity.id,scopeName:c.scope.name,prerequisites:[],supportOnly:true,status:'Available'
 })));
}
export function rowsFor(data,project,date,asOf){
 const stored=(data[KIND]||[]).filter(r=>r.project===project),by=new Map(stored.map(r=>[r.id,r]));
 const suggestions=proposals(data,project,date,asOf).filter(x=>!by.has(x.id)&&!stored.some(r=>r.recurring&&r.status==='Claimed'&&r.crew===x.crew&&r.category===x.category));
 return [...stored.filter(r=>!r.recurring||r.day===date||r.status==='Claimed'),...suggestions];
}
export function blocker(row,data,asOf){
 if(!row.supportOnly)return 'Production work requires its normal package release.';
 if(!CATEGORIES.includes(row.category)||!Number.isInteger(row.minutes)||row.minutes<5||row.minutes>480)return 'Review task category and duration.';
 if(!row.crew||!(data.activities||[]).some(a=>a.project===row.project&&a.crew===row.crew&&Number(a.size)>0&&Number(a.pct)<100))return 'Crew assignment no longer exists.';
 if(!row.scope||!(data.wbs||[]).some(r=>r.project===row.project&&r.id===row.scope))return 'Linked scope no longer exists.';
 if(!row.activity||!(data.activities||[]).some(r=>r.project===row.project&&r.id===row.activity&&r.crew===row.crew&&r.wbs===row.scope))return 'Linked crew activity changed.';
 if(!Array.isArray(row.prerequisites))return 'Prerequisites have not been assessed.';
 for(const p of row.prerequisites){
  const r=(data[p.kind]||[]).find(r=>r.id===p.id&&r.project===row.project);
  if(!r||!safeStatuses[p.kind]?.includes(norm(r.status)))return 'Unresolved prerequisite '+p.id;
  if(p.kind==='permits'&&(!isDate(r.issued)||r.issued>asOf||!isDate(r.expires)||r.expires<asOf))return 'Permit validity not confirmed: '+p.id;
 }
 return '';
}
export function transition(row,action,who,at,data,asOf,{confirmed=false,note=''}={}){
 if(!String(who||'').trim())throw Error('Name required.');
 if(action==='Claim'){
  if(row.status!=='Available'||blocker(row,data,asOf))throw Error('Task is no longer available.');
  if(!confirmed)throw Error('Confirm safe support conditions first.');
  return {...row,status:'Claimed',claimedBy:who,claimedAt:at,conditionsConfirmed:true};
 }
 if(row.status!=='Claimed'||row.claimedBy!==who)throw Error('Only the named claimant may change a claimed task.');
 if(action==='Return')return {...row,status:'Available',returnedBy:who,returnedAt:at,claimedBy:'',claimedAt:'',conditionsConfirmed:false};
 if(action==='Complete'){
  if(blocker(row,data,asOf)||!confirmed)throw Error('Review current prerequisites and support conditions.');
  if(row.category==='Lessons learned'&&!note.trim())throw Error('Capture your lesson first.');
  return {...row,status:'Done',completedBy:who,completedAt:at,note:note.trim(),conditionsConfirmed:true};
 }
 throw Error('Unknown action.');
}
export function filtered(rows,{crew,minutes,category,status},data,asOf){
 return rows.filter(r=>(!crew||r.crew===crew)&&(!category||r.category===category)&&(status==='all'||r.status===status)&&
  (r.status!=='Available'||Number(r.minutes)<=minutes)).map(r=>({...r,blocked:blocker(r,data,asOf)}))
 .sort((a,b)=>Number(!!a.blocked)-Number(!!b.blocked)||a.minutes-b.minutes||a.title.localeCompare(b.title));
}
export function customJob({project,crew,context,category,title,minutes,description,day,id,who}){
 const t=String(title||'').trim(),d=String(description||'').trim();
 if(!t||t.length>140||!d||d.length>600||!CATEGORIES.includes(category)||!Number.isInteger(minutes)||minutes<5||minutes>480||!context||context.name!==crew)throw Error('Provide a task, safe support-area instructions and 5–480 minutes.');
 return {id,project,crew,category,title:t,description:d,minutes,day,scope:context.scope.id,activity:context.activity.id,scopeName:context.scope.name,prerequisites:[],supportOnly:true,status:'Available',createdBy:who,createdAt:new Date().toISOString(),recurring:false,example:false};
}
