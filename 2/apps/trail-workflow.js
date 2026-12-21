// Cedar Creek local demonstration events. All transitions derive from the
// canonical snapshot and return one immutable write set; no independent
// counters, implicit approvals, or automatic material receipts.
const prefix='cedar-trail-', id=(...p)=>prefix+p.join('-');
export const dateISO=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
export const linked=r=>String(r?.links||'').split(',').map(x=>x.trim()).filter(Boolean);
export const find=(d,k,i)=>(d[k]||[]).find(x=>x.id===i);
const closed=r=>['Closed','Complete','Done','Reviewed'].includes(r?.status);
export function currentDate(d){
 const dates=[d.projects?.[0]?.start||'2027-05-03','2027-05-14',...(d.activities||[]).flatMap(a=>[a['actual-start'],a['actual-finish']]),...(d.requirements||[]).map(r=>r.reviewed?.slice(0,10)),...(d.actions||[]).map(r=>r.completed?.slice(0,10)),...(d.inventory||[]).flatMap(r=>[r.receivedOn,r.issuedOn]),...(d['field-reports']||[]).map(r=>r.at?.slice(0,10))];
 // Legacy captures have real clocks before the fictional project; do not
 // move the example date backwards or infer progress from observations.
 return dates.filter(dateISO).sort().at(-1);
}
export function materialFor(a){
 const rules={
  [id('act','east-place')]:{id:id('mat','supports'),issue:1,previous:1},
  [id('act','delivery')]:{id:id('mat','bridge'),receive:1},
  [id('act','install')]:{id:id('mat','bridge'),issue:1,previous:0}
 };
 return rules[a.id];
}
export function taskBlockers(d,a){
 const out=[],visited=new Set(),stack=new Set([a.id]),actBy=new Map((d.activities||[]).map(r=>[r.id,r])),dependencies=r=>String(r.after||'').split(',').map(x=>x.trim()).filter(Boolean);
 function visit(pre){if(stack.has(pre)){out.push({kind:'error',label:'Invalid task dependency cycle: '+pre});return}if(visited.has(pre))return;visited.add(pre);const row=actBy.get(pre);if(!row){out.push({kind:'error',label:'Missing task dependency: '+pre});return}if(!(Number(row.pct)>=100))out.push({kind:'activities',id:row.id,label:'Waiting for '+row.name});stack.add(pre);for(const id of dependencies(row))visit(id);stack.delete(pre)}
 for(const id of dependencies(a))visit(id);
 for(const r of d.requirements||[])if(r.status!=='Reviewed'&&linked(r).includes(a.id))out.push({kind:'requirements',id:r.id,label:'Review check: '+r.title});
 for(const r of d.actions||[])if(!closed(r)&&linked(r).includes(a.id)&&!linked(r).some(x=>find(d,'requirements',x)))out.push({kind:'actions',id:r.id,label:'Open action: '+r.title});
 const need=materialFor(a),m=need&&find(d,'inventory',need.id);
 if(need&&(!m||need.receive&&Number(m.received)<need.receive||need.issue&&Number(m.received)<(need.previous||0)+need.issue))out.push({kind:'inventory',id:need.id,label:'Material not yet received: '+(m?.title||need.id)});
 return out;
}
function validateDate(day,min){if(!dateISO(day)||day<min)throw Error('Choose a work date on or after '+min+'.')}
function row(kind,record){return [kind,record.id,record]}
export function completeTask(d,id0,day){
 const a=find(d,'activities',id0);if(!a)throw Error('Task no longer exists.');if(a.pct>=100)return [];
 const block=taskBlockers(d,a)[0];if(block)throw Error(block.label);
 const prev=String(a.after||'').split(',').map(x=>find(d,'activities',x.trim())).filter(Boolean);
 const need=materialFor(a),m=need&&find(d,'inventory',need.id);
 validateDate(day,[d.projects[0].start,a['actual-start'],...prev.map(x=>x['actual-finish']),...(d.requirements||[]).filter(r=>linked(r).includes(a.id)).map(r=>r.reviewed),...(d.actions||[]).filter(r=>linked(r).includes(a.id)).map(r=>r.completed),m?.receivedOn].filter(dateISO).sort().at(-1));
 const newTask={...a,pct:100,status:'Done','actual-start':a['actual-start']||day,'actual-finish':day},writes=[row('activities',newTask)],w=find(d,'wbs',a.wbs);
 if(w){const tasks=(d.activities||[]).filter(t=>t.wbs===w.id).map(t=>t.id===a.id?newTask:t),all=tasks.every(t=>t.pct>=100);writes.push(row('wbs',{...w,status:all?'Complete':'In progress',pct:Math.round(tasks.reduce((n,t)=>n+Number(t.pct||0),0)/tasks.length)}))}
 if(need?.issue&&m){const issued=Math.max(Number(m.issued)||0,(need.previous||0)+need.issue);writes.push(row('inventory',{...m,issued,issuedOn:day,status:issued>=m.received?'Issued':'Partly issued'}))}
 for(const ms of d.milestones||[])if(ms.activity===a.id)writes.push(row('milestones',{...ms,done:true,actual:day}));
 return writes;
}
export function reviewDocument(d,id0,day){
 const r=find(d,'requirements',id0);if(!r)throw Error('Check no longer exists.');if(r.status==='Reviewed')return [];
 validateDate(day,d.projects[0].start);
 const writes=[row('requirements',{...r,status:'Reviewed',have:'Local demonstration document review recorded; not engineering approval',reviewed:day})];
 for(const a of d.actions||[])if(!closed(a)&&linked(a).includes(r.id))writes.push(row('actions',{...a,status:'Done',completed:day}));
 return writes;
}
export function resolveAction(d,id0,day){
 const a=find(d,'actions',id0);if(!a)throw Error('Action no longer exists.');if(closed(a))return [];
 const r=linked(a).map(x=>find(d,'requirements',x)).find(Boolean);if(r&&r.status!=='Reviewed')throw Error('Review the linked check first.');
 validateDate(day,r?.reviewed||d.projects[0].start);return [row('actions',{...a,status:'Done',completed:day})];
}
export function receiveMaterial(d,id0,day){
 const m=find(d,'inventory',id0);if(!m)throw Error('Material no longer exists.');if(Number(m.received)>=Number(m.ordered))return [];
 const action=(d.actions||[]).find(r=>linked(r).includes(m.id)&&!closed(r));if(action)throw Error('Complete the delivery coordination action first.');validateDate(day,[d.projects[0].start,...(d.actions||[]).filter(r=>linked(r).includes(m.id)).map(r=>r.completed)].filter(dateISO).sort().at(-1));
 return [row('inventory',{...m,received:Number(m.ordered),receivedOn:day,status:'Received'})];
}
