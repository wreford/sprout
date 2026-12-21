// Primavera P6 XER table exchange. No remote service or P6 installation is used.
// The native scheduler remains the sole calculator. This adapter maps only
// whole-day task/milestone activities, links, actuals and the two supported
// constraints. It never imports cost/resource assignments, calendars or baselines.
import {dateMS as day,DAY_MS as MS} from '../../engine/time.js';
import {editable,changed,milestone,started,statusOf,patched,validate,relationFields,edges} from './schedule-studio-model.js';
const MAX_FILE=20*1024*1024,MAX_ROWS=120000,MAX_TASKS=20000;
const field=/^[a-z][a-z0-9_]{0,80}$/i;
const trim=v=>String(v??'').trim();
const date=v=>{const s=trim(v);if(!s)return '';const m=/^(\d{4}-\d{2}-\d{2})(?:[ T]\d{2}:\d{2}(?::\d{2})?)?$/.exec(s);if(!m||!Number.isFinite(day(m[1]))||new Date(day(m[1])).toISOString().slice(0,10)!==m[1])throw Error('Invalid XER date: '+s);return m[1]};
const working=d=>Number.isFinite(day(d))&&![0,6].includes(new Date(day(d)).getUTCDay());
const iso=d=>new Date(d).toISOString().slice(0,10);
function workdays(s,f){let a=day(s),b=day(f);if(!Number.isFinite(a+b)||b<a)return 0;const n=Math.round((b-a)/MS)+1,w=Math.floor(n/7);let rest=w*5;for(let i=w*7;i<n;i++){const d=new Date(a+i*MS).getUTCDay();if(d!==0&&d!==6)rest++}return rest}
function advance(s,n){let d=day(s);if(!Number.isFinite(d)||!working(s)||!Number.isSafeInteger(n)||n<0||n>36500)throw Error('Invalid weekday duration');while(n){d+=MS;if(![0,6].includes(new Date(d).getUTCDay()))n--}return iso(d)}
const required=(v,msg)=>{const s=trim(v);if(!s)throw Error(msg);return s};
const number=(v,msg)=>{if(trim(v)==='')throw Error(msg);const n=Number(v);if(!Number.isFinite(n))throw Error(msg);return n};
function wholeDays(v,h,label,{signed=false,max=36500}={}){const n=number(v,label+': missing or invalid hours')/h,rounded=Math.round(n);if(Math.abs(n-rounded)>1e-7||Math.abs(rounded)>max||!signed&&rounded<0)throw Error(label+': '+v+' hours is not a supported whole working-day duration at '+h+' h/day.');return rounded}
export function decodeXer(bytes){if(!(bytes instanceof Uint8Array))bytes=new Uint8Array(bytes);if(bytes.length>MAX_FILE)throw Error('XER is larger than 20 MiB.');try{return {text:new TextDecoder('utf-8',{fatal:true}).decode(bytes),encoding:'UTF-8'}}catch{return {text:new TextDecoder('windows-1252').decode(bytes),encoding:'Windows-1252'}}}
export function parseXer(input){
 const raw=String(input).replace(/^\uFEFF/,'');if(raw.length>MAX_FILE)throw Error('XER exceeds the 20 MiB planning exchange limit.');if(raw.includes('\0'))throw Error('XER contains a NUL byte.');
 const lines=raw.split(/\r\n|\n|\r/),header=lines.shift()?.split('\t');if(header?.[0]!=='ERMHDR')throw Error('Expected an ERMHDR Primavera XER header.');
 const tables=new Map();let table=null,fields=null,count=0,ended=false;
 for(const [i,line] of lines.entries()){
  if(!line.trim())continue;if(ended)throw Error('Unexpected data after %E at line '+(i+2));if(line.length>2_000_000)throw Error('XER row exceeds size limit.');
  const parts=line.split('\t'),cmd=parts.shift();switch(cmd){
   case '%T':{const name=required(parts[0],'Missing table name').toUpperCase();if(!field.test(name)||tables.has(name))throw Error('Invalid or duplicate XER table: '+name);if(table&&!fields)throw Error('Table '+table.name+' is missing a field header.');table={name,fields:null,rows:[]};tables.set(name,table);fields=null;break}
   case '%F':{if(!table||fields)throw Error('Unexpected XER field header at line '+(i+2));while(parts.at(-1)==='')parts.pop();fields=parts.map(f=>f.toLowerCase());if(!fields.length||fields.length>300||new Set(fields).size!==fields.length||fields.some(f=>!field.test(f)))throw Error('Invalid/duplicate field names in '+table.name);table.fields=fields;break}
   case '%R':{if(!table||!fields)throw Error('XER record has no table or field header at line '+(i+2));if(++count>MAX_ROWS)throw Error('XER exceeds '+MAX_ROWS+' rows.');while(parts.length>fields.length&&parts.at(-1)==='')parts.pop();if(parts.length!==fields.length)throw Error(table.name+' line '+(i+2)+': expected '+fields.length+' tab-delimited fields, got '+parts.length+'.');const r=Object.create(null);for(let j=0;j<fields.length;j++)r[fields[j]]=parts[j];table.rows.push(r);break}
   case '%E':if(table&&!fields)throw Error('Table '+table.name+' is missing a field header.');ended=true;break;
   default:throw Error('Unknown XER record marker at line '+(i+2)+': '+String(cmd).slice(0,30));
  }
 }
 if(!ended)throw Error('XER has no %E end marker; the file may be incomplete.');if(!tables.get('TASK')?.rows.length)throw Error('XER has no TASK activity records.');if(tables.get('TASK').rows.length>MAX_TASKS)throw Error('XER exceeds '+MAX_TASKS+' activities.');
 return {version:header[1]||'Unspecified',tables,count};
}
const rows=(parsed,k)=>parsed.tables.get(k)?.rows||[];
function unique(rs,key,label){const m=new Map();for(const r of rs){const v=required(r[key],label+': missing '+key);if(m.has(v))throw Error(label+': duplicate '+key+' '+v);m.set(v,r)}return m}
export function sources(parsed){
 const ps=unique(rows(parsed,'PROJECT'),'proj_id','PROJECT'),tasks=rows(parsed,'TASK'),data=new Map();for(const t of tasks){const id=required(t.proj_id,'TASK is missing proj_id'),p=ps.get(id);if(!data.has(id))data.set(id,{id,code:trim(p?.proj_short_name)||id,activities:0,dataDate:'',calendars:new Set()});const d=data.get(id);d.activities++;const calendar=trim(t.clndr_id)||trim(p?.clndr_id);if(calendar)d.calendars.add(calendar)}
 return [...data.values()].map(d=>{const p=ps.get(d.id);let dataDate='';try{dataDate=date(trim(p?.sum_data_date)||trim(p?.data_date))}catch{}return {...d,dataDate,calendars:[...d.calendars]}}).sort((a,b)=>a.code.localeCompare(b.code)||a.id.localeCompare(b.id));
}
export function sourceHours(parsed,source){const cal=unique(rows(parsed,'CALENDAR'),'clndr_id','CALENDAR'),values=source.calendars.map(id=>Number(cal.get(id)?.day_hr_cnt)).filter(n=>Number.isFinite(n)&&n>0&&n<=24);return values.length&&values.every(n=>n===values[0])?values[0]:null}
export function sourceWbs(parsed,sourceId,targets=[]){
 const list=rows(parsed,'PROJWBS').filter(r=>r.proj_id===sourceId),by=unique(list,'wbs_id','PROJWBS'),codes=new Map(),names=new Map();
 const add=(index,key,w)=>{if(!key)return;const v=index.get(key);if(v===undefined)index.set(key,w.id);else if(v!==w.id)index.set(key,null)};for(const w of targets){for(const code of new Set([trim(w.id),trim(w.code),trim(w['p6-wbs-code'])]))add(codes,code,w);add(names,trim(w.name),w)}
 return [...by].map(([id,r])=>{const chain=[],seen=new Set();let next=r;while(next){const key=next.wbs_id;if(seen.has(key))throw Error('WBS parent cycle at '+key);if(seen.size>=64)throw Error('WBS nesting exceeds 64 parent levels at '+key);seen.add(key);chain.unshift(trim(next.wbs_short_name)||trim(next.wbs_name)||key);next=by.get(next.parent_wbs_id)}const code=trim(r.wbs_short_name)||id,name=trim(r.wbs_name)||id;return {id,code,name,path:chain.join(' / '),defaultTarget:codes.get(code)||names.get(name)||''}})
}
const taskType=t=>({TT_Task:'Task',TT_Mile:'Milestone',TT_FinMile:'Milestone'})[trim(t)]||null;
const relType=t=>/^PR_(FS|SS|FF|SF)$/.exec(t)?.[1]||null;
const supportedConstraint={CS_MSOA:'notBefore',CS_MEOB:'finishBy'};
function constraints(t,d,label,errors){
 // If the source doesn't include both columns, leave existing local inputs as-is.
 if(!Object.hasOwn(t,'cstr_type'))return;d.notBefore='';d.finishBy='';
 for(const suffix of ['', '2']){const code=trim(t['cstr_type'+suffix]),v=trim(t['cstr_date'+suffix]);if(!code||['CS_ASAP','NA'].includes(code))continue;const mapped=supportedConstraint[code];if(!mapped){errors.push(label+': unsupported P6 constraint '+code+'; not silently flattened.');continue}try{const when=date(v);if(!when||!working(when))throw Error('Constraint requires weekday date');if(d[mapped]&&d[mapped]!==when)throw Error('Duplicate incompatible constraint');d[mapped]=when}catch(e){errors.push(label+': '+e.message)}}
}
const hash=s=>{let a=0x811c9dc5,b=0x9e3779b9;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),0x01000193);b=Math.imul(b^s.charCodeAt(i),0x85ebca6b)}return ((a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0'))};
export function stageXer(parsed,{sourceId,targetProject,dataDate,hours,records=[],allRecords=records,wbs=[],wbsMap=new Map(),acceptCalendar=false,omitExternal=false}={}){
 const errors=[],warnings=[],mapped=[],created=new Set(),drafts=new Map(),nextRecords=[...records];
 const source=sources(parsed).find(p=>p.id===sourceId);if(!source)throw Error('Choose a source project.');if(!targetProject||!working(dataDate))throw Error('Choose a target project and weekday analysis date.');
 hours=Number(hours);if(!Number.isFinite(hours)||hours<1||hours>24)throw Error('Set working hours per day between 1 and 24.');
 if(!acceptCalendar)errors.push('Confirm that P6 dates/durations are normalized to TaskIAP’s common Monday–Friday calendar (no imported shifts/holidays).');
 if(source.calendars.length>1)warnings.push(source.calendars.length+' source calendars will be normalized to one weekday calendar; shifts and exceptions are not imported.');
 if(sources(parsed).filter(p=>p.code===source.code).length>1)errors.push('More than one source project uses the same project code; unique project codes are required.');
 if(source.activities>2500)warnings.push('This is a large project. Native preview may take longer; unsupported or oversized networks will be rejected before commit.');
 if(source.dataDate&&source.dataDate!==dataDate)warnings.push('P6 data date '+source.dataDate+' differs from analysis date '+dataDate+'. Dates use the selected TaskIAP analysis cutoff.');
 const dayHints=sourceHours(parsed,source);if(dayHints!==null&&dayHints!==hours)warnings.push('Source calendar reports '+dayHints+' h/day; selected conversion is '+hours+' h/day.');
 if(source.calendars.length){const cals=unique(rows(parsed,'CALENDAR'),'clndr_id','CALENDAR'),hs=new Set(source.calendars.map(x=>Number(cals.get(x)?.day_hr_cnt)).filter(x=>Number.isFinite(x)&&x>0));if(hs.size>1)errors.push('Source calendars have different hours per day. Split into compatible calendar groups before import.');}
 const excluded=['TASKRSRC','PROJCOST','RSRC','TASKACTV','ACTVTYPE','TASKMEMO','UDFVALUE','RISK','PROJRISK'].filter(k=>rows(parsed,k).length);
 if(excluded.length)warnings.push('Not imported: '+excluded.map(k=>k+' ('+rows(parsed,k).length+')').join(', ')+'. Resource assignments, costs, codes, notebooks and risk data stay outside this exchange.');
 const states=rows(parsed,'TASK'),allBy=unique(states,'task_id','TASK'),tasks=states.filter(t=>t.proj_id===source.id),codeMap=unique(tasks,'task_code','TASK code in source project'),targetBy=new Map(records.map(a=>[a.id,a])),allIds=new Set(allRecords.map(a=>a.id)),wbsTargets=new Set(wbs.map(w=>w.id)),sourceNodes=new Map(sourceWbs(parsed,source.id,wbs).map(q=>[q.id,q])),bySource=new Map(),useIds=new Set();
 const localCodes=new Map();for(const a of records){if(a['p6-project-code']!==source.code||!a['p6-task-code'])continue;const c=a['p6-task-code'];if(localCodes.has(c))errors.push('Target has more than one mapped activity for '+source.code+' / '+c);localCodes.set(c,a)}
 for(const t of tasks){const code=t.task_code,label=code+' · '+(trim(t.task_name)||'Activity'),kind=taskType(t.task_type);if(!kind){errors.push(label+': unsupported activity type '+(t.task_type||'(missing)')+'. Resource-dependent/summary/LOE activities are not mapped to tasks.');continue}
  if(t.task_type==='TT_FinMile')warnings.push(label+': finish milestone retained as TaskIAP zero-duration milestone; start/finish milestone distinction not represented.');
  if(!trim(t.task_name)){errors.push(label+': activity name missing.');continue}
  let a=localCodes.get(code)||targetBy.get(code);if(a&&a['p6-task-code']&&(a['p6-task-code']!==code||a['p6-project-code']!==source.code)){errors.push(label+': target activity ID is already linked to another source project/code.');continue}
  if(a&&milestone(a)!==(kind==='Milestone')){errors.push(label+': existing activity type differs; no automatic conversion.');continue}
  const id=a?.id||'activity-xer-'+hash(targetProject+'\0'+source.code+'\0'+code);if((!a&&allIds.has(id))||useIds.has(id)){errors.push(label+': conflicting target activity ID.');continue}useIds.add(id);allIds.add(id);
  try{
   let start=date(t.target_start_date||t.early_start_date),finish=date(t.target_end_date||t.early_end_date);if(!t.target_start_date||!t.target_end_date)warnings.push(label+': missing planned date(s); early date used where available.');if(!start||!finish||finish<start)throw Error('Missing or reversed planned dates.');if(!working(start)||!working(finish))throw Error('Planned date falls on weekend; adjust source or use compatible calendar.');
   const n=trim(t.target_drtn_hr_cnt)===''?(kind==='Milestone'?0:workdays(start,finish)):wholeDays(t.target_drtn_hr_cnt,hours,label+' planned duration');if(kind==='Milestone'&&n!==0||kind==='Task'&&n<=0)throw Error('Activity type and planned duration disagree.');
   const derived=advance(start,Math.max(0,n-1));if(derived!==finish){warnings.push(label+': planned finish '+finish+' converted to '+derived+' to preserve '+n+' whole working days.');finish=derived}
   const actualStart=date(t.act_start_date),actualFinish=date(t.act_end_date),status=trim(t.status_code),legacy=a&&statusOf(a)==='complete'&&(!actualStart&&!actualFinish);
   if(!['TK_NotStart','TK_Active','TK_Complete'].includes(status))throw Error('Unsupported or missing status '+status);if(status==='TK_NotStart'&&(actualStart||actualFinish))throw Error('Not-started activity has actual dates.');if(status==='TK_Active'&&!actualStart)throw Error('In-progress activity lacks actual start.');if(status==='TK_Active'&&actualFinish)throw Error('In-progress activity has actual finish.');if(status==='TK_Complete'&&!legacy&&(!actualStart||!actualFinish))throw Error('Complete activity lacks actual dates.');
   const p=Number(t.phys_complete_pct||0);if(!Number.isFinite(p)||p<0||p>100)throw Error('Physical progress outside 0–100.');let pct=status==='TK_Complete'?100:status==='TK_NotStart'?0:p;if(status==='TK_Active'&&pct>=100)throw Error('In-progress activity has 100% physical completion.');
   if(status==='TK_Active'&&kind==='Milestone')throw Error('Milestone cannot be partially in progress.');
   let remaining='';if(status==='TK_Active'){remaining=wholeDays(t.remain_drtn_hr_cnt,hours,label+' remaining duration');if(remaining<1)throw Error('In-progress remaining duration must be positive.')}else if(status==='TK_Complete')remaining=a&&statusOf(a)==='complete'&&(a['remaining-days']==null||a['remaining-days']==='')?'':0;
   if(!a){a={id,project:targetProject,name:trim(t.task_name),start,finish,pct:0,'activity-type':kind,crew:'',wbs:'',links:'',after:'',with:''};created.add(id);nextRecords.push(a)}
   const d=editable(a);Object.assign(d,{name:trim(t.task_name),start,finish,pct,actualStart,actualFinish,remainingDays:remaining,p6TaskCode:code,p6ProjectCode:source.code});
   // Source duration type and percent method are intentionally not imported.
   if(status==='TK_Active'&&trim(t.complete_pct_type)&&trim(t.complete_pct_type)!=='CP_Phys')warnings.push(label+': uses '+t.complete_pct_type+'; only separately reported physical percent is read.');
   if(t.wbs_id){const node=sourceNodes.get(t.wbs_id),target=wbsMap.has(t.wbs_id)?wbsMap.get(t.wbs_id):node?.defaultTarget;if(target){if(!wbsTargets.has(target))throw Error('WBS map references an unavailable local node.');d.wbs=target}else if(created.has(id)){d.wbs='';warnings.push(label+': source WBS '+(node?.path||t.wbs_id)+' not mapped; left unassigned.')}else warnings.push(label+': source WBS '+(node?.path||t.wbs_id)+' not mapped; existing assignment kept.');}
   constraints(t,d,label,errors);mapped.push({id,code,name:d.name,kind,new:created.has(id),sourceWbs:sourceNodes.get(t.wbs_id)?.path||'',localWbs:d.wbs,from:a,draft:d});bySource.set(t.task_id,mapped.at(-1));
  }catch(e){errors.push(label+': '+e.message)}
 }
 let external=0,relationships=0;const relationshipRows=parsed.tables.get('TASKPRED');if(!relationshipRows)warnings.push('No TASKPRED table; existing incoming relationships are kept, new activities have no links.');
 else{
  const importedIds=new Set(mapped.map(m=>m.id));for(const m of mapped){const d=m.draft,keep=edges(d).filter(e=>!importedIds.has(e.id));for(const k of Object.values(relationFields))d[k]=[];d.lag={};for(const e of keep){d[relationFields[e.type]].push(e.id);if(e.lag)d.lag[e.id]=e.lag}}
  const used=new Set();for(const r of relationshipRows.rows){const succ=allBy.get(r.task_id),pred=allBy.get(r.pred_task_id),sp=trim(r.proj_id)||succ?.proj_id,pp=trim(r.pred_proj_id)||pred?.proj_id,selected=sp===source.id||pp===source.id||succ?.proj_id===source.id||pred?.proj_id===source.id;if(!selected)continue;if(succ&&sp!==succ.proj_id||pred&&pp!==pred.proj_id){errors.push('Relationship project ID conflicts with TASK ownership for '+r.pred_task_id+' → '+r.task_id);continue}if(sp!==source.id||pp!==source.id){external++;continue}const a=bySource.get(r.task_id),b=bySource.get(r.pred_task_id);if(!a||!b){errors.push('Unresolved source relationship '+r.pred_task_id+' → '+r.task_id+'.');continue}const k=relType(trim(r.pred_type));if(!k){errors.push('Unsupported relationship '+r.pred_type+' for '+b.code+' → '+a.code);continue}const key=b.id+'\0'+a.id;if(used.has(key)){errors.push('Duplicate/multiple relationship '+b.code+' → '+a.code+'; one relationship per ordered pair is supported.');continue}used.add(key);try{const lag=wholeDays(trim(r.lag_hr_cnt)||'0',hours,'Relationship '+b.code+' → '+a.code,{signed:true,max:3650});a.draft[relationFields[k]].push(b.id);if(lag)a.draft.lag[b.id]=lag;relationships++}catch(e){errors.push(e.message)}}
  if(external){if(!omitExternal)errors.push(external+' cross-project relationship(s) touch this project. Confirm omission explicitly, or import a self-contained project.');else warnings.push(external+' external relationship(s) explicitly omitted; TaskIAP does not yet link separate project networks.');}
 }
 for(const m of mapped)if(created.has(m.id)||changed(m.from,m.draft))drafts.set(m.id,m.draft);
 if(mapped.length){const check=validate(nextRecords,drafts,dataDate,created);errors.push(...check.errors)}else errors.push('No supported activities to stage.');
 return {source,records:nextRecords,created,drafts,mapped,errors:[...new Set(errors)],warnings:[...new Set(warnings)],relationships,external,untouched:records.length-mapped.filter(m=>!m.new).length};
}
// Export a narrow project-level XER file. Calendar metadata contains the chosen
// hours; the receiving scheduler must verify its own calendar. No fabricated
// resource, cost, external-link, baseline or proprietary calendar shift data.
function safe(v){return String(v??'').replace(/[\r\n\t\0]/g,' ')}
function table(name,fields,values){return ['%T\t'+name,'%F\t'+fields.join('\t'),...values.map(r=>'%R\t'+fields.map(k=>safe(r[k])).join('\t'))]}
const dateTime=(d,end=false)=>d?d+(end?' 17:00':' 08:00'):'';
export function exportXer({project,dataDate,records,wbs=[],plan=null,hours=8}={}){
 const warnings=[];if(!project?.id||!records?.length||!Number.isFinite(day(dataDate)))throw Error('Project, valid data date and activities required.');hours=Number(hours);if(!Number.isFinite(hours)||hours<1||hours>24)throw Error('Invalid source hours/day.');
 const codes=new Set(records.map(a=>a['p6-project-code']).filter(Boolean)),projectCode=codes.size===1?[...codes][0]:project.id,projectId='1',calendarId='1',wbsBy=new Map(wbs.map(r=>[r.id,r])),nodeIds=new Map(),nodeOrder=[];
 function addNode(id,seen=new Set()){if(!id||!wbsBy.has(id)||nodeIds.has(id))return;if(seen.has(id))throw Error('WBS parent cycle at '+id);seen.add(id);const w=wbsBy.get(id);addNode(w.parent,seen);nodeIds.set(id,String(nodeIds.size+2));nodeOrder.push(w)}for(const a of records)addNode(a.wbs);
 const WBS=[{wbs_id:'1',proj_id:projectId,wbs_short_name:projectCode,wbs_name:project.title||project.name||project.id,parent_wbs_id:'',proj_node_flag:'Y',seq_num:0},...nodeOrder.map((w,i)=>({wbs_id:nodeIds.get(w.id),proj_id:projectId,wbs_short_name:w['p6-wbs-code']||w.code||w.id,wbs_name:w.name||w.id,parent_wbs_id:nodeIds.get(w.parent)||'1',proj_node_flag:'N',seq_num:i+1}))];
 const ids=new Map(records.map((a,i)=>[a.id,String(i+100)])),used=new Set(),forecast=new Map((plan?.rows||[]).map(r=>[r.id,r]));if(ids.size!==records.length)throw Error('Duplicate local activity IDs.');
 const TASK=records.map(a=>{let code=a['p6-task-code']||a.id;if(used.has(code)){warnings.push('Duplicate external code '+code+' exported with local ID '+a.id+'.');code=a.id}if(used.has(code))throw Error('Activity code collision on export: '+code);used.add(code);const ms=milestone(a),duration=ms?0:workdays(a.start,a.finish),st=statusOf(a),r=forecast.get(a.id);if(!duration&&!ms)throw Error('Invalid dated task '+a.id);if(st!=='not-started'&&!a['actual-start'])warnings.push(a.id+': actual start missing; exported blank, not invented.');if(st==='complete'&&!a['actual-finish'])warnings.push(a.id+': actual finish missing; exported blank, not invented.');
  let remaining=st==='complete'?0:st==='not-started'?duration:a['remaining-days']!==''&&a['remaining-days']!=null?Number(a['remaining-days']):r?.remaining??Math.max(1,Math.round(duration*(1-Number(a.pct||0)/100)));if(st==='underway'&&(a['remaining-days']===''||a['remaining-days']==null))warnings.push(a.id+': remaining duration was estimated, not explicitly entered.');
  const c=a['not-before']?'CS_MSOA':a['finish-by']?'CS_MEOB':'',c2=a['not-before']&&a['finish-by']?'CS_MEOB':'';return {task_id:ids.get(a.id),proj_id:projectId,wbs_id:nodeIds.get(a.wbs)||'1',clndr_id:calendarId,task_code:code,task_name:a.name||a.id,task_type:ms?'TT_Mile':'TT_Task',status_code:st==='complete'?'TK_Complete':st==='underway'?'TK_Active':'TK_NotStart',complete_pct_type:'CP_Phys',phys_complete_pct:Number(a.pct||0),target_drtn_hr_cnt:duration*hours,remain_drtn_hr_cnt:remaining*hours,target_start_date:dateTime(a.start),target_end_date:dateTime(a.finish,true),act_start_date:dateTime(a['actual-start']),act_end_date:dateTime(a['actual-finish'],true),early_start_date:dateTime(r?.start),early_end_date:dateTime(r?.finish,true),cstr_type:c,cstr_date:dateTime(a['not-before']||a['finish-by'],!a['not-before']),cstr_type2:c2,cstr_date2:c2?dateTime(a['finish-by'],true):''}});
 const PRED=[];for(const a of records)for(const e of edges(a)){if(!ids.has(e.id)){warnings.push('Unresolved local relationship '+e.id+' → '+a.id+' excluded.');continue}PRED.push({task_pred_id:String(PRED.length+1),task_id:ids.get(a.id),pred_task_id:ids.get(e.id),proj_id:projectId,pred_proj_id:projectId,pred_type:'PR_'+e.type,lag_hr_cnt:(e.lag||0)*hours})}
 const PROJECT=[{proj_id:projectId,proj_short_name:projectCode,clndr_id:calendarId,plan_start_date:dateTime(project.start||records.reduce((min,a)=>a.start<min?a.start:min,records[0].start)),last_recalc_date:dateTime(dataDate),sum_data_date:dateTime(dataDate),scd_end_date:dateTime(plan?.finish,true)}];
 const CALENDAR=[{clndr_id:calendarId,clndr_name:'TaskIAP weekday exchange ('+hours+' h/day; verify in P6)',proj_id:projectId,clndr_type:'CA_Project',default_flag:'Y',day_hr_cnt:hours,week_hr_cnt:hours*5,month_hr_cnt:hours*5*52/12,year_hr_cnt:hours*5*52,clndr_data:''}];
 const header='ERMHDR\t23.12\t'+dataDate+'\tProject\tTaskIAP\t\t\tSchedule exchange';
 const result=[header,...table('PROJECT',Object.keys(PROJECT[0]),PROJECT),...table('CALENDAR',Object.keys(CALENDAR[0]),CALENDAR),...table('PROJWBS',Object.keys(WBS[0]),WBS),...table('TASK',Object.keys(TASK[0]),TASK),...table('TASKPRED',['task_pred_id','task_id','pred_task_id','proj_id','pred_proj_id','pred_type','lag_hr_cnt'],PRED),'%E'].join('\r\n')+'\r\n';
 warnings.unshift('Receiving P6 installation/version is not verified. Calendar metadata only: assign/verify the correct working calendar, then reschedule. No resource assignments, cost, baseline snapshots, full shifts or holidays are exported.');
 return {text:result,warnings,tasks:TASK.length,relationships:PRED.length,projectCode};
}
