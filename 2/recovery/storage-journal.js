// Validation only, never journal replay. The actual recovery is SQLite's own
// pager running on disposable WASM MEMFS copies, not our parsing.
// SQLite file format and hot-journal rules:
// https://sqlite.org/fileformat2.html#the_rollback_journal
// https://sqlite.org/fileformat2.html#the_write_ahead_log
// https://sqlite.org/lockingv3.html#dealing_with_hot_journals
const MAGIC=Uint8Array.of(0xd9,0xd5,0x05,0xf9,0x20,0xa1,0x63,0xd7);
const DBMAGIC=new TextEncoder().encode("SQLite format 3\0");
const MAX=160*1024*1024;
const sameAt=(bytes,offset,other)=>offset>=0&&offset+other.length<=bytes.length&&other.every((v,i)=>bytes[offset+i]===v);
const zero=(bytes,from,to)=>{for(let i=from;i<to;i++)if(bytes[i])return false;return true};
const pow2=n=>Number.isInteger(n)&&n>=512&&n<=65536&&(n&(n-1))===0;
const view=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
const fail=reason=>{throw Error(reason+" No recovered backup is offered.")};
export function dbPageSize(db){
 if(db.length<100||!sameAt(db,0,DBMAGIC))fail("The main file does not have a complete SQLite header.");
 let size=view(db).getUint16(16);if(size===1)size=65536;
 if(!pow2(size)||db.length%size)fail("The main file has an invalid or incomplete page layout.");
 return size;
}
export function validateRollback(main,journal){
 const page=dbPageSize(main),v=view(journal),len=journal.length;
 if(main[18]!==1||main[19]!==1)fail("The main database is not in rollback-journal mode.");
 if(len<=512||!sameAt(journal,0,MAGIC))fail("The rollback journal has no recognizable hot-journal header.");
 // The optional super-journal pointer ends in precisely the journal magic.
 // This recovery deliberately never assumes which attached database committed.
 if(sameAt(journal,len-8,MAGIC))fail("A possible multi-database super-journal pointer is present.");
 let at=0,sector=0,initial=0,headers=0;
 const pages=new Set(),synced=[],tail=[];
 while(at<len){
  if(at+28>len)fail("A rollback journal header is incomplete.");
  const hot=sameAt(journal,at,MAGIC),unsynced=!hot&&headers>0&&zero(journal,at,at+8)&&v.getUint32(at+8)===0;
  if(!hot&&!unsynced)fail("A rollback journal segment header is malformed or ambiguous.");
  const count=v.getUint32(at+8),nonce=v.getUint32(at+12),dbPages=v.getUint32(at+16),sec=v.getUint32(at+20),pg=v.getUint32(at+24);
  if(!pow2(sec)||pg!==page||!dbPages||dbPages*page>MAX||at+sec>len)fail("A rollback journal header has an invalid or unsupported size.");
  if(headers&&(sector!==sec||initial!==dbPages))fail("Rollback journal segments disagree on the original database size.");
  if(!zero(journal,at+28,at+sec))fail("A rollback journal header contains unexpected padding.");
  sector=sec;initial=dbPages;headers++;
  let n=count,offset=at+sector;
  if(unsynced||count===0xffffffff){if((len-offset)%(page+8))fail("The final journal segment has an incomplete page record.");n=(len-offset)/(page+8)}
  else if(!n)fail("A synced rollback journal segment has no page count.");
  if(n>(len-offset)/(page+8))fail("The rollback journal is missing page records.");
  for(let i=0;i<n;i++,offset+=page+8){
   const no=v.getUint32(offset),payload=offset+4;
   if(!no||no>initial||pages.has(no))fail("The rollback journal contains an invalid or duplicate page number.");
   pages.add(no);
   let checksum=nonce;
   for(let x=page-200;x>0;x-=200)checksum=(checksum+journal[payload+x])>>>0;
   if(checksum!==v.getUint32(payload+page))fail("A rollback journal page checksum failed.");
   if(unsynced){
    // SQLite ignores an un-synced last header. Require its page images to
    // still exactly match the raw main file, so we never ignore modified pages.
    if(!sameAt(main,(no-1)*page,journal.subarray(payload,payload+page)))fail("An unsynced journal page differs from the main file.");
    tail.push({page:no,offset:payload});
   }else synced.push({page:no,offset:payload});
  }
  if(unsynced||count===0xffffffff){at=len;break}
  if(offset===len){at=len;break}
  const aligned=Math.ceil(offset/sector)*sector;
  if(!zero(journal,offset,Math.min(len,aligned)))fail("A rollback journal contains an unexpected trailer between segments.");
  if(aligned>=len){at=len;break}at=aligned;
 }
 if(!synced.length)fail("The journal contains no validated synced rollback records.");
 return {kind:"rollback journal",pageSize:page,pages:initial,synced,tail,headers};
}
function walChecksum(bytes,offset,length,little,state){
 if(length%8||offset+length>bytes.length)fail("A WAL checksum block is incomplete.");
 const v=view(bytes);let [a,b]=state;
 for(let i=offset;i<offset+length;i+=8){a=(a+v.getUint32(i,little)+b)>>>0;b=(b+v.getUint32(i+4,little)+a)>>>0}
 return [a,b];
}
export function validateWAL(main,wal){
 const page=dbPageSize(main),v=view(wal);
 if(main[18]!==2||main[19]!==2)fail("The main database is not in WAL mode.");
 if(wal.length<32||(v.getUint32(0)!==0x377f0682&&v.getUint32(0)!==0x377f0683)||v.getUint32(4)!==3007000||v.getUint32(8)!==page)fail("The WAL has an unrecognized header or page layout.");
 const little=v.getUint32(0)===0x377f0682,sz=page+24;
 if((wal.length-32)%sz)fail("The WAL ends in an incomplete frame.");
 let state=walChecksum(wal,0,24,little,[0,0]);
 const verify=at=>{if(state[0]!==v.getUint32(at)||state[1]!==v.getUint32(at+4))fail("A WAL checksum failed.")};
 verify(24);
 const salt1=v.getUint32(16),salt2=v.getUint32(20),frames=[];
 let lastCommit=-1,pages=0;
 for(let at=32;at<wal.length;at+=sz){
  const no=v.getUint32(at),commit=v.getUint32(at+4);
  if(!no||no*page>MAX||commit*page>MAX||v.getUint32(at+8)!==salt1||v.getUint32(at+12)!==salt2)fail("A WAL frame has an invalid page, size or salt.");
  state=walChecksum(wal,at,8,little,state);state=walChecksum(wal,at+24,page,little,state);verify(at+16);
  frames.push({page:no,offset:at+24});
  if(commit){lastCommit=frames.length-1;pages=commit}
 }
 if(lastCommit<0)fail("The WAL contains no complete committed transaction; its relationship to the main file cannot be safely established.");
 const committed=new Map();for(let i=0;i<=lastCommit;i++){const f=frames[i];if(f.page<=pages)committed.set(f.page,f)}
 return {kind:"write-ahead log",pageSize:page,pages,synced:[...committed.values()],frames:frames.length,lastCommit,tail:frames.slice(lastCommit+1)};
}
// Prove that SQLite actually applied every validated journal page or committed
// WAL image, rather than accepting a structurally valid but unrecovered main.
export function verifyRecoveredPages(recovered,main,sidecar,info){
 const page=info.pageSize;
 if(recovered.length!==info.pages*page)fail("SQLite recovered an unexpected database size.");
 for(const f of info.synced)if(!sameAt(recovered,(f.page-1)*page,sidecar.subarray(f.offset,f.offset+page)))fail("SQLite did not restore every validated journal or committed WAL page.");
 // Pages without a validated recovery image must still match the raw main
 // image. A missing page or unexpected extra mutation is ambiguous, even
 // when SQLite's own consistency check passes.
 const applied=new Set(info.synced.map(f=>f.page));
 for(let p=1;p<=info.pages;p++)if(!applied.has(p)){
  const from=(p-1)*page;
  if(from+page>main.length||!sameAt(recovered,from,main.subarray(from,from+page)))fail("A page with no validated recovery image differs from the main database.");
 }
}

// SQLite's standard pager opens a disposable, explicitly unix MEMFS database
// with its copied journal/WAL file. The original path, OPFS installer and
// project store APIs are never passed to SQLite. The worker is terminated
// after reporting, so all disposable filesystem files go away with WASM.
import {verifySQLite,verifyOpenDatabase,registerRecoveryFunctions} from './storage-core.js?rev=cedar1';
export function recoverOnCopy(S,main,sidecar,kind,functions={},options={}){
 const info=kind==="journal"?validateRollback(main,sidecar):kind==="wal"?validateWAL(main,sidecar):fail("No supported SQLite sidecar was selected.");
 if(!S.capi.sqlite3_js_posix_create_file||!S.capi.sqlite3_js_vfs_list().includes("unix")||S.capi.sqlite3_wasmfs_opfs_dir?.())fail("A disposable non-persistent WASM filesystem cannot be verified.");
 const basename="/taskiap-disposable-"+(globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2))+".db";
 let db;
 try{
  S.capi.sqlite3_js_posix_create_file(basename,new Uint8Array(main.buffer,main.byteOffset,main.byteLength));
  S.capi.sqlite3_js_posix_create_file(basename+(kind==="journal"?"-journal":"-wal"),new Uint8Array(sidecar.buffer,sidecar.byteOffset,sidecar.byteLength));
  db=new S.oo1.DB(basename,"w","unix");
  if(!S.capi.sqlite3_js_db_uses_vfs(db.pointer,"unix"))fail("SQLite did not use the disposable filesystem.");
  registerRecoveryFunctions(db,functions);
  // A normal first read invokes hot-journal or WAL recovery in SQLite.
  const report=verifyOpenDatabase(db,{...options,strict:true}), recovered=S.capi.sqlite3_js_db_export(db.pointer);
  verifyRecoveredPages(recovered,main,sidecar,info);
  let bytes=recovered;
  if(kind==="wal"){
   // SQLite, not JavaScript, checkpoints the validated committed WAL frames,
   // then switches the clone to a single-file standalone rollback-journal DB.
   const checkpoint=db.selectArray("pragma wal_checkpoint(FULL)");
   if(!checkpoint||checkpoint[0]!==0||checkpoint[1]!==checkpoint[2])fail("SQLite could not completely checkpoint the disposable WAL.");
   if(db.selectValue("pragma journal_mode=DELETE")!=="delete")fail("SQLite did not make a standalone disposable database.");
   bytes=S.capi.sqlite3_js_db_export(db.pointer);
  }
  const standalone=verifySQLite(S,bytes,functions,{...options,strict:true});
  if(standalone.records!==report.records||standalone.projects!==report.projects)fail("The standalone copy differs from the recovered project.");
  return {bytes,report:{...standalone,recovery:info.kind,validatedPages:info.synced.length,ignoredTail:info.tail.length}};
 }finally{db?.close()}
}
