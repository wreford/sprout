// Read-only recovery for the exact SAH pool format shipped in
// engine/vendor/sqlite/sqlite3.js (sector 4096, path 512, flags 4, digest 8).
// Never install the VFS here: its getAssociatedPath() can truncate a file
// with malformed metadata. Read File snapshots directly under the store lock.
export const HEADER=4096, MAX_COPY=160*1024*1024;
const PATH=512,CORPUS=516,DIGEST=516,DIGEST_V2=0x80; // SQLITE_OPEN_MEMORY
const SQLITE_MAGIC=new TextEncoder().encode("SQLite format 3\0");
export const sqliteSignature=bytes=>bytes.length>=16&&SQLITE_MAGIC.every((v,i)=>bytes[i]===v);
export function poolHeader(bytes,size){
 if(bytes.length<524||size<HEADER)return {valid:false,reason:"short or unreadable pool header",path:"",payload:Math.max(0,size-HEADER)};
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const end=bytes.subarray(0,PATH).indexOf(0);
 const path=end>=0?new TextDecoder().decode(bytes.subarray(0,end)):"";
 const flags=view.getUint32(PATH);let a=0,b=0;
 if(flags&DIGEST_V2){a=3735928559;b=1103547991;for(const v of bytes.subarray(0,CORPUS)){a=Math.imul(a^v,2654435761);b=Math.imul(b^v,104729)}}
 const valid=end>=0&&(a>>>0)===view.getUint32(DIGEST,true)&&(b>>>0)===view.getUint32(DIGEST+4,true);
 return {valid,reason:valid?"":"pool metadata digest mismatch",path,flags,payload:size-HEADER};
}
export function selectPoolFile(entries){
 if(!entries.length)throw Error("No stored pool files were found.");
 // A damaged or unrecognized header could hide a rollback journal or a second
 // copy. Do not promote a raw payload as the latest database in that situation.
 if(entries.some(x=>!x.valid))throw Error("Pool metadata is damaged or unreadable. No database copy can be verified safely; the files have been left untouched.");
 const matches=entries.filter(x=>x.path==="/store.db");
 if(matches.length!==1)throw Error(matches.length?"More than one project database was found. No copy was selected.":"The existing project database file was not found.");
 if(entries.some(x=>x.path!=="/store.db"&&x.payload>0))throw Error("Another nonempty SQLite pool file exists, possibly an unfinished rollback journal or WAL. A raw database alone may be inconsistent; no backup is offered.");
 const file=matches[0];
 if(!(file.flags&0x100)||(file.flags&0x8))throw Error("The pool does not identify this file as a persistent main SQLite database.");
 if(file.payload<=0)throw Error("The existing database has no readable payload.");
 if(file.payload>MAX_COPY)throw Error("The database is larger than the recovery check's 160 MiB memory limit. No unsafe or partial backup will be offered.");
 return file;
}
// A recovery snapshot may contain exactly one associated nonempty journal or
// WAL. Never select among duplicate/foreign files or mix journal modes.
export function selectRecoveryFiles(entries){
 if(!entries.length)throw Error("No stored pool files were found.");
 guardPoolMetadata(entries);
 const matches=entries.filter(x=>x.path==="/store.db");
 if(matches.length!==1)throw Error("The existing project database file is not unambiguous.");
 const main=matches[0],extras=entries.filter(x=>x.path!=="/store.db"&&x.payload>0);
 if(extras.length>1)throw Error("Multiple nonempty SQLite auxiliary files exist; this recovery cannot safely combine them.");
 if(!extras.length)return {main,sidecar:null,kind:null};
 const sidecar=extras[0],kind=sidecar.path==="/store.db-journal"&&(sidecar.flags&0x800)?"journal":sidecar.path==="/store.db-wal"&&(sidecar.flags&0x80000)?"wal":null;
 if(!kind)throw Error("The nonempty SQLite auxiliary file is not the exact project rollback journal or WAL. No copy was selected.");
 if(entries.filter(x=>x.path===sidecar.path).length!==1)throw Error("The SQLite auxiliary filename is duplicated. No copy was selected.");
 if(main.payload+sidecar.payload>MAX_COPY)throw Error("The database and auxiliary file together exceed the recovery memory limit.");
 return {main,sidecar,kind};
}
export async function readPoolEntries(storage,{allowMissing=false,poolName="taskiap2"}={}){
 if(!storage?.getDirectory)throw Error("This browser does not expose its private file system.");
 const root=await storage.getDirectory();
 // Deliberately omit {create:true} everywhere.
 let pool;
 try{pool=await root.getDirectoryHandle("."+poolName)}
 catch(e){if(allowMissing&&e.name==="NotFoundError")return null;throw e}
 const opaque=await pool.getDirectoryHandle(".opaque");
 const entries=[];
 for await(const handle of opaque.values()){
  if(handle.kind!=="file")continue;
  const file=await handle.getFile(), bytes=new Uint8Array(await file.slice(0,HEADER).arrayBuffer());
  entries.push({...poolHeader(bytes,file.size),file});
 }
 return entries;
}
// The normal VFS reconciles bad headers by disassociating/truncating files.
// A header-only preflight prevents that on damaged/ambiguous existing pools.
// A valid SQLite rollback journal may exist on startup (SQLite itself handles
// recovery); the separate backup tool still refuses to export without it.
export function guardPoolMetadata(entries){
 if(!entries)return;
 if(entries.some(x=>!x.valid||(!x.path&&x.payload>0)||(x.path&&((x.flags&0x8)||!(x.flags&(0x100|0x800|0x4000|0x80000))))))throw Error("Existing private-file database metadata is damaged or ambiguous. Automatic opening refused to preserve recoverable bytes. Use local storage diagnostics.");
 const main=entries.filter(x=>x.path==="/store.db");
 if(main.length>1||main.some(x=>!(x.flags&0x100)||x.payload<=0)||(!main.length&&entries.some(x=>x.payload>0)))throw Error("The existing private-file pool has no unambiguous main database. Automatic opening refused to preserve recoverable bytes. Use local storage diagnostics.");
}
export async function readPoolSnapshot(storage,{inspectOnly=false,poolName="taskiap2"}={}){
 const entries=await readPoolEntries(storage,{poolName});
 const {main,sidecar,kind}=selectRecoveryFiles(entries);
 if(inspectOnly&&sidecar)return {pending:true,kind,source:"Existing private-file project database",files:entries.length,mainBytes:main.payload,auxiliaryBytes:sidecar.payload,auxiliaryName:sidecar.path.slice(1)};
 const bytes=new Uint8Array(await main.file.slice(HEADER).arrayBuffer());
 if(bytes.length!==main.payload||!sqliteSignature(bytes))throw Error("The selected payload does not contain the expected SQLite database header.");
 const auxiliary=sidecar?new Uint8Array(await sidecar.file.slice(HEADER).arrayBuffer()):null;
 if(sidecar&&auxiliary.length!==sidecar.payload)throw Error("The SQLite auxiliary file was not completely readable.");
 return {bytes,auxiliary,kind,auxiliaryName:sidecar?.path.slice(1)||null,source:"Existing private-file project database",files:entries.length};
}
export function registerRecoveryFunctions(db,functions){
 for(const [name,fn] of Object.entries(functions))db.createFunction({name,xFunc:(_cx,...a)=>fn(...a),arity:-1,deterministic:true,innocuous:true});
}
// Only fixed, public kind names may appear in this diagnostic. Unknown or
// user-defined names are grouped without exposing their content or IDs.
const RECOVERY_KINDS = new Set("wbs forecasts activities fleet modules standards factors requirements assumptions decisions packages rfis submittals time actions meetings issues inventory permits field-reports commitments changes risks safety punch lessons sops orgs contacts opportunities interactions library portfolios projects milestones components model-sites model-elements surfaces laydown round-plans deliverables positions grants meta seen layouts announcements messages daily toolbox-talks flex jobs procedures".split(" "));
export function identityDiagnostics(db,table){
 if(table!=="records"&&table!=="changes")throw Error("Unsupported diagnostic table");
 const isRecords=table==="records";
 // CASE short circuits before JSON access when malformed. A legitimate
 // null history payload is a deletion, never a record with missing data.
 const category=`case
 when typeof(kind)<>'text' or kind='' then 'Invalid record kind'
 when typeof(id)<>'text' or id='' then 'Invalid storage identity'
 ${isRecords?"when typeof(pos)<>'integer' then 'Noninteger position'":"when typeof(n)<>'integer' then 'Noninteger history sequence'"}
 ${isRecords?"when data is null then 'Missing payload'":"when data is null then null"}
 when not json_valid(data) then 'Malformed JSON'
 when json_type(data)<>'object' then 'Payload is not an object'
 when json_type(data,'$.id') is null then 'Missing payload identity'
 when json_type(data,'$.id')='null' then 'Null payload identity'
 when json_type(data,'$.id')<>'text' then 'Nontext payload identity'
 when json_extract(data,'$.id') is not id then 'Mismatched payload identity'
 else null end`;
 const counts=new Map();
 for(const [kind,issue,count] of db.selectArrays(`select kind,issue,count(*) from (select kind,${category} issue from ${table}) where issue is not null group by kind,issue`)){
  const known=RECOVERY_KINDS.has(kind)?kind:"Other or unnamed kind", key=known+"\0"+issue;
  counts.set(key,(counts.get(key)||0)+count);
 }
 return [...counts].map(([key,count])=>{const [kind,category]=key.split("\0");return {table,kind,category,count}}).sort((a,b)=>a.kind.localeCompare(b.kind)||a.category.localeCompare(b.category));
}
function failIdentities(message,diagnostics){
 const error=Error(message);error.identityDiagnostics=diagnostics;throw error;
}
export function verifyOpenDatabase(db,{strict=false,expectedProject}={}){
 const integrity=db.selectValues("pragma integrity_check(1)");
 if(integrity.length!==1||integrity[0]!=="ok")throw Error("SQLite integrity check did not pass. No backup is offered.");
 const cols=db.selectValues("select name from pragma_table_info('records')");
 if(!['kind','id','pos','data'].every(k=>cols.includes(k)))throw Error("The validated SQLite file is not recognized as a TaskIAP project database.");
 const records=db.selectValue("select count(*) from records"),projects=db.selectValue("select count(*) from records where kind='projects'");
 if(expectedProject){
  const ids=db.selectValues("select id from records where kind='projects'");
  if(ids.length!==1||ids[0]!==expectedProject)throw Error("The copy does not belong to the selected project. No backup is offered.");
 }
 if(strict){
  const recordIssues=identityDiagnostics(db,"records");
  const history=db.selectValues("select name from pragma_table_info('changes')");
  if(!['n','kind','id','data'].every(k=>history.includes(k)))throw Error("The recovered copy lacks the required TaskIAP change log.");
  if(db.selectValue("select count(*) from (select kind,id from records group by kind,id having count(*)>1)"))throw Error("Recovered records have duplicate identities.");
  const historyIssues=identityDiagnostics(db,"changes");
  if(!records||recordIssues.length)failIdentities("Recovered project records failed JSON or record-identity validation.",[...recordIssues,...historyIssues]);
  if(historyIssues.length)failIdentities("Recovered history contains incompatible record entries.",historyIssues);
  // Latest recorded change and current presence must agree. Check actual log
  // entries, including user deletions, instead of expecting a demo row count.
  if(db.selectValue("with last as (select kind,id,max(n) n from changes group by kind,id), latest as (select c.kind,c.id,c.data from changes c join last l on l.n=c.n) select count(*) from latest l left join records r using(kind,id) where (l.data is null and r.id is not null) or (l.data is not null and (r.id is null or l.data<>r.data))")||db.selectValue("select count(*) from records r where not exists(select 1 from changes c where c.kind=r.kind and c.id=r.id)"))throw Error("Recovered current records do not agree with their append-only history. No backup is offered.");
 }
 return {integrity:"ok",records,projects,...(strict?{semantics:"Record identities and current/history consistency passed"}:{})};
}
export function verifySQLite(S,bytes,functions={},options={}){
 if(!(bytes instanceof Uint8Array)||!sqliteSignature(bytes)||bytes.length>MAX_COPY)throw Error("The copy is not a complete SQLite database within the recovery memory limit.");
 const db=new S.oo1.DB(":memory:");
 try{
  // FREEONCLOSE | READONLY, never RESIZEABLE; verification takes place only in RAM.
  db.checkRc(S.capi.sqlite3_deserialize(db.pointer,"main",S.wasm.allocFromTypedArray(bytes),bytes.length,bytes.length,S.capi.SQLITE_DESERIALIZE_FREEONCLOSE|S.capi.SQLITE_DESERIALIZE_READONLY));
  registerRecoveryFunctions(db,functions);db.exec("pragma query_only = ON");
  return {...verifyOpenDatabase(db,options),bytes:bytes.length};
 }finally{db.close()}
}
// Unsupported/blocked storage is different from an I/O error: the latter
// cannot establish that an existing file is absent.
export const storageUnavailable=error=>["NotAllowedError","SecurityError","NotSupportedError"].includes(error?.name);
export function describeFailure(error,phase){
 const e=error instanceof Error?error:new Error(String(error));
 return {phase,code:typeof e.resultCode==="number"?e.resultCode:null,name:e.name||"Error",message:e.message||String(e),...(Array.isArray(e.identityDiagnostics)?{identityDiagnostics:e.identityDiagnostics}:{})};
}
