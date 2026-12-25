// Private board records, intentionally separate from TaskIAP project data.
export const LANES=Object.freeze([{id:'todo',label:'To do',limit:0},{id:'doing',label:'Doing',limit:0},{id:'done',label:'Done',limit:0,done:true}]);
export const DEFAULT_BOARD='personal',DEFAULT_SWIM='general',SETTINGS_ID='@settings';
const pad=n=>String(n).padStart(2,'0'),uid=()=>crypto.randomUUID(),copy=x=>structuredClone(x);
export function dayISO(d=new Date()){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
export function validDay(s){if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s))return false;const [y,m,d]=s.split('-').map(Number);return y>=1900&&y<=2200&&m>=1&&m<=12&&d>=1&&dayISO(new Date(y,m-1,d,12))===s}
export function shiftMonth(day,n){const [y,m]=day.split('-').map(Number);return dayISO(new Date(y,m-1+n,1,12))}
export function daysOfMonth(day){const [y,m]=day.split('-').map(Number),first=new Date(y,m-1,1,12),start=(first.getDay()+6)%7;return Array.from({length:42},(_,i)=>{const d=new Date(y,m-1,i-start+1,12);return {date:dayISO(d),number:d.getDate(),inMonth:d.getMonth()===m-1}})}
const str=(s,max=160,required=false)=>{const t=String(s??'').trim();if(required&&!t||t.length>max)throw Error('Enter '+(required?'1–':'up to ')+max+' characters.');return t};
function title(s){const t=String(s??'').trim();if(!t||t.length>160)throw Error('Enter a title of 1–160 characters.');return t}
function date(s){const v=String(s??'');if(v&&!validDay(v))throw Error('Choose a valid date.');return v}
function nat(n,max=1e9){n=Number(n??0);if(!Number.isFinite(n)||n<0||n>max)throw Error('Invalid nonnegative number.');return n}
const unique=arr=>[...new Set(arr)];
const strings=(arr,max=120)=>unique((Array.isArray(arr)?arr:[]).map(x=>str(x,max,true))).slice(0,100);
const list=(arr,fn,max=1000)=>{if(!Array.isArray(arr)||arr.length>max)throw Error('Invalid list.');return arr.map(fn)};
function color(s){return /^#[0-9a-f]{6}$/i.test(s)?s:'#64748b'}
export function newBoard(name='My tasks',id=uid()){return {id,name:title(name),description:'',lists:copy(LANES),swimlanes:[{id:DEFAULT_SWIM,label:'General'}],labels:[],fields:[],rules:[],templates:[],members:[],archived:false,wipGroups:[],settings:{aging:false}}}
export function defaultSettings(){return {id:SETTINGS_ID,version:1,boards:[newBoard('My tasks',DEFAULT_BOARD)]}}
export const boardOf=t=>t.board||DEFAULT_BOARD,swimOf=t=>t.swimlane||DEFAULT_SWIM;
export const isComplete=t=>typeof t.done==='boolean'?t.done:t.status==='done';
export const active=t=>!t.archived;
export function validateBoard(b){
 const ids=new Set();function id(s){s=str(s,120,true);if(ids.has(s))throw Error('Duplicate identifier.');ids.add(s);return s}
 const out={id:str(b.id,120,true),name:title(b.name),description:str(b.description,1000),archived:!!b.archived,lists:list(b.lists,x=>({id:id(x.id),label:title(x.label),limit:nat(x.limit,100000),done:!!x.done,policy:str(x.policy,1000),color:color(x.color)}),100),swimlanes:list(b.swimlanes,x=>({id:id(x.id),label:title(x.label)}),100),labels:list(b.labels||[],x=>({id:id(x.id),name:title(x.name),color:color(x.color)}),100),members:strings(b.members),fields:list(b.fields||[],x=>({id:id(x.id),name:title(x.name),type:['text','number','date','checkbox','select'].includes(x.type)?x.type:'text',options:strings(x.options)}),100),rules:list(b.rules||[],x=>({id:id(x.id),trigger:x.trigger,source:str(x.source),action:x.action,value:str(x.value),enabled:x.enabled!==false}),100),templates:list(b.templates||[],x=>({id:id(x.id),name:title(x.name),card:{...extras(x.card||{}),notes:str(x.card?.notes,1500),due:date(x.card?.due)}}),100),wipGroups:list(b.wipGroups||[],x=>({id:id(x.id),name:title(x.name),limit:nat(x.limit,100000),lists:strings(x.lists)}),100),settings:{aging:!!b.settings?.aging}};
 if(!out.lists.length||!out.swimlanes.length)throw Error('A board needs a list and a swimlane.');
 for(const g of out.wipGroups)if(g.lists.some(id=>!out.lists.some(l=>l.id===id)))throw Error('WIP group refers to removed list.');
 for(const r of out.rules){if(!['create','move','complete'].includes(r.trigger)||!['label','complete','due','move'].includes(r.action))throw Error('Invalid rule.');if(r.source&&!out.lists.some(x=>x.id===r.source)||r.action==='move'&&!out.lists.some(x=>x.id===r.value)||r.action==='label'&&!out.labels.some(x=>x.id===r.value)||r.action==='due'&&(!/^\d+$/.test(r.value)||Number(r.value)>3650))throw Error('Invalid rule target.')}
 return out;
}
export function normalizeSettings(s){if(!s)return defaultSettings();const boards=list(s.boards,validateBoard,100);if(!boards.length||new Set(boards.map(b=>b.id)).size!==boards.length)throw Error('Invalid boards.');return {id:SETTINGS_ID,version:nat(s.version)||1,boards}}
export function ordered(tasks,status,swim,board){return tasks.filter(t=>t.status===status&&active(t)&&(!swim||swimOf(t)===swim)&&(!board||boardOf(t)===board)).sort((a,b)=>a.rank-b.rank||a.created-b.created||a.id.localeCompare(b.id))}
function rank(tasks,status,before,id,swim,board){const peers=ordered(tasks,status,swim,board).filter(t=>t.id!==id),i=before?peers.findIndex(t=>t.id===before):-1;if(i<0)return (peers.at(-1)?.rank??0)+1024;const right=peers[i].rank,left=peers[i-1]?.rank??right-2048;return (left+right)/2}
function checklists(xs){return list(xs||[],c=>({id:str(c.id,120,true),name:title(c.name),items:list(c.items||[],x=>({id:str(x.id,120,true),text:title(x.text),done:!!x.done,assignees:strings(x.assignees)}),500)}),100)}
function attachments(xs){let bytes=0;return list(xs||[],x=>{let data=String(x.data??'');bytes+=data.length;if(bytes>11_300_000||!/^data:[^,]*;base64,[A-Za-z0-9+/=]*$/.test(data))throw Error('Invalid attachment or total over 8 MB.');return {id:str(x.id,120,true),name:str(x.name,240,true),data,type:str(x.type,160),size:nat(x.size,2_100_000)}},20)}
function extras(input){const fields=input.values&&typeof input.values==='object'?Object.fromEntries(Object.entries(input.values).slice(0,100).map(([k,v])=>[str(k,120,true),typeof v==='boolean'?v:str(v,500)])):{};return {
 start:date(input.start),end:date(input.end),received:date(input.received),labels:strings(input.labels),assignees:strings(input.assignees),members:strings(input.members),priority:['low','normal','high','urgent'].includes(input.priority)?input.priority:'normal',blocked:!!input.blocked,blockedReason:str(input.blockedReason,500),checklists:checklists(input.checklists),attachments:attachments(input.attachments),cover:str(input.cover,120),comments:list(input.comments||[],x=>({id:str(x.id,120,true),text:str(x.text,2000,true),author:str(x.author,120)||'Me',at:nat(x.at,9e15),reactions:strings(x.reactions,16)}),500),dependencies:strings(input.dependencies),parent:str(input.parent,120),values:fields,estimate:nat(input.estimate,1e6),minutes:nat(input.minutes,1e7),timerStart:nat(input.timerStart,9e15),timeEntries:list(input.timeEntries||[],x=>({start:nat(x.start,9e15),end:nat(x.end,9e15),minutes:nat(x.minutes,1e7)}),1000),votes:strings(input.votes),watch:!!input.watch,location:str(input.location,500),sticker:str(input.sticker,16),classOfService:str(input.classOfService,60),moscow:str(input.moscow,60),value:nat(input.value,100000),urgency:nat(input.urgency,100000),risk:nat(input.risk,100000),effort:nat(input.effort,100000)}}
const boardMeta=(settings,board)=>settings?.boards?.find(b=>b.id===board)||(!settings&&board===DEFAULT_BOARD?newBoard('My tasks',DEFAULT_BOARD):null);
function validateLocation(n,settings){const b=boardMeta(settings,boardOf(n));if(!b||b.archived||!b.lists.some(x=>x.id===n.status)||!b.swimlanes.some(x=>x.id===swimOf(n)))throw Error('Choose a valid board, list and swimlane.');return b}
export function validateParent(t,tasks){const known=new Map(tasks.map(x=>[x.id,x])),visited=new Set([t.id]);let id=t.parent;while(id){if(visited.has(id))throw Error('Subtask parent cycle.');visited.add(id);if(visited.size>256)throw Error('Subtask nesting exceeds 255 levels.');const x=known.get(id);if(!x)throw Error('Parent card no longer exists.');id=x.parent}}
export function descendants(root,tasks){const children=new Map();for(const t of tasks)if(t.parent){let rows=children.get(t.parent);if(!rows)children.set(t.parent,rows=[]);rows.push(t)}const visited=new Set([root]),out=[],stack=[...(children.get(root)||[])].reverse();while(stack.length){const t=stack.pop();if(visited.has(t.id))throw Error('Subtask parent cycle.');visited.add(t.id);out.push(t);stack.push(...(children.get(t.id)||[]).slice().reverse())}return out}
export function checkDependencies(t,tasks){const seen=new Set();function visit(id){if(id===t.id)throw Error('Card dependency cycle.');if(seen.has(id))return;seen.add(id);const d=tasks.find(x=>x.id===id);if(!d)throw Error('Dependency no longer exists.');for(const next of d.dependencies||[])visit(next)}for(const d of t.dependencies||[])visit(d)}
function applyRules(n,trigger,b,tasks,now){for(const r of b.rules||[]){if(!r.enabled||r.trigger!==trigger||r.source&&r.source!==n.status)continue;
 if(r.action==='label')n.labels=unique([...(n.labels||[]),r.value]);if(r.action==='complete')n.done=true;if(r.action==='due'){const d=new Date(now);d.setDate(d.getDate()+Number(r.value));n.due=dayISO(d)}if(r.action==='move'){n.status=r.value;n.rank=rank(tasks,n.status,null,n.id,swimOf(n),boardOf(n));if(b.lists.find(l=>l.id===n.status)?.done)n.done=true}
}return n}
export function createTask(input,tasks=[],now=Date.now(),id=uid(),settings){
 const n={id,title:title(input.title),notes:String(input.notes??'').length>1500?(()=>{throw Error('Notes are limited to 1,500 characters.')})():String(input.notes??''),due:date(input.due),status:input.status||'todo',board:input.board||DEFAULT_BOARD,swimlane:input.swimlane||DEFAULT_SWIM,...extras(input),created:now,updated:now,version:1,archived:false};
 if(n.cover&&!n.attachments.some(a=>a.id===n.cover&&/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(a.data)))throw Error('Choose a supported image attachment for the cover.');const b=validateLocation(n,settings);n.rank=rank(tasks,n.status,null,id,n.swimlane,n.board);n.done=typeof input.done==='boolean'?input.done:!!b.lists.find(x=>x.id===n.status)?.done;checkDependencies(n,tasks);validateParent(n,tasks);applyRules(n,'create',b,tasks,now);n.completed=n.done?now:0;n.activity=[{at:now,text:'Created'}];return n
}
const detailKeys=Object.keys(extras({}));
export function changeTask(t,patch,tasks,now=Date.now(),settings){
 if(!t||typeof t.id!=='string')throw Error('Task no longer exists.');const keys=['title','notes','due','status','board','swimlane','archived','done',...detailKeys];for(const k of Object.keys(patch))if(!keys.includes(k)&&k!=='before')throw Error('Invalid task change.');
 const n={...t,...patch};delete n.before;n.title=title(n.title);if(String(n.notes??'').length>1500)throw Error('Notes are limited to 1,500 characters.');n.notes=String(n.notes??'');n.due=date(n.due);Object.assign(n,extras(n));n.board=boardOf(n);n.swimlane=swimOf(n);n.archived=!!n.archived;n.done='done'in patch?!!patch.done:isComplete(t);
 if(n.cover&&!n.attachments.some(a=>a.id===n.cover&&/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(a.data)))throw Error('Choose a supported image attachment for the cover.');const b=validateLocation(n,settings);const moved=n.status!==t.status||n.board!==boardOf(t)||n.swimlane!==swimOf(t);
 if(moved&&!('done'in patch))n.done=!!b.lists.find(x=>x.id===n.status)?.done;
 if(moved||'before'in patch){const items=ordered(tasks,n.status,n.swimlane,n.board),at=items.findIndex(x=>x.id===t.id),next=at>=0?items[at+1]?.id??null:null,desired=patch.before??null;if(moved||next!==desired)n.rank=rank(tasks,n.status,desired,t.id,n.swimlane,n.board)}
 checkDependencies(n,tasks);validateParent(n,tasks);
 const previous={...t,...extras(t),board:boardOf(t),swimlane:swimOf(t),archived:!!t.archived,done:isComplete(t)};
 if(keys.every(k=>JSON.stringify(n[k])===JSON.stringify(previous[k]))&&n.rank===t.rank)return null;
 if(moved)applyRules(n,'move',b,tasks,now);if(n.done&&!isComplete(t))applyRules(n,'complete',b,tasks,now);
 n.completed=n.done?(isComplete(t)?t.completed||now:now):0;n.updated=now;n.version=t.version+1;
 n.activity=[...(t.activity||[]),{at:now,text:[moved?'Moved':'',n.archived!==!!t.archived?(n.archived?'Archived':'Restored'):'',n.done!==isComplete(t)?(n.done?'Completed':'Reopened'):''].filter(Boolean).join(' · ')||'Edited'}].slice(-100);return n
}
export function deadline(t,today){return !t.due?'none':isComplete(t)?'done':t.due<today?'late':t.due===today?'today':'future'}
export function matching(tasks,{text='',filter='all',today=dayISO(),board,swimlane,label,assignee}={}){const q=text.trim().toLowerCase();return tasks.filter(t=>(!board||boardOf(t)===board)&&(!swimlane||swimOf(t)===swimlane)&&(!label||t.labels?.includes(label))&&(!assignee||t.assignees?.includes(assignee))&&(filter==='archived'?!!t.archived:active(t))&&(!q||[t.title,t.notes,t.location,...(t.assignees||[]),...(t.comments||[]).map(c=>c.text),...(t.checklists||[]).flatMap(c=>c.items.map(i=>i.text))].join(' ').toLowerCase().includes(q))&&(filter==='all'||filter==='archived'||filter==='open'&&!isComplete(t)||filter==='due'&&!isComplete(t)&&t.due&&t.due<=today||filter==='undated'&&!isComplete(t)&&!t.due||filter==='done'&&isComplete(t)||filter==='watch'&&t.watch||filter==='blocked'&&(t.blocked||(t.dependencies||[]).some(id=>!tasks.find(x=>x.id===id&&isComplete(x))))))}
export function dayTasks(tasks,day){return tasks.filter(t=>t.due===day).sort((a,b)=>isComplete(a)-isComplete(b)||a.rank-b.rank||a.id.localeCompare(b.id))}
export function checklistProgress(t){const items=(t.checklists||[]).flatMap(c=>c.items);return {done:items.filter(i=>i.done).length,total:items.length}}
export function score(t){return t.effort?((t.value||0)+(t.urgency||0)+(t.risk||0))/t.effort:0}
export function summary(tasks){const rows=tasks.filter(active);return {total:rows.length,done:rows.filter(isComplete).length,blocked:rows.filter(t=>t.blocked).length,minutes:rows.reduce((n,t)=>n+(t.minutes||0),0),estimate:rows.reduce((n,t)=>n+(t.estimate||0),0)}}
export function makeExport(settings,tasks){return {format:'taskiap-private-board',version:1,settings,tasks}}
export function importCopy(payload,currentSettings,currentTasks,now=Date.now(),id=uid){
 if(payload?.format!=='taskiap-private-board'||payload.version!==1||!Array.isArray(payload.tasks)||payload.tasks.length>20000)throw Error('Choose a valid private-board backup.');
 const src=normalizeSettings(payload.settings),next=copy(currentSettings),maps=new Map(),cards=new Map(payload.tasks.map(t=>[t.id,id()]));
 if(cards.size!==payload.tasks.length)throw Error('Duplicate imported card IDs.');
 for(const b of src.boards){const bid=id();maps.set(b.id,bid);const nb=copy(b);nb.id=bid;nb.name=str(b.name.slice(0,146)+' (imported)',160,true);nb.archived=false;next.boards.push(nb)}
 const rows=payload.tasks.map((t,i)=>{if(!maps.has(boardOf(t)))throw Error('Unknown board in import.');const input={...t,board:maps.get(boardOf(t)),dependencies:[],parent:''};const n=createTask(input,[],now,cards.get(t.id),{boards:next.boards.map(b=>({...b,rules:[]}))});n.rank=Number.isFinite(t.rank)?t.rank:(i+1)*1024;n.archived=!!t.archived;n.created=nat(t.created,9e15)||now;n.updated=nat(t.updated,9e15)||n.created;n.completed=isComplete(n)?nat(t.completed,9e15)||n.updated:0;n.activity=list(t.activity||[],x=>({at:nat(x.at,9e15),text:str(x.text,500,true)}),100);n.dependencies=(t.dependencies||[]).map(x=>{if(!cards.has(x))throw Error('Missing imported dependency.');return cards.get(x)});if(t.parent&&!cards.has(t.parent))throw Error('Missing imported parent.');n.parent=t.parent?cards.get(t.parent):'';return n});
 for(const t of rows){checkDependencies(t,rows);validateParent(t,rows);}next.version++;return {settings:normalizeSettings(next),tasks:[...currentTasks,...rows]};
}

// Portable import of common single-board Trello/WeKan exports. No downloads,
// credentials, remote attachments or server-side membership changes are performed.
export function foreignBackup(payload,id=uid){
 if(!payload||!Array.isArray(payload.lists)||!Array.isArray(payload.cards)||!payload.lists.length)throw Error('Not a supported board JSON export.');
 if(payload.cards.length>20000)throw Error('Too many cards in export.');
 const pick=(x)=>String(x?._id??x?.id??''), b=newBoard(str(payload.title??payload.name??'Imported board',160,true),id());
 const lm=new Map(),sm=new Map(),lab=new Map(),cm=new Map(),people=new Map(),personName=x=>people.get(String(x))||str(x,120,true);
 b.lists=payload.lists.map(x=>{const k=pick(x),v=id();if(!k||lm.has(k))throw Error('Invalid imported list.');lm.set(k,v);return {id:v,label:title(x.title??x.name),limit:0,done:false}});
 b.swimlanes=(payload.swimlanes||[]).map(x=>{const k=pick(x),v=id();sm.set(k,v);return {id:v,label:title(x.title??x.name)}});
 if(!b.swimlanes.length)b.swimlanes=[{id:DEFAULT_SWIM,label:'General'}];
 for(const m of [...(payload.members||[]),...(payload.users||[])])if(m&&typeof m==='object'){const k=pick(m)||String(m.userId||'');const n=str(m.fullName??m.username??m.name??k,120);if(k&&n)people.set(k,n)}
 b.members=unique([...people.values()]);const mappedColors={green:'#16a34a',yellow:'#ca8a04',orange:'#ea580c',red:'#dc2626',purple:'#9333ea',blue:'#2563eb',sky:'#0284c7',lime:'#65a30d',pink:'#db2777',black:'#374151'};
 b.labels=(payload.labels||[]).map(x=>{const k=pick(x),v=id();lab.set(k,v);return {id:v,name:title(x.name||x.color||'Label'),color:mappedColors[x.color]||color(x.color)}});
 for(const c of payload.cards){const k=pick(c);if(!k||cm.has(k))throw Error('Invalid imported card identifier.');cm.set(k,id())}
 const d=s=>validDay(String(s??'').slice(0,10))?String(s).slice(0,10):'';
 const tasks=payload.cards.map((c,i)=>{const status=lm.get(String(c.listId??c.idList));if(!status)throw Error('Card refers to an unknown list.');const checkRows=[...(payload.checklists||[]).filter(x=>String(x.cardId??x.idCard)===pick(c)),...(c.checklists||[]).filter(x=>x&&typeof x==='object')];const checks=checkRows.map(x=>({id:id(),name:title(x.title??x.name??'Checklist'),items:(x.items??x.checkItems??[]).map(y=>({id:id(),text:title(y.title??y.name),done:y.isFinished===true||y.state==='complete'||y.done===true}))}));const n=createTask({title:c.title??c.name,notes:str(c.description??c.desc,1500),due:d(c.dueAt??c.due),start:d(c.startAt??c.start),end:d(c.endAt),received:d(c.receivedAt),board:b.id,swimlane:sm.get(String(c.swimlaneId))||b.swimlanes[0].id,status,done:!!(c.dueComplete??c.isFinished),labels:(c.labelIds??c.idLabels??[]).map(x=>lab.get(String(x))).filter(Boolean),assignees:(c.assignees??[]).map(personName),members:(c.members??c.idMembers??[]).map(personName),checklists:checks},[],Date.now(),cm.get(pick(c)),{boards:[b]});n.rank=(i+1)*1024;n.archived=!!(c.archived??c.closed);return n});
 b.members=unique([...b.members,...tasks.flatMap(t=>[...t.members,...t.assignees])]);return makeExport(normalizeSettings({boards:[b]}),tasks)
}
