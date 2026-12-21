// SCOPE: explicit estimates and cost review atop canonical records, not a ledger.
import {scopeModel,priceLine} from './scope-path-model.js';
import {isReference,isFramework,commitmentSummary,linksOf} from './commercial-workspace-model.js';
import {validDate} from '../../engine/time.js';
import {MEASURES, CLAIMS, summary as progressSummary} from '../host/quantity-progress-model.js';
export const KINDS=['projects','wbs','activities','components','commitments','changes','standards','factors','orgs','time','actions','deliverables',MEASURES,CLAIMS];
const N=x=>x===''||x===null||x===undefined||typeof x==='boolean'||!Number.isFinite(Number(x))?null:Number(x);
const round=x=>Math.round((x+Number.EPSILON)*100)/100;
const validMoney=x=>Number.isFinite(x)&&Math.abs(x)<=1e13;
function required(v,label,{positive=false,max=1e12}={}){const n=N(v);if(n===null||n<0||(positive&&n<=0)||n>max)throw Error(label+' requires a '+(positive?'positive':'non-negative')+' number.');return n}
function optional(v,label,max){return v===''||v==null?0:required(v,label,{max})}
const text=(s,label)=>{const r=String(s??'').trim();if(!r||r.length>500)throw Error(label+' required (maximum 500 characters).');return r};
export function priceAssembly(l){
 try{
 const description=text(l.description,'Description'),unit=text(l.unit,'Unit'),q=required(l.quantity,'Quantity',{positive:true}),basis=text(l.basis,'Rate/quantity basis');
 let labour=0,equipment=0,materials=0,other=0,hours=0,crewHours=0,equipmentHours=0;
 const calc=(quantity,rate,u)=>quantity===0?0:(()=>{const p=priceLine({description,unit:u,quantity,rate,allowance:0});if(p.error)throw Error(p.error);return p.base})();
 if(l.mode==='unit')other=calc(q,required(l.rate,'Unit rate'),unit);
 else{
  const rate=required(l.production,'Output per crew-hour',{positive:true}),workers=required(l.workers,'People per crew',{max:10000}),machines=optional(l.machines,'Equipment units',10000),material=optional(l.materialPerUnit,'Material per output',1e12),factor=required(l.factor??1,'Labour hour factor',{positive:true,max:20});
  if(!Number.isInteger(workers)||!Number.isInteger(machines))throw Error('Crew and equipment counts must be whole numbers.');
  crewHours=q/rate;hours=crewHours*workers*factor;equipmentHours=crewHours*machines;
  labour=calc(hours,workers?required(l.labourRate,'Labour hourly rate'):0,'h');equipment=calc(equipmentHours,machines?required(l.equipmentRate,'Equipment hourly rate'):0,'h');
  materials=calc(q*material,material?required(l.materialRate,'Material rate'):0,'material unit');other=calc(q,optional(l.otherRate,'Other direct / output'),unit);
 }
 const direct=round(labour+equipment+materials+other);if(!validMoney(direct))throw Error('Direct cost is out of range.');
 return {description,unit,quantity:q,basis,labour,equipment,materials,other,direct,hours,crewHours,equipmentHours,unitCost:direct/q};
 }catch(e){return {error:e.message}}
}
export function estimateTotals(lines,percentages={}){
 const priced=lines.map(priceAssembly),bad=priced.filter(x=>x.error).length;const sum=k=>round(priced.reduce((s,p)=>s+(p.error?0:p[k]),0));
 if(!lines.length||bad)return {priced,error:!lines.length?'Add at least one estimate item.':bad+' item(s) need valid inputs.'};
 try{
 const direct=sum('direct'),indirect=round(direct*optional(percentages.indirect,'Indirect %',100)/100),subtotal=round(direct+indirect);
 const markup=round(subtotal*optional(percentages.markup,'Markup %',100)/100),contingency=round((subtotal+markup)*optional(percentages.contingency,'Contingency %',100)/100),total=round(subtotal+markup+contingency);
 if(!validMoney(total))throw Error('Estimate total is out of range.');
 return {priced,direct,labour:sum('labour'),equipment:sum('equipment'),materials:sum('materials'),other:sum('other'),hours:sum('hours'),equipmentHours:sum('equipmentHours'),indirect,markup,contingency,total};
 }catch(e){return {priced,error:e.message}}
}
export function compareQuote(q,line){
 try{
 if(!line||line.error)throw Error('Select a priced estimate item first.');
 const vendor=text(q.vendor,'Vendor'),basis=text(q.basis,'Quote reference / exclusions'),amount=required(q.amount,'Quote amount'),add=optional(q.add,'Unincluded costs'),deduct=optional(q.deduct,'Excluded comparable scope'),qty=required(q.quantity,'Quoted quantity',{positive:true});
 if(String(q.unit).trim()!==line.unit)throw Error('Unit differs from selected estimate item.');
 if(deduct>amount+add)throw Error('Deduction exceeds amount plus additions.');
 // Prorating is only allowed when an estimator explicitly marks linear quantities comparable.
 if(qty!==line.quantity&&!q.linear)throw Error('Quantity differs; confirm a linear price basis to normalize.');
 const equivalent=round((amount+add-deduct)/qty*line.quantity);if(!validMoney(equivalent))throw Error('Quote total out of range.');
 return {vendor,basis,equivalent,delta:round(equivalent-line.direct),unitRate:equivalent/line.quantity,prorated:qty!==line.quantity};
 }catch(e){return {error:e.message}}
}

// Match the exact selected WBS branch (including detail work packages), never
// count an unrelated claim simply because it shares a controlling activity.
// Split field decisions by their own acceptance timestamps at the data date.
export function progressContext(db,project,scopeIds,asOf){
 const measures=(db[MEASURES]||[]).filter(m=>m.project===project&&scopeIds.has(m.package)&&validDate(m.created)&&m.created<=asOf);
 const eligible=new Set(measures.map(m=>m.id)),byMeasure=new Map();
 for(const c of db[CLAIMS]||[])if(c.project===project&&eligible.has(c.measure)&&validDate(c.date)&&c.date<=asOf){if(!byMeasure.has(c.measure))byMeasure.set(c.measure,[]);byMeasure.get(c.measure).push(c)}
 const result=[];
 for(const m of measures){
  const rows=(byMeasure.get(m.id)||[]).filter(c=>c.package===m.package&&c.activity===m.activity&&c.component===m.component).map(c=>{
   const x={...c};
   for(const k of ['quantity','hours','equipment'])if(c[k+'Status']==='Accepted'&&(!validDate(c[k+'Review']?.date)||c[k+'Review'].date>asOf))x[k+'Status']='Pending';
   return x
  });
  const info=progressSummary(m,rows),evidence=rows.filter(r=>['quantity','hours','equipment'].some(k=>r[k+'Status']==='Accepted'));
  result.push({measure:m,info,evidence,labourEntered:evidence.some(r=>r.hoursStatus==='Accepted'),quantityEntered:evidence.some(r=>r.quantityStatus==='Accepted'),equipmentEntered:evidence.some(r=>r.equipmentStatus==='Accepted'),asOf});
 }
 return result;
}
export function remainingLabourLine(progress){
 const {measure:m,info:s,evidence,asOf}=progress;
 if(!Number.isFinite(s.estimatedRemainingHours)||s.estimatedRemainingHours<=0||!Number.isFinite(m.labourRate))throw Error('No positive remaining labour forecast with an entered rate.');
 const source={measure:m.id,asOf,claimIds:evidence.filter(r=>r.quantityStatus==='Accepted'&&r.hoursStatus==='Accepted').map(r=>r.id).sort(),hours:s.estimatedRemainingHours,rate:m.labourRate};
 return {mode:'unit',description:'Remaining labour · '+m.title,unit:'person-h',quantity:source.hours,rate:source.rate,basis:'Progress '+m.id+' as of '+asOf+'; paired accepted sample assumed representative. Labour only; check overlap with other items.',activity:m.activity||'',progressSource:source};
}

export function controlModel(db,project,selected,asOf){
 const scope=scopeModel(db,project,selected),pr=(db.projects||[]).find(r=>r.id===project);
 if(!scope.node||!pr)throw Error('Selected project or scope not found.');
 const ids=new Set([...scope.ids,...scope.acts.map(r=>r.id),...scope.comps.map(r=>r.id),...scope.commits.map(r=>r.id)]);
 const primary=scope.commits.filter(r=>!isReference(r)&&!isFramework(r)),ledger=commitmentSummary(scope.commits);
 const src=(db.changes||[]).filter(r=>r.project===project&&!isReference(r)&&(scope.node.id===project||ids.has(r.wbs)||linksOf(r.links).some(x=>ids.has(x))));
 const byStatus=status=>src.filter(r=>r.status===status);
 const amount=rows=>rows.reduce((n,r)=>n+(N(r.value)??0),0);
 const time=(db.time||[]).filter(r=>r.project===project&&validDate(r.date)&&r.date<=asOf&&(scope.ids.has(r.scope)||ids.has(r.activity)||ids.has(r.workDetail)));
 const byTime={};for(const r of time){const h=N(r.hours);if(h!==null&&h>=0)byTime[r.status||'Unknown']=(byTime[r.status||'Unknown']||0)+h}
 return {scope,pr,primary,ledger,changes:src,approvedChanges:amount(byStatus('Approved')),pendingChanges:amount(byStatus('Pending')),approvedCount:byStatus('Approved').length,pendingCount:byStatus('Pending').length,byTime,timeCount:time.length,budget:scope.budget.amount,progress:progressContext(db,project,scope.ids,asOf),projectForecast:scope.node.id===project?N(pr.forecast):null};
}
export function forecastReview(input,total,control){
 try{
 const budget=control.budget;
 const ac=required(input.actual,'Actual cost to date'),basis=text(input.actualBasis,'Actual cost source');
 const etc=input.etcMode==='assembly'?total?.total:required(input.etc,'Remaining estimate');
 if(input.etcMode==='assembly'&&(total?.error||etc===null||etc===undefined))throw Error('Price the remaining-work assembly first.');
 if(input.etcMode==='assembly'&&!input.assemblyRemaining)throw Error('Confirm that the assembly covers all remaining scope, excluding incurred costs.');
 const etcBasis=text(input.etcBasis,'Remaining estimate coverage / source');
 const eac=round(ac+etc);if(!validMoney(eac))throw Error('Forecast total out of range.');
 if(input.budgetDelta!==''&&input.budgetDelta!=null&&N(input.budgetDelta)===null)throw Error('Budget movement must be numeric.');
 const delta=N(input.budgetDelta)??0,revised=budget===null?null:round(budget+delta);if(revised!==null&&(!validMoney(revised)||revised<0))throw Error('Proposed budget is out of range.');
 const reserve=input.reserve===''||input.reserve==null?null:required(input.reserve,'Current reserve'),draw=optional(input.draw,'Contingency draw');
 if(draw>0&&(reserve===null||draw>reserve))throw Error('Contingency draw exceeds entered reserve.');
 if((delta!==0||draw!==0)&&!String(input.revisionBasis||'').trim())throw Error('Enter the budget movement / contingency rationale.');
 return {ac,basis,etc,etcBasis,eac,budget,delta,revised,reserve,draw,reserveAfter:reserve===null?null:round(reserve-draw),variance:budget===null?null:round(budget-eac),revisedVariance:revised===null?null:round(revised-eac),revisionBasis:String(input.revisionBasis||'').trim()};
 }catch(e){return {error:e.message}}
}
export function draftReview({id,project,control,lines,percentages,quotes,forecast,input,reviewer,owner,due,date,title,notes,prior}){
 const total=estimateTotals(lines,percentages);if(total.error)throw Error(total.error);
 const f=input?forecastReview(input,total,control):null;if(f?.error)throw Error(f.error);
 const subject=text(title,'Review title'),reason=text(notes,'Review note');text(reviewer,'Reviewer');text(owner,'Follow-up owner');if(!validDate(due)||!validDate(date))throw Error('Valid review and due dates required.');
 if(prior&&!(prior.kind==='estimate-control'&&prior.project===project&&prior.wbs===control.scope.node.id))throw Error('Previous version is not the same scope.');
 const imported=new Set();
 for(const l of lines){
  const source=l.progressSource;
  if(source){if(imported.has(source.measure))throw Error('Remaining labour estimate already included for this measure.');imported.add(source.measure);
   const p=(control.progress||[]).find(x=>x.measure.id===source.measure);if(!p)throw Error('Imported progress measure is outside this scope or as-of date.');
   const current=remainingLabourLine(p);if(JSON.stringify(current.progressSource)!==JSON.stringify(source))throw Error('Imported progress sample changed. Remove and re-import the current remaining labour estimate.');
  }
  // Package detail may inherit its controlling activity without being a CPM row.
  if(l.activity&&!control.scope.acts.some(a=>a.id===l.activity)&&!source)throw Error('Estimate item activity is outside this scope.');
 }
 const linked=[control.scope.node.id,...lines.flatMap(l=>[l.activity,l.standard,l.factorSource,l.progressSource?.measure]).filter(Boolean),prior?.id].filter(Boolean);
 const qr=quotes.filter(q=>String(q.vendor||'').trim()||String(q.amount||'').trim()).map(q=>{const result=compareQuote(q,total.priced[q.item]);if(result.error)throw Error(result.error);return {...q,result}});
 return {id,project,wbs:control.scope.node.id,kind:'estimate-control',title:subject,owner,due,status:'Open',from:prior?.id||control.scope.node.id,links:[...new Set(linked)].join(', '),estimateControl:{version:1,date,reviewer,notes:reason,prior:prior?.id||null,lines:lines.map(l=>({...l})),percentages:{...percentages},total,quotes:qr,input:input?{...input}:null,forecast:f,sourceBudget:control.budget,budgetSources:control.scope.budget.used,commitments:control.primary.map(r=>r.id),actualTime:control.byTime,progressSources:[...imported]}};
}
