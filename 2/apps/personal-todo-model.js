// Personal tasks are deliberately not TaskIAP project records. All functions
// operate on private task values; no project IDs, owners, links, queries or effects.
export const LANES=Object.freeze([{id:'todo',label:'To do'},{id:'doing',label:'Doing'},{id:'done',label:'Done'}]);
const statuses=new Set(LANES.map(x=>x.id)), pad=n=>String(n).padStart(2,'0');
export function dayISO(d=new Date()){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
export function validDay(s){if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s))return false;const [y,m,d]=s.split('-').map(Number);return y>=1900&&y<=2200&&m>=1&&m<=12&&d>=1&&dayISO(new Date(y,m-1,d,12))===s}
export function shiftMonth(day,n){const [y,m]=day.split('-').map(Number);return dayISO(new Date(y,m-1+n,1,12))}
export function daysOfMonth(day){const [y,m]=day.split('-').map(Number),first=new Date(y,m-1,1,12),start=(first.getDay()+6)%7;return Array.from({length:42},(_,i)=>{const d=new Date(y,m-1,i-start+1,12);return {date:dayISO(d),number:d.getDate(),inMonth:d.getMonth()===m-1}})}
export function ordered(tasks,status){return tasks.filter(t=>t.status===status).sort((a,b)=>a.rank-b.rank||a.created-b.created||a.id.localeCompare(b.id))}
function rank(tasks,status,before,id){const peers=ordered(tasks,status).filter(t=>t.id!==id),i=before?peers.findIndex(t=>t.id===before):-1;if(i<0)return (peers.at(-1)?.rank??0)+1024;const right=peers[i].rank,left=peers[i-1]?.rank??right-2048;const m=(left+right)/2;return Number.isFinite(m)?m:right-1}
function title(s){const t=String(s??'').trim();if(!t||t.length>160)throw Error('Enter a title of 1–160 characters.');return t}
function notes(s){const t=String(s??'');if(t.length>1500)throw Error('Notes are limited to 1,500 characters.');return t}
function due(s){const v=String(s??'');if(v&&!validDay(v))throw Error('Choose a valid due date.');return v}
function lane(s){if(!statuses.has(s))throw Error('Choose a valid status.');return s}
export function createTask(input,tasks=[],now=Date.now(),id=crypto.randomUUID()){const status=lane(input.status||'todo');return {id,title:title(input.title),notes:notes(input.notes),due:due(input.due),status,rank:rank(tasks,status),created:now,updated:now,version:1,completed:status==='done'?now:0}}
// A mutation changes one task exactly once; no event if all fields are unchanged.
// DnD rank changes affect just the moved task, not every card in a lane.
export function changeTask(t,patch,tasks,now=Date.now()){if(!t||typeof t.id!=='string')throw Error('Task no longer exists.');const n={...t},keys=['title','notes','due','status'];for(const k of Object.keys(patch))if(!keys.includes(k)&&k!=='before')throw Error('Invalid task change.');if('title'in patch)n.title=title(patch.title);if('notes'in patch)n.notes=notes(patch.notes);if('due'in patch)n.due=due(patch.due);if('status'in patch)n.status=lane(patch.status);
 if(n.status!==t.status||'before'in patch){const list=ordered(tasks,n.status),at=list.findIndex(x=>x.id===t.id),next=at>=0?list[at+1]?.id??null:null,desired=patch.before??null;if(n.status!==t.status||next!==desired)n.rank=rank(tasks,n.status,desired,t.id)}
 if(keys.every(k=>n[k]===t[k])&&n.rank===t.rank)return null;
 n.completed=n.status==='done'?(t.status==='done'?t.completed:now):0;n.updated=now;n.version=t.version+1;return n}
export function deadline(t,today){return !t.due?'none':t.status==='done'?'done':t.due<today?'late':t.due===today?'today':'future'}
export function matching(tasks,{text='',filter='all',today=dayISO()}={}){const q=text.trim().toLowerCase();return tasks.filter(t=>(!q||(t.title+' '+t.notes).toLowerCase().includes(q))&&(filter==='all'||filter==='open'&&t.status!=='done'||filter==='due'&&t.status!=='done'&&t.due&&t.due<=today||filter==='undated'&&t.status!=='done'&&!t.due||filter==='done'&&t.status==='done'))}
export function dayTasks(tasks,day){return tasks.filter(t=>t.due===day).sort((a,b)=>(a.status==='done')-(b.status==='done')||a.rank-b.rank||a.id.localeCompare(b.id))}
