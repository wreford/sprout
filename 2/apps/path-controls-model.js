// PATH controls: read-only view of Schedule's canonical planned rows and actual activity records.
// No local schedule model, no inferred baseline, no synthetic links.
const MS=86400000;
export const day=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return NaN;const n=Date.parse(d+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===d?n:NaN};
const date=d=>new Date(d).toISOString().slice(0,10);
const number=v=>v===null||v===undefined||v===''||!Number.isFinite(Number(v))?null:Number(v);
const ids=v=>[...new Set((Array.isArray(v)?v:String(v||'').split(',')).map(x=>String(x).trim()).filter(Boolean))];
const relation=(a,k,type)=>ids(a[k]).map(id=>({id,type}));
export const plusDays=(d,n)=>Number.isFinite(day(d))?date(day(d)+n*MS):'';
export function createModel(records,plan,nodes=[]){
 const byId=new Map(), planBy=new Map((plan?.rows||[]).map(r=>[r.id,r])), nodeBy=new Map(nodes.map(n=>[n.id,n]));
 const ancestry=id=>{const found=[];while(id&&!found.includes(id)){found.push(id);id=nodeBy.get(id)?.parent}return found};
 for(const a of records){const r=planBy.get(a.id)||null, pct=number(a.pct), baseline=Number.isFinite(day(a.bstart))&&Number.isFinite(day(a.bfinish))&&day(a.bfinish)>=day(a.bstart);
  byId.set(a.id,{id:a.id,name:a.name||a.id,project:a.project,crew:a.crew||'',owner:a.owner||'',wbs:a.wbs||'',wbsAncestors:ancestry(a.wbs),wbsName:nodeBy.get(a.wbs)?.name||a.wbs||'',plannedStart:a.start||'',plannedFinish:a.finish||'',start:r?.start||'',finish:r?.finish||'',lateFinish:r?.['late-finish']||'',duration:number(r?.days),float:number(r?.float),pct,critical:Boolean(r?.critical)&&!(pct>=100),baselineStart:baseline?a.bstart:'',baselineFinish:baseline?a.bfinish:'',variance:baseline?number(r?.variance):null,pushed:number(r?.pushed),constraint:a.constraint||'',milestone:Boolean(r?.milestone),predecessors:[...relation(a,'after','FS'),...relation(a,'with','SS')],successors:[],flags:[]})
 }
 for(const a of byId.values())for(const p of a.predecessors){const b=byId.get(p.id);if(b)b.successors.push({id:a.id,type:p.type});else a.flags.push({key:'broken',label:'Missing '+p.type+' predecessor '+p.id})}
 const rows=[...byId.values()];
 for(const a of rows){
  if(!a.predecessors.length)a.flags.push({key:'no-pred',label:'No predecessor (review starting activity)'})
  if(!a.successors.length)a.flags.push({key:'no-succ',label:'No successor (review ending activity)'})
  if(!a.baselineFinish)a.flags.push({key:'baseline',label:'No explicit valid baseline'})
  if(!a.wbs||!nodeBy.has(a.wbs))a.flags.push({key:'wbs',label:'No resolved WBS'})
  if(!Number.isFinite(day(a.plannedStart)+day(a.plannedFinish))||day(a.plannedFinish)<day(a.plannedStart))a.flags.push({key:'dates',label:'Invalid saved dates'})
  if(a.pct===null||a.pct<0||a.pct>100)a.flags.push({key:'pct',label:'Invalid or missing progress'})
  if(a.float!==null&&a.float<0)a.flags.push({key:'negative',label:'Negative float'})
  if(!planBy.has(a.id))a.flags.push({key:'unplanned',label:'Not in calculated schedule'})
 }
 return {rows,byId,nodeBy,finish:plan?.finish||'',planError:plan?.error||''}
}
const fields=['name','id','crew','owner','wbs','wbsName'];
export const status=a=>a.pct===null?'unknown':a.pct>=100?'done':a.pct>0?'started':'not-started';
export function matches(a,f={}){
 const words=String(f.search||'').toLowerCase().trim().split(/\s+/).filter(Boolean);
 if(words.some(w=>!fields.some(k=>String(a[k]||'').toLowerCase().includes(w))))return false;
 if(f.crew&&f.crew!==a.crew)return false;
 if(f.wbs&&!a.wbsAncestors.includes(f.wbs))return false;
 if(f.status&&f.status!==status(a))return false;
 if(f.focus==='critical'&&!a.critical)return false;
 if(f.focus==='low-float'&&!(a.float!==null&&a.float<=5&&status(a)!=='done'))return false;
 if(f.focus==='late'&&!(a.variance!==null&&a.variance>0&&status(a)!=='done'))return false;
 if(f.focus==='look-ahead'){const t=day(f.today),e=day(plusDays(f.today,42));if(!(status(a)!=='done'&&Number.isFinite(day(a.start)+day(a.finish)+t)&&day(a.finish)>=t&&day(a.start)<=e))return false}
 if(f.issue&&!a.flags.some(q=>q.key===f.issue))return false;
 return true;
}
export function sortRows(rows,key='start',dir=1){
 const compare=(x,y)=>typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),undefined,{numeric:true,sensitivity:'base'});
 return [...rows].sort((a,b)=>{const x=a[key],y=b[key],empty=v=>v===null||v===undefined||v==='';return empty(x)!==empty(y)?(empty(x)?1:-1):(!empty(x)?dir*compare(x,y):0)||a.id.localeCompare(b.id)})
}
export function trace(model,id,direction,max=10000){
 const start=model.byId.get(id);if(!start)return [];
 const relationKey=direction==='up'?'predecessors':'successors',found=[],seen=new Set([id]),q=[{activity:start,depth:0}];
 for(let i=0;i<q.length&&found.length<max;i++){const {activity,depth}=q[i];for(const edge of activity[relationKey]){
  if(seen.has(edge.id))continue;seen.add(edge.id);const a=model.byId.get(edge.id);
  found.push({id:edge.id,type:edge.type,depth:depth+1,via:activity.id,missing:!a});if(a)q.push({activity:a,depth:depth+1});
  if(found.length>=max)break;
 }}
 return found;
}
export function kpis(rows){return {total:rows.length,critical:rows.filter(a=>a.critical).length,lowFloat:rows.filter(a=>a.float!==null&&a.float<=5&&status(a)!=='done').length,late:rows.filter(a=>a.variance!==null&&a.variance>0&&status(a)!=='done').length,uncertain:rows.filter(a=>a.flags.some(q=>q.key==='broken'||q.key==='unplanned'||q.key==='dates')).length}}
const csvCell=v=>{if(v===null||v===undefined)return '""';let s=String(v);if(typeof v!=='number'&&/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
export function csv(rows){const heads=['Activity ID','Name','WBS','Crew','Owner','Progress %','Forecast start','Forecast finish','Late finish','Duration working days','Total float working days','Baseline start','Baseline finish','Finish variance working days','Critical','Predecessors (FS / SS)','Successors (FS / SS)','Quality checks'];
 return [heads,...rows.map(a=>[a.id,a.name,a.wbs,a.crew,a.owner,a.pct,a.start,a.finish,a.lateFinish,a.duration,a.float,a.baselineStart,a.baselineFinish,a.variance,a.critical?'Yes':'No',a.predecessors.map(p=>p.id+' '+p.type).join('; '),a.successors.map(p=>p.id+' '+p.type).join('; '),a.flags.map(q=>q.label).join('; ')])].map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n'}
