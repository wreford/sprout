// Deliberate, same-tab, single-use local Sprout snapshot. No project writes,
// model calls, raw photographs, personal task data or snapshot data in URLs.
import {program} from '../lab/app-creator-model.js';
import {SNAPSHOT_DATASETS,recordFields} from './project-cell-schema.js';
export const HANDOFF='taskiap.ide.project-snapshot.v1',HASH='#project-snapshot',MAX_ROWS=100,MAX_SOURCE=360000;
export const MARK='#taskiap-local-snapshot';
export const supportsKind=kind=>Object.hasOwn(SNAPSHOT_DATASETS,kind);
const primitive=x=>['string','boolean','number'].includes(typeof x)&&!(typeof x==='number'&&!Number.isFinite(x));
const q=s=>'"'+String(s??'').replace(/[\\"{}]/g,c=>'\\'+c).replace(/\r\n?/g,'\n').replace(/\n/g,'\\n')+'"';
function literal(v){
 if(typeof v==='boolean')return String(v);
 if(typeof v==='number'&&Number.isFinite(v))return v.toLocaleString('en-US',{useGrouping:false,maximumSignificantDigits:21});
 if(typeof v==='string'){if(/^data:/i.test(v)||v.length>16000)throw Error('A field is too large or contains inline media. Select fewer fields in CORE.');return q(v)}
 return 'none';
}
const validKey=k=>/^[a-zA-Z][a-zA-Z0-9-]*$/.test(k);
const cell=r=>'['+Object.entries(r).map(([k,v])=>{if(!validKey(k))throw Error('Unsupported snapshot field name.');return k+' : '+literal(v)}).join(', ')+']';
function validProject(id){return typeof id==='string'&&id.length<=240&&id.trim()&&id!=='ALL'&&id!=='@shared'}
function checkedRows(rows,{project,kind}){
 if(!supportsKind(kind)||!validProject(project))throw Error('Choose one project and an exposed construction record type.');
 if(!Array.isArray(rows)||!rows.length||rows.length>MAX_ROWS)throw Error('Select 1–'+MAX_ROWS+' project records.');
 const fields=new Set(recordFields(kind)),ids=new Set();
 return rows.map(r=>{
  if(r.project!==project||typeof r.id!=='string'||!r.id||ids.has(r.id))throw Error('Record identity or project scope changed.');
  ids.add(r.id);const v={id:r.id,'record-kind':kind,'record-project':project};
  for(const k of fields)if(k!=='id'&&primitive(r[k]))v[k]=r[k];
  return v;
 });
}
export function projectSnapshotSource(rows,{kind,project,label='',note='',total=rows.length,appCode=''}={}){
 const input=checkedRows(rows,{kind,project});
 // App Creator's generated function expects the same exposed fields; provenance is
 // additional and never edits its selected dataset. Callers may only pass generated code.
 const value=appCode?input.map(({['record-kind']:k,['record-project']:p,...r})=>r):input;
 const title=label||SNAPSHOT_DATASETS[kind].label;
 const summary=total===rows.length?rows.length+' selected cells':rows.length+' cells from '+total+' matching';
 const common=`${MARK} : true
#notice : "Local SQLite project snapshot: immutable input cells for this experiment. One explicit update per event. No preview effects write to project records. Embedded cells must not be shared externally."
#try : "Switch Rows / Summary: update returns a new view state, not a write or reactive cascade. Edit pure functions or input cells in the sandbox."
#source : ${q('TaskIAP · '+project+' · '+kind+' · '+note)}
title : ${q(title+' · local cells')}
kind : "app"
source-project : ${q(project)}
source-kind : ${q(kind)}
source-captured : ${q(new Date().toISOString())}
match-count : ${literal(total)}
input-records : [
${value.map(x=>'  '+cell(x)).join(',\n')}
]
`;
 const examples=appCode?`${appCode}\nresult : (app input-records)\nrecord-count : (input-records count)\npreview-count : (result count)\n`:`record-count : (input-records count)
-- Edit this filter or derive your own values from these cells.
only-status : [status | input-records keep [r | (r get "status" else "") = status]]
open-cells : only-status "Open"
`;
 const nav='row [button ["Rows", [on : "rows"]], button ["Summary", [on : "summary"]]]';
 const draw=appCode?`draw : [s | column [heading (result title), para ${q(summary+' · local preview only')}, row [label "Matching", label (result count)], row [label (result unit), label (result metric)], ${nav}, if ((s get "mode" else "rows") = "summary") [column ((result groups take 25) each [g | row [label (g label), label (g value)]]), column [heading "Input cells", column (input-records take 12 each [r | box [label (r id), column (r pairs each [kv | label "{kv 1}: {kv 2}"])]])]]]]`:
 `draw : [s | column [heading title, para ${q(summary+' · input snapshot, not a project update.')}, label "Open in this selection: {open-cells count}", ${nav}, if ((s get "mode" else "rows") = "summary") [column [label "Captured cells: {record-count}", label "Open cells: {open-cells count}"], column (input-records take 12 each [r | box [label (r id), column (r pairs each [kv | label "{kv 1}: {kv 2}"])]])]]]`;
 const src=common+'\n'+examples+'\nstart : [mode : "rows"]\nupdate : [s event | event on match ["rows", [mode : "rows"], "summary", [mode : "summary"], any, s]]\n'+draw+'\n';
 if(src.length>MAX_SOURCE)throw Error('This snapshot exceeds the IDE working limit. Select fewer rows.');
 return src;
}
export function kindCountSource(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>MAX_ROWS||rows.some(r=>!supportsKind(r.kind)||!Number.isSafeInteger(r.records)||r.records<0))throw Error('No exposed construction record counts.');
 const source=`${MARK} : true
#notice : "Local SQLite count snapshot across stored rows of exposed construction kinds. Private and unexposed kinds are absent; not a project-specific count."
title : "SQLite · exposed construction record counts"
kind : "app"
input-counts : [
${rows.map(r=>'  '+cell({kind:r.kind,records:r.records})).join(',\n')}
]
total : (input-counts total-of [r | r records])
start : []
update : [s event | s]
draw : [s | column [heading title, label "Exposed counts: {total}", column (input-counts each [r | row [label (r kind), label (r records)]])]]
`;
 return source;
}
function launch(source,name){
 if(typeof source!=='string'||source.length>MAX_SOURCE||!source.startsWith(MARK+' : true'))throw Error('Invalid local snapshot.');
 try{sessionStorage.setItem(HANDOFF,JSON.stringify({name,text:source,at:Date.now()}))}catch(e){throw Error('Cannot open Sprout: session storage is unavailable.')}
 location.assign(new URL('../ide/'+HASH,import.meta.url).href);
}
export function takeSnapshot(){
 try{const raw=sessionStorage.getItem(HANDOFF);sessionStorage.removeItem(HANDOFF);const r=JSON.parse(raw);
 if(typeof r?.name==='string'&&r.name.startsWith('project-snapshot-')&&typeof r.text==='string'&&r.text.length<=MAX_SOURCE&&r.text.startsWith(MARK+' : true')&&Number.isFinite(r.at)&&Date.now()-r.at>=0&&Date.now()-r.at<300000)return {name:r.name,text:r.text};
 }catch{}
 return null;
}
async function queryRows(kind,project,ids){
 if(!supportsKind(kind)||!validProject(project)||!ids.length||ids.length>MAX_ROWS||new Set(ids).size!==ids.length)throw Error('Choose up to '+MAX_ROWS+' exact records from one project and record type.');
 const {query}=await import('./store.js');
 const p=await query("select 1 from records where kind='projects' and id=?",[project]);if(!p.length)throw Error('Project no longer exists.');
 const fields=recordFields(kind).filter(k=>k!=='id'),payload=["'id',id","'project',json_extract(data,'$.project')",...fields.map(f=>"'"+f+"',json_extract(data,'$."+f+"')")].join(',');
 const rows=await query("select id,json_object("+payload+") as data from records where kind=? and json_extract(data,'$.project')=? and id in ("+ids.map(()=>'?').join(',')+")",[kind,project,...ids]);
 const by=new Map(rows.map(r=>[r.id,JSON.parse(r.data)]));
 if(ids.some(id=>!by.has(id)))throw Error('One or more selected records no longer exist in this project/type. Nothing imported.');
 return ids.map(id=>by.get(id));
}
export async function openRecords({kind,project,ids,note='',label='',total=ids.length}){
 const rows=await queryRows(kind,project,ids);launch(projectSnapshotSource(rows,{kind,project,label,note,total}),'project-snapshot-'+kind);
}
export async function openRecord({id,kind='',project=''}){
 if(typeof id!=='string'||!id||id.length>240)throw Error('Unknown record.');
 const {query}=await import('./store.js');
 const valid=kind?supportsKind(kind):true;if(!valid)throw Error('Record type is not exposed to Sprout.');
 const rows=await query("select kind,json_extract(data,'$.project') project from records where id=?"+(kind?' and kind=?':'')+(validProject(project)?" and json_extract(data,'$.project')=?":''),[id,...(kind?[kind]:[]),...(validProject(project)?[project]:[])]);
 const found=rows.filter(r=>supportsKind(r.kind)&&validProject(r.project));
 if(found.length!==1)throw Error('The selected record is missing, ambiguous, or not an exposed project record.');
 return openRecords({...found[0],ids:[id],note:'Selected record'});
}
export function openCreator({records,kind,project,generated,recipe,total=records.length}){
 if(recipe?.dataset!==kind||program(recipe)!==generated)throw Error("Only the exact block-generated Sprout program can be handed off with input cells.");
 // App Creator only supplies its exact generated program; the caller does not
 // pass hand-edited or model-generated arbitrary source.
 const rows=records.map(r=>({...r,project}));launch(projectSnapshotSource(rows,{kind,project,total,appCode:generated,note:'App Creator input cells and block-generated app'}),'project-snapshot-'+kind);
}
export async function openSQLRows(result,sql=''){
 const cols=result?.cols||result?.columns||[],rows=result?.rows;
 if(!Array.isArray(rows)||!rows.length||rows.length>MAX_ROWS)throw Error('Open a result of 1–'+MAX_ROWS+' rows.');
 // Accept only the exact built-in kind count query. It cannot emit personal task
 // fields or arbitrary aliases. Unsupported kinds are omitted, visibly labelled.
 if(/^select\s+kind\s*,\s*count\(\*\)\s+as\s+records\s+from\s+records\s+group\s+by\s+kind(?:\s+order\s+by\s+records\s+desc)?\s*;?$/i.test(sql.trim())&&cols[0]==='kind'&&cols[1]==='records'){
  return launch(kindCountSource(rows.filter(r=>supportsKind(r[0])).map(r=>({kind:r[0],records:Number(r[1])}))),'project-snapshot-sql-counts');
 }
 const ki=cols.indexOf('kind'),ii=cols.indexOf('id'),pi=cols.indexOf('project');
 if(ki<0||ii<0)throw Error('Project snapshots require kind and id columns. The built-in kind-count query is also supported.');
 const kind=rows[0][ki];if(!supportsKind(kind)||rows.some(r=>r[ki]!==kind||typeof r[ii]!=='string'))throw Error('Filter to one exposed construction record type; mixed/private types cannot be imported.');
 const ids=rows.map(r=>r[ii]);if(new Set(ids).size!==ids.length)throw Error('Result contains duplicate record IDs.');
 const {query}=await import('./store.js');
 const source=await query("select distinct json_extract(data,'$.project') project from records where kind=? and id in ("+ids.map(()=>'?').join(',')+")",[kind,...ids]);
 if(source.length!==1||!validProject(source[0].project)||pi>=0&&rows.some(r=>r[pi]!==source[0].project))throw Error('Filter to one project before opening its cells.');
 // Resolve only actual source rows, never import query aliases or arbitrary
 // expressions as trusted values. Identity/filter membership is preserved.
 await openRecords({kind,project:source[0].project,ids,note:'SQLite displayed result IDs; curated source fields (not arbitrary SQL expressions)'});
}
export function reportError(error){const note=document.querySelector('#notes,[role=status],#message');if(note)note.textContent='Sprout: '+(error?.message||String(error));else alert('Sprout: '+(error?.message||String(error)))}

// The native Sprout host already has its own SQLite worker and may hold the
// file lock during a context-menu turn. Transfer only the reviewed identifiers
// first; a short-lived local bridge opens the store after the source tab exits.
const REQUEST='taskiap.sprout.snapshot-request.v1';
export function queueSnapshot(request){
 if(!request||!['record','records'].includes(request.mode)||typeof request.kind!=='string')throw Error('Invalid snapshot request.');
 if(request.mode==='record'&&(!request.id||!supportsKind(request.kind)))throw Error('Choose an exposed project record.');
 if(request.mode==='records'&&(!supportsKind(request.kind)||!validProject(request.project)||!Array.isArray(request.ids)||!request.ids.length||request.ids.length>MAX_ROWS))throw Error('Choose exposed project records.');
 try{sessionStorage.setItem(REQUEST,JSON.stringify({request,at:Date.now()}))}catch{throw Error('Session storage is unavailable.')}
 location.assign(new URL('./sprout-open.html',import.meta.url).href);
}
export async function consumeSnapshotRequest(){
 let value;try{const raw=sessionStorage.getItem(REQUEST);sessionStorage.removeItem(REQUEST);value=JSON.parse(raw)}catch{}
 if(!value||!Number.isFinite(value.at)||Date.now()-value.at<0||Date.now()-value.at>300000)throw Error('The selection expired. Return to the source record and open Sprout again.');
 if(value.request.mode==='record')return openRecord(value.request);
 if(value.request.mode==='records')return openRecords(value.request);
 throw Error('Unknown selection.');
}
