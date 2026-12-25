// Original, browser-only private board operations. Pure model helpers.
import {boardOf,swimOf,isComplete,descendants,checkDependencies,validateParent,changeTask,createTask,normalizeSettings,ordered,validDay,dayISO} from './personal-todo-model.js';
const copy=structuredClone, uid=()=>crypto.randomUUID(), same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase(), unique=a=>[...new Set(a)];
function findBoard(settings,id){return settings.boards.find(b=>b.id===id)}
function mapDefinition(source,dest,key,old,id){
 if(source.id===dest.id)return old;
 const from=source[key].find(x=>x.id===old);
 const def=from||{name:(key==='labels'?'Former label ':'Former field ')+old.slice(0,8),...(key==='labels'?{color:'#64748b'}:{type:'text',options:[]})};
 const existing=dest[key].find(x=>same(x.name,def.name)&&(key==='labels'?x.color===def.color:x.type===def.type));
 if(existing){if(key==='fields'&&existing.type==='select')existing.options=unique([...(existing.options||[]),...(def.options||[])]);return existing.id}
 const n={...copy(def),id:id()};dest[key].push(n);return n.id
}
function chooseLane(source,dest,t,root,choice){
 if(root&&choice?.list)return choice.list;
 const label=source.lists.find(l=>l.id===t.status)?.label||'';
 return dest.lists.find(l=>same(l.label,label))?.id||dest.lists[0].id;
}
function chooseSwim(source,dest,t,root,choice){
 if(root&&choice?.swimlane)return choice.swimlane;
 const label=source.swimlanes.find(l=>l.id===swimOf(t))?.label||'';
 return dest.swimlanes.find(l=>same(l.label,label))?.id||dest.swimlanes[0].id;
}
// Transfer the explicit subtree as a single atomic set. Moving keeps IDs and
// history. Copying clones child data and rewrites links inside the copied tree.
export function transferBranch(settings,tasks,rootId,version,choice,now=Date.now(),id=uid){
 const root=tasks.find(t=>t.id===rootId);if(!root||root.version!==version)throw Error('Card changed. Reopen before transferring.');
 const destId=choice.board||boardOf(root),next=copy(settings),dest=findBoard(next,destId);
 if(!dest||dest.archived)throw Error('Choose an active destination board.');
 const cloning=choice.mode==='copy';if(!cloning&&choice.mode!=='move')throw Error('Invalid transfer mode.');
 const rootChanged=choice.patch?changeTask(root,choice.patch,tasks,now,settings)||root:root;
 const members=[rootChanged,...descendants(root.id,tasks)];
 const map=new Map(members.map(t=>[t.id,cloning?id():t.id]));
 if(new Set(map.values()).size!==map.size||cloning&&tasks.some(t=>[...map.values()].includes(t.id)))throw Error('Duplicate transfer identifier.');
 const rewritten=[],working=cloning?tasks.slice():tasks.filter(t=>!map.has(t.id));
 for(const original of members){
  const src=findBoard(next,boardOf(original));if(!src)throw Error('Source board no longer exists.');
  const n=copy(original),isRoot=original.id===root.id;
  n.id=map.get(original.id);n.done=isComplete(original);n.board=dest.id;n.status=chooseLane(src,dest,original,isRoot,choice);n.swimlane=chooseSwim(src,dest,original,isRoot,choice);
  if(!dest.lists.some(l=>l.id===n.status)||!dest.swimlanes.some(l=>l.id===n.swimlane))throw Error('Destination list or swimlane no longer exists.');
  n.labels=(n.labels||[]).map(x=>mapDefinition(src,dest,'labels',x,id));n.values=Object.fromEntries(Object.entries(n.values||{}).map(([k,v])=>[mapDefinition(src,dest,'fields',k,id),v]));
  dest.members=unique([...dest.members,...(n.members||[]),...(n.assignees||[]),...(n.checklists||[]).flatMap(c=>c.items.flatMap(i=>i.assignees||[]))]);
  n.parent=cloning?(isRoot?'':map.get(original.parent)||original.parent||''):(original.parent||'');
  n.dependencies=(n.dependencies||[]).map(x=>map.get(x)||x);
  if(cloning){
   n.title=isRoot?original.title.slice(0,152)+' (copy)':original.title;n.created=now;n.updated=now;n.version=1;n.timerStart=0;n.minutes=0;n.timeEntries=[];n.completed=isComplete(original)?now:0;
   n.checklists=(n.checklists||[]).map(c=>({...c,id:id(),items:c.items.map(i=>({...i,id:id()}))}));n.attachments=(n.attachments||[]).map(a=>{const aid=id();if(n.cover===a.id)n.cover=aid;return {...a,id:aid}});n.comments=(n.comments||[]).map(c=>({...c,id:id()}));
   n.activity=[{at:now,text:'Copied from '+original.title}];
  }else{n.updated=now;n.version=original===rootChanged?root.version+1:original.version+1;n.activity=[...(n.activity||[]),{at:now,text:'Moved to '+dest.name}].slice(-100)}
  n.rank=(ordered(working,n.status,n.swimlane,n.board).at(-1)?.rank||0)+1024;
  // Reuse ordinary validation while preserving links, timestamps and activity.
  const parsed=createTask({...n,parent:'',dependencies:[]},working,now,n.id,{boards:next.boards.map(b=>({...b,rules:[],archived:false}))});
  const merged={...n,...parsed,parent:n.parent,dependencies:n.dependencies,rank:n.rank,created:n.created,updated:n.updated,version:n.version,archived:!!n.archived,completed:n.completed,activity:n.activity};
  rewritten.push(merged);working.push(merged)
 }
 for(const t of rewritten){validateParent(t,working);checkDependencies(t,working)}
 next.version=settings.version+1;return {settings:normalizeSettings(next),cards:rewritten,root:rewritten[0]}
}
function days(d){return Date.parse(d+'T00:00:00Z')/86400000}
function isoDay(n){return new Date(n*86400000).toISOString().slice(0,10)}
// Date bars are inclusive calendar days. FS dependency conflict is visible,
// but the chart never silently moves a card or changes its due date.
export function timelineModel(cards,all=cards,today=dayISO()){
 const rows=[],undated=[],records=new Map(all.map(t=>[t.id,t])),visible=new Set(cards.map(t=>t.id));let lo=Infinity,hi=-Infinity;
 for(const t of cards){const first=t.start||t.due||t.end,last=t.end||t.due||t.start;if(!validDay(first)||!validDay(last)){undated.push(t);continue}
  const a=days(first),z=days(last),start=Math.min(a,z),finish=Math.max(a,z);lo=Math.min(lo,start);hi=Math.max(hi,finish);
  const links=(t.dependencies||[]).map(id=>{const parent=records.get(id),p=parent&&(parent.end||parent.due||parent.start);return {id,title:parent?.title||'Missing predecessor',status:validDay(p)?days(p)>=a?'overlap':'clear':'undated',offBoard:!visible.has(id)}});rows.push({card:t,start,finish,reversed:z<a,links})}
 if(!rows.length){lo=days(today);hi=lo+27}
 const span=hi-lo+1,step=Math.max(Math.ceil(span/64),span<=35?1:span<=180?7:span<=720?30:90),ticks=[];
 for(let n=lo;n<=hi;n+=step)ticks.push({offset:n-lo,date:isoDay(n)});
 return {rows,undated,start:isoDay(lo),finish:isoDay(hi),span,ticks,today:days(today)-lo,step,lo}
}
