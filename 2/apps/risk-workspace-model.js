import {riskChance} from '../host/risk-assessment.js';
import {externalURL} from './core-record-model.js';
// The same risk records used by CORE and PATH; no independent risk database.
// p/i/cost/days are the CURRENT assessment and the native forecast inputs.
export const STATUS=['Open','Watch','Closed'];
export const TRENDS=['up','flat','down'];
export const RESPONSES=['Avoid','Reduce','Transfer','Accept','Monitor'];
export const MODES=['current','inherent','target'];
export const LIKELIHOOD=['Rare','Unlikely','Possible','Likely','Almost certain'];
export const IMPACT=['Minor','Low','Moderate','Major','Severe'];
export const FIELDS=['title','cause','effect','owner','status','trend','p','i','cost','days','response','treatment','reviewDue','reviewNote','inherentP','inherentI','inherentCost','inherentDays','targetP','targetI','targetCost','targetDays','links'];
const set=new Set(FIELDS), text=x=>String(x??'').trim();
export const titleOf=r=>text(r.title||r.name||r.summary||r.id);
export const active=r=>r.status!=='Closed';
export const number=x=>x===null||x===undefined||text(x)===''||!Number.isFinite(Number(x))?null:Number(x);
export const rating=x=>Number.isInteger(number(x))&&number(x)>=1&&number(x)<=5?number(x):null;
// Exact native risk-chance in 2/sprout/batteries.sp; categories are not measured probabilities.
export const chance=riskChance;
export const ids=x=>Array.isArray(x)?[...new Set(x.map(text).filter(Boolean))]:[...new Set(text(x).split(',').map(text).filter(Boolean))];
export const linkedIds=r=>[...new Set([...ids(r.links),...ids(r.from),...['wbs','cwp','pwp'].flatMap(k=>ids(r[k]))])];
export const ownLinkIds=r=>ids(r.links);
export function assess(r,mode='current'){
 const f=mode==='current'?['p','i','cost','days']:[mode+'P',mode+'I',mode+'Cost',mode+'Days'];
 const [p,i]=f.slice(0,2).map(k=>rating(r[k]));const [cost,days]=f.slice(2).map(k=>number(r[k]));
 const probabilistic=chance(p),validCost=cost!==null&&cost>=0?cost:null,validDays=days!==null&&days>=0?days:null;
 return {p,i,cost:validCost,days:validDays,score:p!==null&&i!==null?p*i:null,chance:probabilistic,
   ev:probabilistic!==null&&validCost!==null?probabilistic*validCost:null,quantified:(validCost??0)>0||(validDays??0)>0};
}
// Adoption is a draft only. Unknown target amounts never erase current estimates.
export function targetInputs(r){const a=assess(r,'target');if(a.p===null||a.i===null)return null;return {p:a.p,i:a.i,...(a.cost===null?{}:{cost:a.cost}),...(a.days===null?{}:{days:a.days})};}
export const band=score=>score===null?'unrated':score>=15?'high':score>=8?'medium':'low';
export const reviewedOn=(date,today)=>Boolean(date&&today&&date<today);
export function matches(r,f={},today=''){
 const a=assess(r,f.mode),t=text(f.search).toLocaleLowerCase('en-CA');
 if(t&&!['id','title','cause','effect','owner','response','reviewNote','links'].some(k=>text(r[k]).toLocaleLowerCase('en-CA').includes(t)))return false;
 if(f.project&&text(r.project)!==f.project)return false;if(f.status==='active'&&!active(r)||f.status&&f.status!=='active'&&r.status!==f.status)return false;
 if(f.owner==='@none'&&text(r.owner)||f.owner&&f.owner!=='@none'&&text(r.owner)!==f.owner)return false;
 if(f.trend&&r.trend!==f.trend)return false;
 if(f.band&&band(a.score)!==f.band)return false;
 if(f.cell&&(a.p!==f.cell.p||a.i!==f.cell.i))return false;
 if(f.quant==='yes'&&!a.quantified||f.quant==='no'&&a.quantified)return false;
 if(f.review==='late'&&(!active(r)||!reviewedOn(r.reviewDue,today)))return false;
 if(f.review==='missing'&&(!active(r)||(text(r.owner)&&text(r.response)&&text(r.reviewDue))))return false;
 return true;
}
export function matrix(records,mode='current'){
 const grid=Array.from({length:5},()=>Array(5).fill(0));let unrated=0;
 for(const r of records){const a=assess(r,mode);if(a.score===null)unrated++;else grid[a.p-1][a.i-1]++}return {grid,unrated};
}
export function summary(records,mode='current',today=''){
 let high=0,rising=0,unrated=0,ev=0,evKnown=0,quantified=0,late=0,gaps=0;const list=records.filter(active);
 for(const r of list){const a=assess(r,mode);if(a.score===null)unrated++;else if(a.score>=15)high++;
  if(r.trend==='up')rising++;if(a.quantified)quantified++;if(a.ev!==null){ev+=a.ev;evKnown++}
  if(reviewedOn(r.reviewDue,today))late++;if(!text(r.owner)||!text(r.response)||!text(r.reviewDue))gaps++;
 }return {total:records.length,active:list.length,high,rising,unrated,ev,evKnown,quantified,late,gaps};
}
export function ordered(rows,sort,mode='current'){
 const numeric=(r,k)=>assess(r,mode)[k];
 return [...rows].sort((a,b)=>{
  const n=sort==='name'?titleOf(a).localeCompare(titleOf(b)):sort==='review'?((text(a.reviewDue)||'9999').localeCompare(text(b.reviewDue)||'9999')):sort==='owner'?text(a.owner).localeCompare(text(b.owner)):((numeric(b,sort==='exposure'?'ev':'score')??-Infinity)-(numeric(a,sort==='exposure'?'ev':'score')??-Infinity));
  return n||titleOf(a).localeCompare(titleOf(b))||text(a.id).localeCompare(text(b.id));
 });
}
// Native PATH takes the earliest starting unfinished activity explicitly linked via
// links/from or a WBS named by one of those fields. No guessed title matches.
export function scheduleTargets(r,activities){
 const named=new Set(linkedIds(r)),pkg=new Set([...named,r.id]);
 return activities.filter(a=>a.project===r.project&&(named.has(a.id)||(a.wbs&&pkg.has(a.wbs)))).sort((a,b)=>text(a.start).localeCompare(text(b.start)));
}
export const firstTarget=(r,activities)=>scheduleTargets(r,activities).find(a=>text(a.pct)===''||number(a.pct)<100)||null;
const dateOK=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
export function createRisk(project,id){return {id,project,title:'',cause:'',effect:'',owner:'',status:'Open',trend:'flat',links:'',response:''};}
// Preserve non-workspace fields and types. Blank optionals are removed, not zeroed.
export function stage(original,edits,{knownIds=null}={}){
 const r={...original};const errors=[];
 for(const [k,v] of Object.entries(edits)){
  if(!set.has(k)){errors.push('Not an editable risk field: '+k);continue}
  let n=text(v);
  if(['p','i','inherentP','inherentI','targetP','targetI'].includes(k)){
   if(!n){delete r[k];continue}if(rating(n)===null){errors.push(k+' must be 1–5.');continue}r[k]=rating(n);
  }else if(['cost','days','inherentCost','inherentDays','targetCost','targetDays'].includes(k)){
   if(!n){delete r[k];continue}const q=number(n);if(q===null||q<0||(/days$/i.test(k)&&!Number.isSafeInteger(q))){errors.push(k+' must be a nonnegative '+(/days$/i.test(k)?'whole number of working days.':'amount.'));continue}r[k]=q;
  }else if(k==='links'){
   const before=new Set(ownLinkIds(original));const next=ids(v);
   for(const id of next)if(id===original.id||(!before.has(id)&&!externalURL(id)&&knownIds&&!knownIds.has(id)))errors.push('Unresolved or self link: '+id);
   if(JSON.stringify(next)!==JSON.stringify(ownLinkIds(original)))r.links=Array.isArray(original.links)?next:next.join(', ');
  }else {if(k==='reviewDue'&&n&&!dateOK(n))errors.push('Enter a valid review date.');if(k==='status'&&!STATUS.includes(n))errors.push('Choose a valid risk status.');if(k==='trend'&&n&&!TRENDS.includes(n))errors.push('Choose a valid trend.');if(k==='treatment'&&n&&!RESPONSES.includes(n))errors.push('Choose a valid treatment.');if(n||['title','cause','effect','owner','status','trend','response'].includes(k))r[k]=n;else delete r[k];}
 }
 if(!r.project)errors.push('Choose the project for this risk.');if(!text(r.title))errors.push('Enter a risk title.');
 for(const mode of MODES){const a=assess(r,mode);if((a.p===null)!==(a.i===null))errors.push(mode[0].toUpperCase()+mode.slice(1)+' likelihood and impact must both be rated, or both left blank.');if(a.quantified&&a.p===null)errors.push(mode[0].toUpperCase()+mode.slice(1)+' monetary or delay exposure needs a likelihood rating.');}
 const changes=FIELDS.flatMap(k=>JSON.stringify(original[k])===JSON.stringify(r[k])?[]:[{field:k,before:original[k],after:r[k]}]);return {record:r,changes,errors};
}
export function exportCsv(records){
 const columns=['id','project',...FIELDS];const q=v=>'"'+text(v).replace(/^[\s]*[=+\-@]/,x=>"'"+x).replaceAll('"','""')+'"';
 return [columns.map(q).join(','),...records.map(r=>columns.map(k=>q(r[k])).join(','))].join('\r\n')+'\r\n';
}
