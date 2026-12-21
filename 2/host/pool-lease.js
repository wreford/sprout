// SyncAccessHandles consume origin-wide browser resources even when their
// project files/locks are isolated. Hold this second lock only while the SAH
// pool is awake (not the entire tab lifetime). All callers still acquire their
// own workspace lock first; this lock never names or moves project data.
export const ORIGIN_POOL_LOCK='taskiap2.origin.sah',ORIGIN_POOL_CHANNEL=ORIGIN_POOL_LOCK+'.turn';
export function askForPoolRelease(Channel=globalThis.BroadcastChannel){if(typeof Channel!=='function')return;let c;try{c=new Channel(ORIGIN_POOL_CHANNEL);c.postMessage(0)}catch{}finally{try{c?.close()}catch{}}}
export async function withOriginPoolLease(locks,fn,{Channel=globalThis.BroadcastChannel,timeout=30000,nagMs=500}={}){
 const request=()=>askForPoolRelease(Channel);request();const ticker=setInterval(request,nagMs);
 try{return await locks.request(ORIGIN_POOL_LOCK,{signal:AbortSignal.timeout(timeout)},async()=>{clearInterval(ticker);return fn()})}finally{clearInterval(ticker)}
}
// Safari's SAH implementation can temporarily fail even after the logical
// lock is obtained. Only retry the precise resource error at the acquisition
// boundary, never SQL, journal replay, metadata corruption, or writes.
export const transientSAH=e=>e?.name==='UnknownError'||(e?.name==='Error'&&/unknown transient reason/i.test(String(e.message||'')));
export async function retryPoolAcquisition(fn,{delays=[125,350,800,1600,2600],sleep=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 for(let attempt=0;;attempt++){try{return await fn(attempt)}catch(e){if(attempt>=delays.length||!transientSAH(e))throw e;await sleep(delays[attempt])}}
}
