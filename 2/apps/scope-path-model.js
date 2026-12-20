// Transparent estimate mechanics. No source write and no invented takeoff quantities.
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
export const MS=86400000;
const num=x=>typeof x==='number'&&Number.isFinite(x)?x:null;
const moneySum=(rows,field)=>{const entries=rows.map(r=>num(r[field])).filter(x=>x!==null);return {amount:entries.length?entries.reduce((a,b)=>a+b,0):null,count:entries.length,total:rows.length}};
const dateEdge=(rows,key,which)=>{const dates=rows.map(r=>r[key]).filter(validDate).sort();return dates.length?(which==='first'?dates[0]:dates.at(-1)):null};
export function scopeModel(db,project,selected,planRows=null){
 const nodes=(db.wbs||[]).filter(r=>r.project===project||r.id===project), byId=new Map(nodes.map(r=>[r.id,r])), children=new Map();
 for(const r of nodes){const a=children.get(r.parent)||[];a.push(r);children.set(r.parent,a)}
 const node=byId.get(selected)||byId.get(project)||nodes.find(r=>!byId.has(r.parent))||nodes[0];
 const ids=new Set(), branch=[];function descend(r){if(!r||ids.has(r.id))return;ids.add(r.id);branch.push(r);for(const c of children.get(r.id)||[])descend(c)}descend(node);
 const memo=new Map();
 function roll(r,seen=new Set()){if(seen.has(r.id))return {amount:null,used:[]};if(memo.has(r.id))return memo.get(r.id);const next=new Set(seen).add(r.id),kids=(children.get(r.id)||[]).map(c=>roll(c,next)).filter(x=>x.amount!==null);const child=kids.reduce((s,x)=>s+x.amount,0),own=num(r.budget);const res=kids.length&&child!==0?{amount:child,used:kids.flatMap(x=>x.used)}:own!==null?{amount:own,used:[r.id]}:kids.length?{amount:child,used:kids.flatMap(x=>x.used)}:{amount:null,used:[]};memo.set(r.id,res);return res}
 const budget=node?roll(node):{amount:null,used:[]};
 const stored=(db.activities||[]).filter(r=>r.project===project&&ids.has(r.wbs));
 const planBy=new Map((planRows||[]).map(r=>[r.id,r]));
 const acts=stored.map(r=>{const p=planBy.get(r.id);return {...r,bstart:r.bstart||null,bfinish:r.bfinish||null,forecastStart:p?.start||r.start||null,forecastFinish:p?.finish||r.finish||null,calculated:!!(p&&validDate(p.start)&&validDate(p.finish)&&p.start<=p.finish)}}).sort((a,b)=>String(a.forecastStart||'z').localeCompare(String(b.forecastStart||'z'))||String(a.id).localeCompare(String(b.id)));
 const commits=(db.commitments||[]).filter(r=>r.project===project&&ids.has(r.wbs));
 const comps=(db.components||[]).filter(r=>r.project===project&&ids.has(r.wbs));
 const baselineStart=dateEdge(acts,'bstart','first'),baselineFinish=dateEdge(acts,'bfinish','last'),forecastStart=dateEdge(acts,'forecastStart','first'),forecastFinish=dateEdge(acts,'forecastFinish','last');
 const variance=baselineFinish&&forecastFinish?Math.round((Date.parse(forecastFinish)-Date.parse(baselineFinish))/MS):null;
 const path=r=>{let result=[],seen=new Set();while(r&&!seen.has(r.id)){seen.add(r.id);result.unshift(r.name||r.id);r=byId.get(r.parent)}return result.join(' › ')};
 return {node,nodes,branch,ids,budget,acts,commits,comps,committed:moneySum(commits,'value'),invoiced:moneySum(commits,'invoiced'),modelCost:moneySum(comps,'cost'),baselineStart,baselineFinish,forecastStart,forecastFinish,variance,baselineComplete:acts.length>0&&acts.every(a=>validDate(a.bstart)&&validDate(a.bfinish)&&a.bstart<=a.bfinish),forecastComplete:acts.length>0&&acts.every(a=>validDate(a.forecastStart)&&validDate(a.forecastFinish)&&a.forecastStart<=a.forecastFinish),fullPlan:acts.length>0&&acts.every(a=>a.calculated),paths:Object.fromEntries(nodes.map(r=>[r.id,path(r)]))};
}
export function priceLine(line){
 const quantity=line.quantity===''||line.quantity==null?null:Number(line.quantity),rate=line.rate===''||line.rate==null?null:Number(line.rate);
 const allowance=line.allowance===''||line.allowance==null?0:Number(line.allowance);
 let error=!String(line.description||'').trim()?'Description required':!String(line.unit||'').trim()?'Unit required':quantity===null||!Number.isFinite(quantity)||quantity<=0?'Positive quantity required':rate===null||!Number.isFinite(rate)||rate<0?'Nonnegative rate required':!Number.isFinite(allowance)||allowance<0||allowance>100?'Allowance must be 0–100%':null;
 const cents=x=>Math.round((x+Number.EPSILON)*100)/100;
 const base=error?null:cents(quantity*rate), total=base===null?null:cents(base*(1+allowance/100));
 if(total!==null&&(!Number.isFinite(total)||!Number.isSafeInteger(Math.round(total*100))))error='Amount out of range';
 return {quantity,rate,allowance,base:error?null:base,total:error?null:total,error};
}
export function monthlyPhase(lines,acts,mode='forecast'){
 const byId=new Map(acts.map(a=>[a.id,a])), buckets=new Map();let phased=0,unphased=0,unpriced=0,refused=0;
 for(const l of lines){const p=priceLine(l);if(p.error){unpriced++;continue}
  const a=byId.get(l.activity),start=a?.[mode==='baseline'?'bstart':'forecastStart'],finish=a?.[mode==='baseline'?'bfinish':'forecastFinish'];
  if(!validDate(start)||!validDate(finish)||finish<start){unphased+=p.total;continue}
  let x=Date.parse(start),end=Date.parse(finish),days=(end-x)/MS+1;if(days>366*100){unphased+=p.total;refused++;continue}
  let allocated=0,elapsed=0,totalCents=Math.round(p.total*100);
  while(x<=end){const d=new Date(x),month=d.toISOString().slice(0,7),next=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1),n=(Math.min(end+MS,next)-x)/MS;elapsed+=n;const target=elapsed===days?totalCents:Math.round(totalCents*elapsed/days),v=target-allocated;buckets.set(month,(buckets.get(month)||0)+v);allocated=target;x+=n*MS}
  phased+=p.total;
 }
 return {months:[...buckets].sort((a,b)=>a[0].localeCompare(b[0])).map(([k,v])=>[k,v/100]),phased,unphased,unpriced,refused};
}
export function csv(rows){return rows.map(row=>row.map(v=>{let s=String(v??'');if(typeof v!=='number'&&/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n')}
