import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { value,columnsFor,normalizeState,filtered,ordered,pivot,csvCell,csv,sqlFor } from "../2/apps/core-workbench-model.js";
import { createWorkbench } from "../2/apps/core-workbench.js";

const data=[
 {kind:"actions",id:"a1",r:{project:"p1",title:"Inspect crane",status:"open",owner:"Sam",due:"2027-04-20",cost:12,"tax rate":0.08}},
 {kind:"rfis",id:"a1",r:{project:"p1",name:"Crane question",status:"closed",owner:"Ana",cost:2}},
 {kind:"opportunities",id:"o1",r:{project:"p2",summary:"Bid candidate",stage:"won",owner:"Sam",cost:-5,priority:true}},
 {kind:"actions",id:"a2",r:{project:"p1",title:"O'Brien inspection",status:"",stage:"pending",owner:"",cost:10}},
 {kind:"projects",id:"p1",r:{title:"Harbour Island"}},
 {kind:"lessons",id:"L1",r:{name:"=cmd",notes:"<not HTML>",risk:1}},
 {kind:"projects",id:"p2",r:{title:"Other project"}}
];
const columns=columnsFor(data), ids=columns.map(c=>c.id), labels=new Map(columns.map(c=>[c.id,c.label]));
const config=x=>normalizeState(x,ids);
const cases=[
 [{project:"p1",kind:"actions",q:"inspection",field:"field:cost",contains:"10",columns:["id","title","field:cost"],sort:"field:cost"},["actions/a2"]],
 [{project:"p1",status:"v:open"},["actions/a1"]],
 [{owner:"@unset",project:"@shared"},["lessons/L1"]],
 [{kind:"opportunities",status:"v:won",field:"field:priority",contains:"TRUE"},["opportunities/o1"]],
 [{q:"O'Brien"},["actions/a2"]],
 [{q:"' OR 1=1; drop table records --"},[]],
 [{field:"field:tax rate",contains:"0.08"},["actions/a1"]]
];
const db=new DatabaseSync(":memory:");
db.exec("create table records(kind text,id text,pos integer,data text,primary key(kind,id))");
const insert=db.prepare("insert into records values(?,?,?,?)");
data.forEach((x,i)=>insert.run(x.kind,x.id,i,JSON.stringify(x.r)));
db.exec("pragma query_only=1");
for(const [s,expected] of cases){
 const state=config(s);
 const actual=filtered(data,state).map(x=>x.kind+"/"+x.id);
 assert.deepEqual(actual.sort(),expected.sort());
 const got=db.prepare(sqlFor(state)).all().map(x=>x.kind+"/"+x.id);
 assert.deepEqual(got.sort(),expected.sort());
}
assert.equal(db.prepare("select count(*) n from records").get().n,data.length);
assert.equal(value(data[2],"status"),"won");
assert.equal(value(data[4],"project"),"p1");
assert.deepEqual(ordered(data,config({sort:"field:cost"})).slice(0,4).map(x=>value(x,"field:cost")),[-5,2,10,12]);
const moneySort=config({sort:"field:cost"});
assert.deepEqual(db.prepare(sqlFor(moneySort)).all().slice(0,4).map(x=>x.id),ordered(data,moneySort).slice(0,4).map(x=>x.id));
const p=pivot(data);assert.equal(p.rows.reduce((n,r)=>n+r.total,0),data.length);
assert.equal(csvCell("=1+1"),"'=1+1");
assert.equal(csvCell(" \t=1+1"),"' \t=1+1");
assert.equal(csvCell(-5),"-5");
assert.equal(csvCell('a,"b'),'"a,""b"');
assert.match(csv([data[5]],["id","title"],labels),/'=cmd/);

// The same renderer the Atlas route imports: sheet, board, pivot, drill-down, source IDs.
const root={innerHTML:"",querySelectorAll:()=>[],querySelector:()=>null};
let scope;
const wb=createWorkbench(root,{ nameOf:k=>k,projectName:x=>value(x,"project"),ownerOf:k=>({label:k}),ownerURL:(k,id,project)=>project==="p1"?k+".html?show="+id:"",projectSelected:p=>scope=p });
wb.enter("","p1");
let shown=wb.render(data);
assert.equal(shown.length,4);
assert.equal(scope,"p1");
assert.match(root.innerHTML,/\?project=p1#rec=actions\/a1/);
assert.match(root.innerHTML,/cw-sheet/);
assert.match(root.innerHTML,/#rec=actions\/a1/);
assert.match(root.innerHTML,/actions.html\?show=a1/);
const click=dataset=>wb.click({target:{closest:()=>({dataset})}});
click({cwMode:"board"});assert.match(root.innerHTML,/cw-board/);assert.match(root.innerHTML,/cw-lane/);
click({cwMode:"pivot"});assert.match(root.innerHTML,/cw-pivot/);
click({cwPivotKind:"actions",cwPivotStatus:"v:open"});assert.match(root.innerHTML,/1 matching records/);assert.match(root.innerHTML,/cw-sheet/);
wb.leave();wb.enter("","p1",true);assert.equal(wb.render(data).length,1);
db.close();
console.log("CORE Workbench: SQLite / JavaScript filter parity, sort, pivot, safe CSV and sheet / board / drill-down passed.");
