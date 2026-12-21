// STOCK uses inventory as the single quantity/custody source. A reference-only
// detail never represents a second physical lot. A portion is a divisible lot
// balance at a specific stage. SQLite's existing changes log audits each update.
export const STAGES=['Received','Inspection hold','Released','Stored','Allocated','Issued','Installed'];
const OUT=new Set(['Issued','Installed']), ACTIVE=new Set(STAGES.filter(s=>!OUT.has(s))), Q=1e-6;
const qty=n=>typeof n==='number'||typeof n==='string'&&n.trim()!==''?Number(n):NaN;
const sum=(rs,f)=>Math.round(rs.reduce((n,r)=>n+f(r),0)*1e6)/1e6;
const rounded=n=>Math.round(n*1e6)/1e6;
const text=x=>String(x??'').trim();
const needed=(v,label,max=180)=>{const s=text(v);if(!s||s.length>max)throw Error(label+' is required (maximum '+max+' characters).');return s};
export const physical=r=>!r.detailReference&&r.unit!=='reference only'&&r.status!=='Parent reference';
const expected=r=>({ordered:qty(r.ordered),received:qty(r.received),issued:qty(r.issued),status:text(r.status),unit:text(r.unit),location:text(r.location),po:text(r.po)});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const byKind=(db,k,project)=> (db[k]||[]).filter(r=>r.project===project);
const refs=r=>Array.isArray(r.links)?r.links.map(String):text(r.links).split(/[,;]/).map(s=>s.trim()).filter(Boolean);
export const packages=(db,project)=>byKind(db,'wbs',project).filter(p=>['CWP','IWP'].includes(p.type)&&!/^complete[d]?$/i.test(p.status||''));
const knownPackage=(db,project,id)=>packages(db,project).find(p=>p.id===id);
export const componentOptions=(db,project,packageId)=>{
 const wbs=new Map(byKind(db,'wbs',project).map(p=>[p.id,p]));
 const under=id=>{const seen=new Set();while(id&&!seen.has(id)){if(id===packageId)return true;seen.add(id);id=wbs.get(id)?.parent}return false};
 return byKind(db,'components',project).filter(c=>under(c.wbs));
};
export function projection(r){
 const raw=expected(r), tracked=r.stock?.version===1, portions=tracked&&Array.isArray(r.stock.portions)?r.stock.portions.filter(p=>p&&typeof p==='object'):[];
 const invalidPhysical=!physical(r)||![raw.ordered,raw.received,raw.issued].every(n=>Number.isFinite(n)&&n>=0)||raw.issued>raw.received+Q||raw.received>raw.ordered+Q;
 const invalidState=!!r.stock&&(!tracked||!Array.isArray(r.stock.portions)||portions.length!==r.stock.portions.length||!same(r.stock.expected,raw)||portions.some(p=>!STAGES.includes(p.state)||!Number.isFinite(p.qty)||p.qty<=0)||new Set(portions.map(p=>p.id)).size!==portions.length);
 const trackedIn=sum(portions,p=>OUT.has(p.state)?0:p.qty), trackedOut=sum(portions,p=>OUT.has(p.state)?p.qty:0);
 const unassessed=rounded(raw.received-raw.issued-trackedIn), legacyIssued=rounded(raw.issued-trackedOut);
 const invalid=invalidPhysical||invalidState||unassessed<-Q||legacyIssued<-Q;
 const amounts=Object.fromEntries(STAGES.map(s=>[s,sum(portions,p=>p.state===s?p.qty:0)]));
 const outstanding=Math.max(0,rounded(raw.ordered-raw.received));
 return {row:r,invalid,reference:!physical(r),tracked,portions,amounts,outstanding,unassessed:Math.max(0,unassessed),legacyIssued:Math.max(0,legacyIssued),
   onHand:Math.max(0,rounded(raw.received-raw.issued)),attention:invalid||outstanding>Q||unassessed>Q||amounts.Received>Q||amounts['Inspection hold']>Q||['On hold','Late','Not ordered'].includes(raw.status)};
}
export function actionsFor(p){return ({Received:['Release','Hold'],'Inspection hold':['Release'],Released:['Store','Hold'],Stored:['Allocate','Hold'],Allocated:['Issue','Hold','Unallocate'],Issued:['Install'],Installed:[]})[p.state]||[]}
const ALLOWED=new Set(['Receive','Reconcile','Release','Hold','Store','Allocate','Issue','Install','Unallocate']);
const NEXT={Release:'Released',Hold:'Inspection hold',Store:'Stored',Allocate:'Allocated',Issue:'Issued',Install:'Installed',Unallocate:'Stored'};
function addLinks(r,ids){return [...new Set([...refs(r),...ids.filter(Boolean)])].join(', ')}
function statusFor(r,stock){
 const onHand=sum(stock.portions,q=>ACTIVE.has(q.state)?q.qty:0);
 const unassessed=rounded(qty(r.received)-qty(r.issued)-onHand);
 if(stock.externalHold||unassessed>Q||stock.portions.some(q=>q.state==='Received'||q.state==='Inspection hold'))return 'On hold';
 if(qty(r.issued)>=qty(r.ordered)-Q&&qty(r.ordered)>0)return 'Issued';
 if(qty(r.issued)>Q)return 'Partly issued';
 if(qty(r.received)>=qty(r.ordered)-Q&&qty(r.ordered)>0)return 'Received';
 if(r.status==='Late')return 'Late';
 if(qty(r.ordered)<=Q)return 'Not ordered';
 return qty(r.received)>Q?'In transit':'On order';
}
function locationsFor(row,stock){
 const held=stock.portions.filter(p=>ACTIVE.has(p.state)),locs=[...new Set(held.map(p=>p.location).filter(Boolean))];
 const unassessed=rounded(qty(row.received)-qty(row.issued)-sum(held,p=>p.qty));
 if(unassessed>Q&&stock.legacyLocation)locs.push(stock.legacyLocation);
 const unique=[...new Set(locs)];return unique.length===1?unique[0]:unique.length>1?'Multiple locations · see STOCK':row.location||'';
}
export function transition(row,input,db,who,at=new Date().toISOString()){
 const prev=projection(row),action=input.action, amount=qty(input.quantity), project=row.project;
 if(prev.invalid)throw Error(prev.reference?'Reference only: open the physical parent material.':'Canonical inventory changed or has invalid balances. Review the source before moving stock.');
 if(!ALLOWED.has(action)||!Number.isFinite(amount)||amount<=0||Math.abs(rounded(amount)-amount)>Q/2)throw Error('Enter a positive quantity (up to six decimal places).');
 const evidence=needed(input.evidence,'Document / inspection / handoff reference',400);const actor=needed(who,'Named operator',80);
 const stock=row.stock?structuredClone(row.stock):{version:1,legacyLocation:text(row.location),externalHold:row.status==='On hold',portions:[]};
 const next={...row};const old=stock.portions.find(p=>p.id===input.portion);
 const id=needed(input.newId,'Portion ID');if(stock.portions.some(p=>p.id===id))throw Error('Duplicate portion ID.');
 let move;
 if(action==='Receive'||action==='Reconcile'){
  const max=action==='Receive'?prev.outstanding:prev.unassessed;
  if(amount>max+Q)throw Error('Quantity exceeds '+(action==='Receive'?'outstanding order':'unassessed on-hand balance')+'.');
  move={id,lot:needed(input.lot,'Lot / receipt reference'),qty:rounded(amount),state:'Received',location:needed(input.location,'Actual location'),owner:needed(input.owner,'Material owner'),custodian:needed(input.custodian,'Current custodian'),packageId:'',componentId:''};
  if(action==='Receive')next.received=rounded(qty(row.received)+amount);
 }else{
  if(!old||!actionsFor(old).includes(action)||amount>old.qty+Q)throw Error('That portion or quantity is no longer available for this action.');
  move={...old,id,qty:rounded(amount),state:NEXT[action]};
  if(action==='Store')move.location=needed(input.location,'Actual storage location');
  if(action==='Release')move.inspection=needed(input.inspection,'Acceptance authority / inspector');
  if(action==='Allocate'){
   const p=knownPackage(db,project,input.packageId);if(!p)throw Error('Select an existing unfinished IWP or CWP in this project.');
   move.packageId=p.id;move.componentId='';
  }
  if(action==='Unallocate'){move.packageId='';move.componentId=''}
  if(action==='Issue'){
   if(!knownPackage(db,project,old.packageId))throw Error('The allocation no longer points to an unfinished CWP/IWP. Review before issuing.');
   move.custodian=needed(input.custodian,'Receiving person / crew');move.location=needed(input.location,'Issue destination');next.issued=rounded(qty(row.issued)+amount);
  }
  if(action==='Install'){
   const p=byKind(db,'wbs',project).find(x=>x.id===old.packageId);if(!p)throw Error('The work package is missing.');
   move.location=needed(input.location,'Installed location');
   if(input.componentId&&!componentOptions(db,project,old.packageId).some(c=>c.id===input.componentId))throw Error('The selected component is not in this package.');
   move.componentId=text(input.componentId);
  }
  const remaining=rounded(old.qty-amount);stock.portions=stock.portions.filter(p=>p.id!==old.id);if(remaining>Q/2)stock.portions.push({...old,qty:remaining});
 }
 if(input.locationId){
  const loc=byKind(db,'laydown',project).find(l=>l.id===input.locationId);if(!loc)throw Error('The mapped storage location is no longer in this project.');
  move.locationId=loc.id;
 }else if(['Receive','Reconcile','Store','Issue','Install'].includes(action))move.locationId='';
 stock.portions.push({...move,evidence,by:actor,updated:at});
 next.links=addLinks(row,[move.packageId,move.componentId,move.locationId]);
 next.location=locationsFor(next,stock);
 next.status=statusFor(next,stock);
 stock.expected=expected(next);next.stock=stock;
 if(projection(next).invalid)throw Error('Stock balance did not reconcile. Nothing was saved.');
 return next;
}
export function order(db,project,input){
 const po=byKind(db,'commitments',project).find(r=>r.id===input.po);
 if(!po||!['Committed','Complete','Issued','In progress','Invoiced','Closed','Paid','Approved'].includes(po.status))throw Error('Select an existing committed purchase or subcontract.');
 const ordered=qty(input.quantity);if(!Number.isFinite(ordered)||ordered<=0||Math.abs(rounded(ordered)-ordered)>Q/2)throw Error('Enter a positive ordered quantity.');
 const id=needed(input.id,'Material ID');if((db.inventory||[]).some(r=>r.id===id))throw Error('Duplicate material ID.');
 const p=input.packageId?knownPackage(db,project,input.packageId):null;if(input.packageId&&!p)throw Error('Select an existing unfinished package.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(input.need)||Number.isNaN(Date.parse(input.need)))throw Error('Enter the needed-on-site date.');
 return {id,project,title:needed(input.title,'Material name'),unit:needed(input.unit,'Quantity unit',25),ordered:rounded(ordered),received:0,issued:0,po:po.id,location:'',need:input.need,status:'On order',links:addLinks({},[po.id,p?.id])};
}
export function connections(row,db){
 const project=row.project, linked=new Set(refs(row));if(row.po)linked.add(row.po);if(row.pwp)linked.add(row.pwp);
 const acts=byKind(db,'activities',project).filter(a=>linked.has(a.id));
 const wbs=byKind(db,'wbs',project), map=new Map(wbs.map(r=>[r.id,r]));
 for(const a of acts){let id=a.wbs,seen=new Set();while(id&&!seen.has(id)){seen.add(id);const r=map.get(id);if(!r)break;if(['IWP','CWP'].includes(r.type)){linked.add(id);break}id=r.parent}}
 return {po:byKind(db,'commitments',project).find(p=>p.id===row.po),activities:acts,packages:wbs.filter(p=>linked.has(p.id)&&['IWP','CWP'].includes(p.type)),references:(db.inventory||[]).filter(x=>x.parentRecord===row.id),components:byKind(db,'components',project).filter(c=>linked.has(c.id))};
}
