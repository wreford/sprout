// Measured progress supplements the working WBS/CPM and PULSE. It never updates
// official schedule percentages, package status, payroll, budget or work release.
import {hierarchy,modelLinks} from './project-graph.js';
import {validDate} from '../../engine/time.js';
export const MEASURES='progress-measures', CLAIMS='progress-claims';
const text=(x)=>String(x??'').trim(), num=x=>text(x)===''?null:Number(x), finite=(x)=>typeof x==='number'&&Number.isFinite(x);
const must=(condition,message)=>{if(!condition)throw Error(message)};
const qty=(x,label,{optional=false,integer=false,positive=false,max=1e12}={})=>{
 const n=num(x);if(n===null&&optional)return null;
 must(finite(n)&&n>=0&&n<=max&&(!positive||n>=0.000001)&&(!integer||Number.isInteger(n)),label+' must be '+(positive?'positive':'nonnegative')+(integer?' whole numbers':'')+'.');return n;
};
const round=(v,d=6)=>Math.round(v*10**d)/10**d;
const close=(a,b)=>Math.abs(a-b)<=Math.max(1e-10,Math.abs(b)*1e-12);
const index=rows=>new Map((rows||[]).map(r=>[r.id,r]));
const statuses=['Pending','Accepted','Rejected','Not entered'];
const decisions=['Accepted','Rejected'];
export function context(db,project){
 const scoped=k=>(db[k]||[]).filter(r=>r.project===project);
 const wbs=scoped('wbs'),g=hierarchy(wbs),acts=scoped('activities'),components=scoped('components'),elements=scoped('model-elements'),reports=scoped('field-reports');
 const projectRecord=(db.projects||[]).find(r=>r.id===project);
 return {project,projectRecord,wbs,g,acts,components,reports,elements,byAct:index(acts),byComp:index(components),byElement:index(elements),byReport:index(reports),measures:scoped(MEASURES),claims:scoped(CLAIMS)};
}
export function belongs(ctx,pkg,activity,component){
 const node=ctx.g.byId.get(pkg);if(!node)return false;
 const a=activity?ctx.byAct.get(activity):null,c=component?ctx.byComp.get(component):null;
 if(activity&&!a||component&&!c)return false;
 const inWork=(id)=>ctx.g.under(id,pkg);
 // Detail packages inherit their exact controlling activity but do not
 // become a duplicate independent CPM activity.
 if(a&&!inWork(a.wbs)&&node.control!==a.id&&!(node.activityIds||[]).includes(a.id))return false;
 if(c&&!inWork(c.wbs)&&!(node.componentIds||[]).includes(c.id)&&!(node.modelElementIds||[]).some(i=>ctx.byElement.get(i)?.element===c.name)&&!(node.control&&node.control===c.activity))return false;
 if(c&&a&&c.activity&&c.activity!==a.id)return false;
 return true;
}
export function scopedMeasures(ctx,{package:pkg='',activity='',component='',q='',status='all'}={}){
 const words=text(q).toLowerCase().split(/\s+/).filter(Boolean);
 return ctx.measures.filter(m=>(!pkg||ctx.g.under(m.package,pkg))&&(!activity||m.activity===activity)&&(!component||m.component===component)&&words.every(w=>[m.title,m.id,m.package,m.activity,m.component,m.unit].join(' ').toLowerCase().includes(w))&&(status==='all'||(summary(m,ctx.claims).percent>=100?'complete':'open')===status));
}
export function componentFromObject(ctx,object){
 if(ctx.byComp.has(object))return object;
 const e=ctx.byElement.get(object);
 if(!e)return '';
 return modelLinks(ctx.components,ctx.elements).lookup(e.element).component?.id||'';
}
export function makeMeasure(ctx,input,id,who,date){
 const title=text(input.title),unit=text(input.unit),pkg=text(input.package),activity=text(input.activity),component=text(input.component);
 must(id&&text(who)&&validDate(date),'Measure ID, author and date are required.');
 must(title.length>0&&title.length<=160,'Enter a short measure title.');
 must(unit.length>0&&unit.length<=24,'Enter an explicit quantity unit.');
 must(belongs(ctx,pkg,activity,component),'Choose an existing WBS and valid linked activity/component.');
 must(!ctx.measures.some(m=>m.package===pkg&&m.component===component&&m.activity===activity&&text(m.title).toLowerCase()===title.toLowerCase()),'A measure with this scope and title already exists.');
 const planned=qty(input.planned,'Planned quantity',{positive:true}), budget=qty(input.budget,'Measure budget',{optional:true}), labourRate=qty(input.labourRate,'Labour rate',{optional:true}), equipmentRate=qty(input.equipmentRate,'Equipment rate',{optional:true});
 const source=text(input.basis);must(source.length>=3&&source.length<=1000,'Enter the quantity and credit basis (drawing, takeoff, estimate, or reviewed assumption).');
 must(Array.isArray(input.steps)&&input.steps.length>0&&input.steps.length<=10,'Provide 1–10 credit steps.');
 const steps=input.steps.map((s,i)=>({id:'step-'+(i+1),title:text(s.title),weight:qty(s.weight,'Credit weight',{positive:true,max:100})}));
 must(steps.every(s=>s.title&&s.title.length<=80)&&new Set(steps.map(s=>s.title.toLowerCase())).size===steps.length,'Enter distinct credit step names.');
 must(close(steps.reduce((n,s)=>n+s.weight,0),100),'Credit weights must sum to 100%.');
 return {id,project:ctx.project,title,package:pkg,activity,component,unit,planned,budget,labourRate,equipmentRate,basis:source,steps,created:date,by:text(who),status:'Defined',links:[pkg,activity,component].filter(Boolean).join(', ')};
}
export function makeClaim(ctx,measure,input,id,who){
 must(measure&&measure.project===ctx.project&&belongs(ctx,measure.package,measure.activity,measure.component),'Measure source links missing or changed.');
 must(id&&text(who)&&validDate(input.date),'Claim ID, reporter and work date required.');
 const step=measure.steps.find(s=>s.id===input.step);
 const quantity=qty(input.quantity,'Claimed quantity',{optional:true,positive:true}),hours=qty(input.hours,'Labour hours',{optional:true,positive:true}),equipmentHours=qty(input.equipmentHours,'Equipment hours',{optional:true,positive:true});
 must(quantity!==null||hours!==null||equipmentHours!==null,'Enter quantity, labour hours or equipment hours.');
 must(quantity===null||step,'Choose a quantity credit step.');
 const report=text(input.report),note=text(input.note),crew=text(input.crew),equipment=text(input.equipment);
 if(report)must(ctx.byReport.has(report),'Select an existing PULSE observation in this project.');
 must(note.length>=3&&note.length<=1000,'Describe work performed and the basis for the claim.');
 must(hours===null||crew.length>0,'Enter a crew or resource name for labour hours.');
 must(equipmentHours===null||equipment.length>0,'Enter the equipment identifier.');
 const source=summary(measure,ctx.claims);
 if(quantity!==null){const s=source.steps.find(s=>s.id===step.id);must(quantity<=s.remaining||close(quantity,s.remaining),'Quantity exceeds remaining accepted credit for this step.');}
 const status=v=>v===null?'Not entered':'Pending';
 return {id,project:ctx.project,title:measure.title+' · '+input.date,measure:measure.id,package:measure.package,activity:measure.activity,component:measure.component,date:input.date,by:text(who),step:quantity===null?'':step.id,unit:measure.unit,quantity,hours,equipmentHours,crew,equipment,report,note,quantityStatus:status(quantity),hoursStatus:status(hours),equipmentStatus:status(equipmentHours),links:[measure.id,measure.package,measure.activity,measure.component,report].filter(Boolean).join(', ')};
}
const sum=(rows,f)=>round(rows.reduce((acc,r)=>acc+(finite(r[f])?r[f]:0),0));
export function summary(m,claims){
 const rows=claims.filter(c=>c.measure===m.id&&c.project===m.project);
 const steps=m.steps.map(s=>{
  const accepted=sum(rows.filter(c=>c.step===s.id&&c.quantityStatus==='Accepted'),'quantity'),pending=sum(rows.filter(c=>c.step===s.id&&c.quantityStatus==='Pending'),'quantity');
  return {...s,accepted,pending,remaining:round(Math.max(0,m.planned-accepted)),credit:round(Math.min(1,accepted/m.planned)*s.weight)};
 });
 const percent=round(steps.reduce((n,s)=>n+s.credit,0)),earnedQuantity=round(m.planned*percent/100),remaining=round(m.planned-earnedQuantity);
 const acceptedHours=sum(rows.filter(c=>c.hoursStatus==='Accepted'),'hours'),acceptedEquipment=sum(rows.filter(c=>c.equipmentStatus==='Accepted'),'equipmentHours');
 // Only claims on which both quantity and labour were independently accepted
 // form a coherent observed productivity sample. Other hours still count in cost.
 const paired=rows.filter(c=>c.quantityStatus==='Accepted'&&c.hoursStatus==='Accepted');
 const pairedHours=sum(paired,'hours'),pairedQuantity=round(paired.reduce((n,c)=>n+c.quantity*(m.steps.find(s=>s.id===c.step)?.weight||0)/100,0));
 const productivity=pairedHours>0&&pairedQuantity>0?pairedQuantity/pairedHours:null;
 const estimatedRemainingHours=productivity===null?null:round(remaining/productivity);
 const labourCost=finite(m.labourRate)?round(acceptedHours*m.labourRate,2):null,equipmentCost=finite(m.equipmentRate)?round(acceptedEquipment*m.equipmentRate,2):null;
 const directCost=labourCost===null&&acceptedHours>0||equipmentCost===null&&acceptedEquipment>0?null:round((labourCost??0)+(equipmentCost??0),2);
 const earnedValue=finite(m.budget)?round(m.budget*percent/100,2):null,remainingLabourEstimate=estimatedRemainingHours!==null&&finite(m.labourRate)?round(estimatedRemainingHours*m.labourRate,2):null;
 return {steps,rows,percent,earnedQuantity,remaining,acceptedHours,acceptedEquipment,pairedHours,pairedQuantity,productivity,estimatedRemainingHours,labourCost,equipmentCost,directCost,earnedValue,remainingLabourEstimate,pending:rows.reduce((n,c)=>n+[c.quantityStatus,c.hoursStatus,c.equipmentStatus].filter(s=>s==='Pending').length,0)};
}
export function reviewClaim(ctx,m,claim,field,decision,who,date,reason){
 must(claim.measure===m.id&&claim.project===ctx.project&&m.project===ctx.project,'Claim outside this measure.');
 must(belongs(ctx,m.package,m.activity,m.component),'Measure source links missing or changed.');
 must(['quantity','hours','equipment'].includes(field)&&decisions.includes(decision)&&text(who)&&validDate(date)&&text(reason).length>=3,'A review decision, reviewer, date and short basis are required.');
 const statusField=field+'Status';
 must(statuses.includes(claim[statusField])&&claim[statusField]==='Pending','Only pending submissions can be reviewed.');
 must(date>=claim.date,'Review date cannot precede the work date.');
 if(field==='quantity'&&decision==='Accepted'){
  const sm=summary(m,ctx.claims),i=sm.steps.findIndex(s=>s.id===claim.step),s=sm.steps[i];
  must(s&&finite(claim.quantity)&&claim.quantity>0&&(claim.quantity<=s.remaining||close(claim.quantity,s.remaining)),'Quantity would exceed this step’s planned quantity. Reject and resubmit a corrected claim.');
  if(i>0){const available=sm.steps[i-1].accepted-s.accepted;must(claim.quantity<=available||close(claim.quantity,available),'This step cannot earn credit ahead of the previous step’s accepted quantity. Review previous work first.');}
 }
 return {...claim,[statusField]:decision,[field+'Review']:{by:text(who),date,reason:text(reason)}};
}
