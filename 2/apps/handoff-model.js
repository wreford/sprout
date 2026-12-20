// Shift handoff: pure projection of current CORE records, never a second database or historical snapshot.
// An action remains Open or Done, matching the real register and TODAY. Date filters observations, meetings
// and daily reports, and determines due/overdue; it does not imply an action was completed on that date.
export function validDay(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d=new Date(v+"T00:00:00Z"); return !isNaN(d) && d.toISOString().slice(0,10)===v;
}
const title=r=>r.title||r.name||r.id;
const safeArray=x=>Array.isArray(x)?x:[];
const unique=xs=>[...new Set(xs)];
const text=v=>v==null?"":String(v);
const arr=(d,k)=>safeArray(d[k]).filter(r=>r&&r.id&&!r.removed);
const dayOf=v=>typeof v==="string"?v.slice(0,10):"";
const order=(a,b)=>text(a.due||"9999-99-99").localeCompare(text(b.due||"9999-99-99"))||title(a).localeCompare(title(b))||a.id.localeCompare(b.id);
export const sourceKinds={"meetings":"minutes","rfis":"rfi","requirements":"requirements","actions":"actions","field-reports":"pulse","daily":"daily"};
export function sourceHref(kind,id) {
  if(!kind||!id)return "";
  return Object.hasOwn(sourceKinds,kind)?sourceKinds[kind]+".html?show="+encodeURIComponent(id):"atlas.html#rec="+encodeURIComponent(kind)+"/"+encodeURIComponent(id);
}
export function handoff(data,{project,day,meeting="",query=""}={}) {
  if(!validDay(day))throw Error("Choose a valid report date.");
  const scoped=r=>project==="ALL"||r.project===project, meetings=arr(data,"meetings").filter(scoped).sort((a,b)=>text(b.on).localeCompare(text(a.on))||title(a).localeCompare(title(b)));
  const sources=new Map([...safeArray(data.sources),...meetings.map(r=>({kind:"meetings",id:r.id,title:title(r)}))].filter(r=>r&&r.id).map(r=>[r.id,r]));
  const actions=arr(data,"actions").filter(scoped).filter(r=>!meeting||r.from===meeting).sort(order).map(r=>{
    const s=sources.get(r.from); let due="undated";
    if(validDay(r.due)) due=r.due<day?"overdue":r.due===day?"today":"later";
    return {...r,dueClass:due,source:s||null};
  });
  const q=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible=actions.filter(r=>q.every(term=>[r.id,title(r),r.owner,r.status,r.from,r.source?.title].join(" ").toLowerCase().includes(term)));
  const open=visible.filter(r=>r.status==="Open"), done=visible.filter(r=>r.status==="Done"), other=visible.filter(r=>r.status!=="Open"&&r.status!=="Done");
  const observations=arr(data,"field-reports").filter(r=>scoped(r)&&dayOf(r.at||r.on||r.date)===day).sort((a,b)=>text(b.at).localeCompare(text(a.at))||a.id.localeCompare(b.id));
  const dayMeetings=meetings.filter(r=>dayOf(r.on)===day);
  const daily=arr(data,"daily").filter(r=>scoped(r)&&r.date===day);
  const newest=new Map(); for(const r of daily){const key=[r.project,r.number||r.date].join("\u0000"),old=newest.get(key);if(!old||Number(r.rev||0)>Number(old.rev||0))newest.set(key,r)}
  return {day,project,meeting,query,meetings,actions:visible,open,done,other,overdue:open.filter(r=>r.dueClass==="overdue"),dueToday:open.filter(r=>r.dueClass==="today"),later:open.filter(r=>r.dueClass==="later"),undated:open.filter(r=>r.dueClass==="undated"),observations,dayMeetings,daily:[...newest.values()],total:actions.length};
}
export function reportText(m,projectName,note="") {
  const lines=["SHIFT HANDOFF • DRAFT",projectName+" | "+m.day,"Current register state; date is a reporting/due-date lens, not a historical snapshot.","Not an issued daily report, approval, or work release."];
  if(m.meeting)lines.push("Actions limited to source "+m.meeting+". Field and daily records remain project-wide.");
  if(m.query)lines.push("Actions filtered by search: "+m.query+".");
  const format=r=>"- "+title(r)+" ["+r.id+"] | "+(r.owner||"No owner")+" | due "+(r.due||"not set")+" | "+(r.status||"No status")+(r.from?" | source "+r.from:"");
  const group=(name,rs)=>{lines.push("",name+" ("+rs.length+")",...rs.map(format));if(!rs.length)lines.push("None in view.")};
  group("OVERDUE",m.overdue);group("DUE ON REPORT DATE",m.dueToday);group("DUE AFTER REPORT DATE",m.later);group("MISSING DUE DATE",m.undated);group("DONE — CURRENT STATUS (completion date not established)",m.done);group("OTHER / MISSING STATUS",m.other);
  lines.push("","MEETINGS ON REPORT DATE ("+m.dayMeetings.length+")",...m.dayMeetings.map(r=>"- "+title(r)+" ["+r.id+"] | "+(r.status||"Status not set")));
  if(!m.dayMeetings.length)lines.push("None in view.");
  lines.push("","FIELD OBSERVATIONS ON REPORT DATE ("+m.observations.length+")",...m.observations.map(r=>"- "+title(r)+" ["+r.id+"] | "+(r.type||"Unclassified")+(r.location?" | "+r.location:"")));
  if(!m.observations.length)lines.push("None in view.");
  lines.push("","DAILY SITE REPORT — LATEST SAVED VERSION");
  if(!m.daily.length)lines.push("No saved daily report for this date.");
  for(const r of m.daily){lines.push("- "+r.id+" | revision "+(r.rev??0)+" | "+(r.status||"Status not set"),"  Work: "+(r.work||"Not entered"),...safeArray(r.delays).map(d=>"  Delay: "+text(d.what||d)+" | "+text(d.cause||"Cause not entered")))}
  if(note.trim())lines.push("","NEXT SHIFT NOTE — MANUAL",note.trim());
  return lines.join("\n");
}
