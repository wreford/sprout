import assert from "node:assert/strict";
import { handoff, reportText, sourceHref, validDay } from "../2/apps/handoff-model.js";
import { seedRows, PROJECT } from "../2/demo/demo.js";
import { TODAY } from "../2/demo/data.js";

const rows=seedRows({},{detail:false}), data={};
for(const [kind,id,r] of rows)(data[kind]??=[]).push(r);
data.sources=rows.map(([kind,id,r])=>({kind,id,title:r.title||r.name||id}));
const lens={project:PROJECT,day:TODAY};
const m=handoff(data,lens);
assert(m.open.length>0);
assert(m.done.length>0);
assert(m.overdue.every(r=>r.due<TODAY));
const a=m.open.find(r=>r.source?.kind==="meetings");
assert(a?.id);
assert.equal(sourceHref("meetings",a.from),"minutes.html?show="+encodeURIComponent(a.from));
assert.equal(sourceHref("field-reports","obs-test"),"pulse.html?show=obs-test");
assert.equal(sourceHref("daily","daily-2027-04-19-r0"),"atlas.html#rec=daily/daily-2027-04-19-r0");
const changed={...data,actions:data.actions.map(r=>r.id===a.id?{...r,status:"Done"}:r)};
const selected=handoff(changed,{...lens,meeting:a.from});
assert(!selected.open.some(r=>r.id===a.id));
assert(selected.done.some(r=>r.id===a.id));
assert(selected.actions.every(r=>r.from===a.from));
assert(reportText(selected,"Harbour Island","Inspect at 7.").includes(a.id));
assert(reportText(selected,"Harbour Island","Inspect at 7.").includes(a.from));
assert(reportText(selected,"Harbour Island","Inspect at 7.").includes("NEXT SHIFT NOTE — MANUAL"));
assert(reportText(selected,"Harbour Island").includes("completion date not established"));
assert(handoff(data,{...lens,query:a.owner}).actions.some(r=>r.id===a.id));
assert.equal(handoff(data,{project:"missing",day:TODAY}).actions.length,0);
const extra={...data,daily:[
 {id:"daily-v0",project:PROJECT,number:"d",date:TODAY,rev:0,status:"submitted",work:"original"},
 {id:"daily-v1",project:PROJECT,number:"d",date:TODAY,rev:1,status:"draft",work:"correction"},
 {id:"another",project:"not-this",number:"d",date:TODAY,rev:2,status:"draft"},
 {id:"yesterday",project:PROJECT,number:"d2",date:"2027-04-18",rev:0,status:"draft"}
],actions:[...data.actions,{id:"action-undated",project:PROJECT,title:"Review",status:"Open"},{id:"action-unknown",project:PROJECT,title:"Unknown",status:"Other"}]};
const out=handoff(extra,lens);
assert.deepEqual(out.daily.map(r=>r.id),["daily-v1"]);
assert(out.undated.some(r=>r.id==="action-undated"));
assert(out.other.some(r=>r.id==="action-unknown"));
assert(reportText(out,"Harbour Island").includes("correction"));
assert.equal(validDay("2027-02-31"),false);
assert.throws(()=>handoff(data,{...lens,day:"bad"}));
console.log("Shift handoff: actual Harbour Island action/source/status, project/search/meeting filters, due lens, latest daily correction and manual draft note verified.");
