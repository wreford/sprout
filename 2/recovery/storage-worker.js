import {readPoolSnapshot,verifySQLite,describeFailure,MAX_COPY} from './storage-core.js';
import {SQL_FUNCTIONS} from '../../engine/geo.js';
const NAME='taskiap2.store';
async function readSavedCopy(){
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
async function readPrivate(){
 if(!navigator.locks)throw Error('Web Locks are unavailable. A consistent private-file snapshot cannot be taken safely.');
 const ask=new BroadcastChannel(NAME+'.turn'),nag=setInterval(()=>ask.postMessage(0),500);
 ask.postMessage(0);
 try{return await navigator.locks.request(NAME,{signal:AbortSignal.timeout(30000)},()=>readPoolSnapshot(navigator.storage))}
 finally{clearInterval(nag);ask.close()}
}
self.onmessage=async({data})=>{
 let phase='storage estimate',estimate=null;
 try{estimate=await navigator.storage?.estimate?.()||null}catch{}
 try{
  phase=data==='memory'?'saved memory copy read':'private-file snapshot read';
  const snapshot=data==='memory'?await readSavedCopy():await readPrivate();
  phase='SQLite memory-copy integrity check';
  const S=await(await import('../../engine/vendor/sqlite/sqlite3.js')).default({print(){},printErr(){}});
  const report=verifySQLite(S,snapshot.bytes,SQL_FUNCTIONS);
  postMessage({ok:true,source:snapshot.source,files:snapshot.files,estimate,report,bytes:snapshot.bytes.buffer},[snapshot.bytes.buffer]);
 }catch(e){postMessage({ok:false,estimate,error:describeFailure(e,phase)})}
};
