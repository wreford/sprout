import {context,makeClaim,summary} from '../host/quantity-progress-model.js';
import {projection} from './stock-model.js';
import {CAMP_MODEL} from './camp-scene-model.js';
// The report supports a pending installation claim. It cannot approve credit,
// update the official activity or authorize work.
export function installationBalance(db,pkg){
 const measure=(db['progress-measures']||[]).find(m=>m.project===CAMP_MODEL&&m.package===pkg);
 if(!measure||!measure.steps?.length||!(measure.planned>0))return null;
 const step=summary(measure,db['progress-claims']||[]).steps[0];
 return {measure,step,remaining:Math.max(0,Math.round((measure.planned-step.accepted-step.pending)*1e6)/1e6)};
}
export function newInstallClaim(db,report,pkg,input,id,who){
 const balance=installationBalance(db,pkg);if(!balance)throw Error('No linked installation measure.');
 const qty=Number(input.quantity);if(!Number.isFinite(qty)||qty<=0||qty>balance.remaining+1e-8)throw Error('Enter an additional quantity within the unsubmitted balance ('+balance.remaining+' '+balance.measure.unit+').');
 if(['module','unit','assembly','set','room','bed'].includes(balance.measure.unit)&&!Number.isInteger(qty))throw Error('Enter a whole installation quantity.');
 const ctx=context({...db,'field-reports':[...(db['field-reports']||[]),report]},CAMP_MODEL);
 return makeClaim(ctx,balance.measure,{step:balance.step.id,date:input.date,quantity:qty,report:report.id,note:report.notes},id,who);
}
export function materialFacts(r){const q=projection(r);return q.invalid?{valid:false}:{valid:true,ordered:Number(r.ordered),received:Number(r.received),issued:Number(r.issued),held:q.amounts['Inspection hold'],installed:q.amounts.Installed,unit:r.unit};}
// Derive a point from an explicit model link, never fabricate GPS.
export function locatedReports(reports,rows){const by=new Map(rows.map(r=>[r.id,r]));return reports.map(r=>{if(r.point)return r;const part=by.get(r.about?.find(x=>x.model===CAMP_MODEL)?.element),b=part?.box;if(!Array.isArray(b)||b.length!==6||!b.every(Number.isFinite))return r;return {...r,point:[(b[0]+b[1])/2,(b[2]+b[3])/2],elevation:b[5]+2,position:'Selected model part (not GPS)',accuracy:null}})}

// A real, traceable starting point for the fictional example. Do not invent
// completion or infer authorization from a delivery. Omit the shortcut if its
// source package or lot is missing from the active project's records.
export function featuredDelivery(db){
 const packageId='lc-iwp-housing-A-01', own=r=>r.project===CAMP_MODEL;
 const pkg=(db.wbs||[]).find(r=>own(r)&&r.id===packageId&&r.type==='IWP');
 const lot=(db.inventory||[]).find(r=>own(r)&&r.wbs===packageId);
 if(!pkg||!lot)return null;
 const facts=materialFacts(lot);
 if(!facts.valid||!Number.isFinite(Number(pkg.completedQuantity)))return null;
 return {package:pkg,received:facts.received,reported:Number(pkg.completedQuantity),held:facts.held,unit:facts.unit};
}
