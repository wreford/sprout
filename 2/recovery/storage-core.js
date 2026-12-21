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
export async function readPoolEntries(storage,{allowMissing=false}={}){
 if(!storage?.getDirectory)throw Error("This browser does not expose its private file system.");
 const root=await storage.getDirectory();
 // Deliberately omit {create:true} everywhere.
 let pool;
 try{pool=await root.getDirectoryHandle(".taskiap2")}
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
export async function readPoolSnapshot(storage){
 const entries=await readPoolEntries(storage);
 const chosen=selectPoolFile(entries);
 const bytes=new Uint8Array(await chosen.file.slice(HEADER).arrayBuffer());
 if(bytes.length!==chosen.payload||!sqliteSignature(bytes))throw Error("The selected payload does not contain the expected SQLite database header.");
 return {bytes,source:"Existing private-file project database",files:entries.length};
}
export function verifySQLite(S,bytes,functions={}){
 if(!(bytes instanceof Uint8Array)||!sqliteSignature(bytes)||bytes.length>MAX_COPY)throw Error("The copy is not a complete SQLite database within the recovery memory limit.");
 const db=new S.oo1.DB(":memory:");
 try{
  // FREEONCLOSE | READONLY, never RESIZEABLE; verification takes place only in RAM.
  db.checkRc(S.capi.sqlite3_deserialize(db.pointer,"main",S.wasm.allocFromTypedArray(bytes),bytes.length,bytes.length,S.capi.SQLITE_DESERIALIZE_FREEONCLOSE|S.capi.SQLITE_DESERIALIZE_READONLY));
  for(const [name,fn] of Object.entries(functions))db.createFunction({name,xFunc:(_cx,...a)=>fn(...a),arity:-1,deterministic:true,innocuous:true});
  db.exec("pragma query_only = ON");
  const integrity=db.selectValues("pragma integrity_check(1)");
  if(integrity.length!==1||integrity[0]!=="ok")throw Error("SQLite integrity check did not pass. No backup is offered.");
  const cols=db.selectValues("select name from pragma_table_info('records')");
  if(!['kind','id','pos','data'].every(k=>cols.includes(k)))throw Error("The validated SQLite file is not recognized as a TaskIAP project database.");
  return {integrity:"ok",records:db.selectValue("select count(*) from records"),projects:db.selectValue("select count(*) from records where kind='projects'"),bytes:bytes.length};
 }finally{db.close()}
}
// Unsupported/blocked storage is different from an I/O error: the latter
// cannot establish that an existing file is absent.
export const storageUnavailable=error=>["NotAllowedError","SecurityError","NotSupportedError"].includes(error?.name);
export function describeFailure(error,phase){
 const e=error instanceof Error?error:new Error(String(error));
 return {phase,code:typeof e.resultCode==="number"?e.resultCode:null,name:e.name||"Error",message:e.message||String(e)};
}
