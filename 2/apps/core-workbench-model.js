import {compareCanadianNumber} from '../host/collation.js';
import {csvCell} from '../host/csv.js';
export {csvCell};
// CORE cross-register workbench: real records, not a second editable store.
// The owning app is responsible for all changes and its change log.
export const BASE_COLUMNS = [
  {id:"kind",label:"Record type"},{id:"id",label:"ID"},{id:"title",label:"Title"},
  {id:"project",label:"Project ID"},{id:"status",label:"Status / stage"},
  {id:"owner",label:"Owner"},{id:"due",label:"Due (stored)"}
];
export const DEFAULT_COLUMNS = BASE_COLUMNS.map(c=>c.id);
export const GROUPS = ["status","owner","kind"];
const string = v => v == null ? "" : typeof v==="object" ? JSON.stringify(v) : String(v);
const scalar = v => v == null || typeof v==="object" ? "" : String(v);
export const asciiLower = s => String(s).replace(/[A-Z]/g,c=>c.toLowerCase());
export function value(x,col) {
  const r=x.r || {};
  if(col==="kind") return x.kind;
  if(col==="id") return x.id;
  if(col==="title") return scalar(r.title)||scalar(r.name)||scalar(r.summary)||x.id;
  if(col==="project") return x.kind==="projects"?x.id:scalar(r.project);
  if(col==="status") return scalar(r.status)||scalar(r.stage);
  if(col==="owner") return scalar(r.owner);
  if(col==="due") return scalar(r.due);
  if(col.startsWith("field:")) return Object.hasOwn(r,col.slice(6))?r[col.slice(6)]:null;
  return null;
}
export function columnsFor(records) {
  const names=new Set();
  for(const x of records) for(const k of Object.keys(x.r||{})) if(k!=="log" && k.length<=100) names.add(k);
  return [...BASE_COLUMNS,...[...names].sort().map(k=>({id:"field:"+k,label:k+" (field)"}))];
}
export function normalizeState(input={}, allCols=DEFAULT_COLUMNS) {
  const valid=new Set(allCols), s=input&&typeof input==="object"?input:{};
  const str=k=>typeof s[k]==="string"?s[k].slice(0,300):"";
  const cols=Array.isArray(s.columns)?[...new Set(s.columns.filter(c=>typeof c==="string"&&valid.has(c)))]:DEFAULT_COLUMNS.slice();
  if(!cols.includes("id")) cols.unshift("id");
  return { project:str("project"),kind:str("kind"),status:str("status"),owner:str("owner"),q:str("q"),
    field:valid.has(s.field)?s.field:"",contains:str("contains"),
    mode:["sheet","board","pivot"].includes(s.mode)?s.mode:"sheet",group:GROUPS.includes(s.group)?s.group:"status",
    columns:cols,sort:valid.has(s.sort)?s.sort:"title",desc:s.desc===true };
}
const searchable=["kind","id","title","project","status","owner"];
const exact=(actual,choice)=>!choice||(choice==="@unset"?actual==="":choice.startsWith("v:")&&actual===choice.slice(2));
export function filtered(records,s) {
  const terms=asciiLower(s.q).trim().split(/\s+/).filter(Boolean);
  const extra=asciiLower(s.contains);
  return records.filter(x=>
    (!s.project || (s.project==="@shared"?!value(x,"project"):value(x,"project")===s.project)) &&
    (!s.kind || x.kind===s.kind) &&
    exact(value(x,"status"),s.status) && exact(value(x,"owner"),s.owner) &&
    terms.every(t=>searchable.some(c=>asciiLower(string(value(x,c))).includes(t))) &&
    (!s.field || !extra || asciiLower(string(value(x,s.field))).includes(extra))
  );
}
export function ordered(rows,s) {
  // A sort evaluates one normalized key per row. Repeating value extraction
  // and constructing numeric locale options in every comparison was O(n log n).
  const indexed=rows.map(x=>{const raw=value(x,s.sort),empty=raw==null||raw==="";return {x,raw,empty,key:empty?"":asciiLower(string(raw))}});
  indexed.sort((a,b)=>{
    if(a.empty!==b.empty)return a.empty?1:-1;
    const n=a.empty?0:typeof a.raw==="number"&&typeof b.raw==="number"?a.raw-b.raw:compareCanadianNumber(a.key,b.key);
    return (s.desc?-n:n)||a.x.kind.localeCompare(b.x.kind)||a.x.id.localeCompare(b.x.id);
  });
  return indexed.map(k=>k.x);
}
// The workbench receives a new immutable record-array snapshot on every
// database revision. Paging, view mode and column choices do not change the
// result set or ordering. Memoize that exact query, never mutate source records.
const queryKey=s=>JSON.stringify([s.project,s.kind,s.status,s.owner,s.q,s.field,s.contains,s.sort,s.desc]);
export function createRecordQuery(records){
 let key=null,result=[],baseKey=null,base=[];
 return {
  rows(s){const k=queryKey(s);if(k!==key){result=ordered(filtered(records,s),s);key=k}return result},
  base(s){const k=JSON.stringify([s.project,s.kind]);if(k!==baseKey){base=filtered(records,{...s,status:"",owner:"",q:"",field:"",contains:""});baseKey=k}return base}
 };
}
export function groups(rows,field) {
  const m=new Map();
  for(const x of rows){const k=string(value(x,field));if(!m.has(k))m.set(k,[]);m.get(k).push(x)}
  return [...m].sort(([a],[b])=>a===""?1:b===""?-1:compareCanadianNumber(a,b));
}
export function pivot(rows) {
  const states=groups(rows,"status").map(([k])=>k), kinds=groups(rows,"kind");
  return {states,rows:kinds.map(([kind,rs])=>{const m=new Map(groups(rs,"status").map(([k,x])=>[k,x.length]));return {kind,total:rs.length,counts:states.map(k=>m.get(k)||0)}})};
}
// CSV targets spreadsheet apps: text formula prefixes are quoted with an apostrophe.
// Numbers remain numbers; meaningful negatives typed as numeric are not changed.
export function csv(rows,columns,labels) {
  return [columns.map(c=>labels.get(c)||c),...rows.map(x=>columns.map(c=>value(x,c)))].map(r=>r.map(csvCell).join(",")).join("\r\n")+"\r\n";
}
const lit=s=>"'"+String(s).replace(/'/g,"''")+"'";
const qi=s=>'"'+String(s).replace(/"/g,'""')+'"';
const get=k=>"(select case type when 'true' then 'true' when 'false' then 'false' else value end from json_each(data) where key="+lit(k)+" limit 1)";
const scalarSQL=k=>"case when json_type(data,"+lit("$."+k)+") in ('text','integer','real','true','false') then coalesce(cast("+get(k)+" as text),'') else '' end";
const nonempty=k=>"nullif("+scalarSQL(k)+",'')";
const sqlVal=c=>{
  if(c==="kind"||c==="id")return c;
  if(c==="title")return "coalesce("+["title","name","summary"].map(nonempty).join(",")+",id)";
  if(c==="project")return "case when kind='projects' then id else "+scalarSQL("project")+" end";
  if(c==="status")return "coalesce("+nonempty("status")+","+nonempty("stage")+",'')";
  if(c==="owner"||c==="due")return scalarSQL(c);
  if(c.startsWith("field:"))return get(c.slice(6));
  throw Error("Unknown SQL column");
};
export function sqlFor(s) {
  const tests=["1=1"];
  if(s.project)tests.push("project = "+lit(s.project==="@shared"?"":s.project));
  if(s.kind)tests.push("kind = "+lit(s.kind));
  for(const c of ["status","owner"]) if(s[c])tests.push(qi(c)+" = "+lit(s[c]==="@unset"?"":s[c].slice(2)));
  const contains=(c,t)=>"instr(lower(coalesce(cast("+qi(c)+" as text),'')),"+lit(asciiLower(t))+") > 0";
  for(const t of s.q.trim().split(/\s+/).filter(Boolean))tests.push("("+searchable.map(c=>contains(c,t)).join(" or ")+")");
  if(s.field&&s.contains)tests.push(contains(s.field,s.contains));
  // Include kind and id even if hidden in the sheet, so SQLite links can open their owner.
  const cols=[...new Set(["kind","id",...s.columns])];
  const refs=[...new Set([...searchable,...cols,s.sort,s.field].filter(Boolean))];
  return "with core_rows as (select\n  "+refs.map(c=>sqlVal(c)+" as "+qi(c)).join(",\n  ")+"\nfrom records where kind <> 'meta')\nselect "+cols.map(qi).join(", ")+"\nfrom core_rows\nwhere "+tests.join("\n  and ")+"\norder by ("+qi(s.sort)+" is null or "+qi(s.sort)+" = ''), "+qi(s.sort)+" collate nocase"+(s.desc?" desc":" asc")+", kind, id";
}
