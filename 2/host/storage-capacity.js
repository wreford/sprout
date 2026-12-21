// Capacity diagnostics are deliberately positive-only. Generic SQLITE_IOERR
// (10) is not evidence of a quota problem. An estimate is advisory; when it
// is absent or fails, normal storage guards still apply.
const mib=n=>(n/1048576).toFixed(1)+' MiB';
export function isStorageCapacityError(error){
 for(let e=error,depth=0;e&&depth<5;depth++,e=e.cause){
  if(e.storageCapacity===true||e.name==='QuotaExceededError'||e.name==='NS_ERROR_DOM_QUOTA_REACHED')return true;
  for(const code of [e.storageCode,e.resultCode])if(Number.isInteger(code)&&(code&255)===13)return true; // SQLITE_FULL
  if(/no space available|no space left on device|disk (?:is )?full|database or disk is full|quota (?:has been )?exceeded|exceeded (?:the )?(?:storage )?quota|not enough (?:disk|storage) space/i.test(String(e.message??e)))return true;
 }
 return false;
}
export function capacityMessage(error){
 const text=String(error?.message||error||'Storage capacity error.');
 return 'Browser storage could not complete this operation because available space was reported insufficient. '+text+' No records were reset. Preserve existing site data and backups; free up device or browser space elsewhere, then retry.';
}
export async function readStorageCapacity(storage=globalThis.navigator?.storage){
 if(!storage||typeof storage.estimate!=='function')return null;
 let estimate,timer;
 try{estimate=await Promise.race([storage.estimate(),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),300)})])}catch{return null}finally{clearTimeout(timer)}
 const {usage,quota}=estimate||{};
 if(!Number.isFinite(quota)||quota<=0||!Number.isFinite(usage)||usage<0)return null;
 return {usage,quota,available:Math.max(0,quota-usage)};
}
export async function guardImportCapacity(bytes,existingBytes=0,storage=globalThis.navigator?.storage){
 const required=Math.max(0,bytes-existingBytes);
 if(!required)return null;
 const estimate=await readStorageCapacity(storage);
 if(!estimate)return null;
 const {available}=estimate;
 if(available<required){
  const e=new Error('Preparing this project needs '+mib(required)+' of additional storage, but the browser reports about '+mib(available)+' available.');
  e.name='StorageCapacityError';e.storageCapacity=true;throw e;
 }
 return {required,available}; // informational only: a write can still fail despite estimated headroom
}

// Only callers that positively proved a new/schema-only project may call
// this. A short/failed write is terminal; no retry, unlink or reseed here.
export async function importPreparedProject(pool,filename,bytes,existingBytes=0,storage=globalThis.navigator?.storage){
 await guardImportCapacity(bytes.byteLength,existingBytes,storage);
 const written=await pool.importDb(filename,bytes);
 if(written!==bytes.byteLength)throw Error("Project seed was not completely imported.");
 return written;
}
