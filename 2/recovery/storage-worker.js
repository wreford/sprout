import {readPoolSnapshot,verifySQLite,describeFailure,MAX_COPY} from './storage-core.js?rev=cedar1';
import {recoverOnCopy} from './storage-journal.js?rev=cedar1';
import {SQL_FUNCTIONS} from '../../engine/geo.js';
import {TRAIL,HARBOUR,storeName} from '../host/project-workspace.js';
import {withOriginPoolLease} from '../host/pool-lease.js';
async function readSavedCopy(NAME){
 if(!globalThis.indexedDB?.databases)throw Error('This browser cannot check for an existing saved memory copy without opening or creating it.');
 if(!(await indexedDB.databases()).some(d=>d.name===NAME))throw Error('There is no saved memory copy.');
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(NAME);
  req.onupgradeneeded=()=>{req.transaction.abort();reject(Error('No existing memory copy; creation refused.'))};
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result;
   try{
    if(!db.objectStoreNames.contains('snap'))throw Error('No existing snapshot store.');
    const tx=db.transaction('snap','readonly'),get=tx.objectStore('snap').get('store.db');
    tx.oncomplete=()=>{db.close();const value=get.result;if(!value)reject(Error('No saved memory copy.'));else if(value.byteLength>MAX_COPY)reject(Error('Saved memory copy exceeds the verification memory limit.'));else resolve({bytes:new Uint8Array(value),source:'Separately saved memory copy (may be older; not the private-file store)',files:null})};
    tx.onerror=tx.onabort=()=>{db.close();reject(tx.error||Error('Saved memory copy could not be read.'))};
   }catch(e){db.close();reject(e)}
  };
 });
}
async function readPrivate(poolName,inspectOnly){
 const NAME=poolName+'.store';
 if(!navigator.locks)throw Error('Web Locks are unavailable. A consistent private-file snapshot cannot be taken safely.');
 const ask=new BroadcastChannel(NAME+'.turn'),nag=setInterval(()=>ask.postMessage(0),500);
 ask.postMessage(0);
 try{return await navigator.locks.request(NAME,{signal:AbortSignal.timeout(30000)},()=>withOriginPoolLease(navigator.locks,()=>readPoolSnapshot(navigator.storage,{inspectOnly,poolName})))}
 finally{clearInterval(nag);ask.close()}
}
self.onmessage=async({data})=>{
 const project=data?.project===TRAIL?TRAIL:HARBOUR,poolName=storeName(project);
 const options=project===TRAIL?{expectedProject:TRAIL,strict:true}:{};
 const mode=typeof data==='string'?data:data?.mode,expected=typeof data==='object'?data.expected:null;
 let phase='storage estimate',estimate=null;
 try{estimate=await navigator.storage?.estimate?.()||null}catch{}
 try{
  phase=mode==='memory'?'saved memory copy read':'private-file snapshot read';
  const snapshot=mode==='memory'?await readSavedCopy(poolName+'.store'):await readPrivate(poolName,mode!=='recover');
  if(snapshot.pending){postMessage({pending:true,estimate,...snapshot});return}
  if(mode==='recover'&&(!expected||snapshot.kind!==expected.kind||snapshot.auxiliaryName!==expected.auxiliaryName||snapshot.bytes.length!==expected.mainBytes||snapshot.auxiliary?.length!==expected.auxiliaryBytes))throw Error("The selected files changed since the inspection. Check private-file database again before recovering a copy.");
  phase=snapshot.kind?'SQLite recovery and validation on disposable memory copies':'SQLite memory-copy integrity check';
  // The diagnostic worker must have no persistent SQLite VFS at all. Even
  // automatic OPFS VFS registration is disabled; only disposable MEMFS is used.
  globalThis.sqlite3ApiConfig={wasmfsOpfsDir:"",disable:{vfs:{opfs:true,"opfs-vfs":true,"opfs-wl":true,"opfs-sahpool":true,kvvfs:true}}};
  const S=await(await import('../../engine/vendor/sqlite/sqlite3.js')).default({print(){},printErr(){}});
  // kvvfs is registered by SQLite C even when its JavaScript initializer is
  // disabled. Unregister that unused VFS too; only explicit unix MEMFS remains.
  const kv=S.capi.sqlite3_vfs_find("kvvfs");if(kv&&S.capi.sqlite3_vfs_unregister(kv)!==0)throw Error("Could not disable the unused key-value VFS.");
  const names=S.capi.sqlite3_js_vfs_list();
  if(S.capi.sqlite3_wasmfs_opfs_dir?.()||names.some(name=>/opfs|kvvfs/i.test(name)))throw Error("Persistent SQLite VFS unexpectedly present; recovery refused.");
  const result=snapshot.kind?recoverOnCopy(S,snapshot.bytes,snapshot.auxiliary,snapshot.kind,SQL_FUNCTIONS,options):{bytes:snapshot.bytes,report:verifySQLite(S,snapshot.bytes,SQL_FUNCTIONS,options)};
  postMessage({ok:true,source:snapshot.source,files:snapshot.files,estimate,report:result.report,auxiliaryName:snapshot.auxiliaryName,auxiliaryBytes:snapshot.auxiliary?.length,bytes:result.bytes.buffer},[result.bytes.buffer]);
 }catch(e){postMessage({ok:false,estimate,error:describeFailure(e,phase)})}
};
