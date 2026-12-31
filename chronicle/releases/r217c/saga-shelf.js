// Full chronological archives live in IndexedDB. localStorage is a compatible
// emergency copy, with a marker *inside* the existing packed save envelope.
// The marker commits atomically with that copy; the older reader ignores it.
// No imported data, filenames, or changes to a user's save are sent anywhere.
import {bigArchive,packValue,unpackValue} from './world-saves.js?v=92-culture';

const DB='chronicle-shelf-v1',STORE='archives',ROOM=3_600_000;
const errorText=e=>String(e?.message||e||'Storage unavailable');
const failure=(code,message)=>Object.assign(new Error(message),{code});
const defaultID=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function defaultStorage(){try{return globalThis.localStorage}catch{return null}}
const bookOK=b=>!!b&&Array.isArray(b.branches)&&b.branches.length>0&&Number.isInteger(b.active)&&b.active>=0&&b.active<b.branches.length&&b.branches.every(v=>Array.isArray(v.history)&&v.history.length&&v.history.at(-1)&&typeof v.history.at(-1)==='object');
export function shelfArchiveOK(a){
 if(a?.version!==1||!bookOK(a))return false;
 if(a.saga&&(!a.saga.worlds||typeof a.saga.active!=='string'||!Object.values(a.saga.worlds).every(bookOK)))return false;
 return true
}
function fingerprint(text){
 if(text==null)return null;
 // Comparison only (not security/authentication). No need to retain a second
 // potentially multi-megabyte copy of the old local save in memory or IDB.
 let a=2166136261,b=5381;
 for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}
 return text.length+':'+(a>>>0).toString(36)+':'+(b>>>0).toString(36)
}
function localRead(storage,key,validate){
 let raw=null;
 try{if(!storage)throw new Error('localStorage unavailable');raw=storage.getItem(key)}catch(e){return {raw:null,hash:null,archive:null,marker:null,unavailable:true,error:errorText(e)}}
 if(raw==null)return {raw:null,hash:null,archive:null,marker:null};
 const hash=fingerprint(raw);
 try{
  const parsed=JSON.parse(raw),marker=parsed?.packed===1&&parsed.shelf?.version===1?parsed.shelf:null,archive=parsed?.packed?unpackValue(parsed):parsed;
  if(!validate(archive))throw new Error('Save is incomplete');
  return {raw,hash,archive,marker}
 }catch(e){return {raw,hash,archive:null,marker:null,error:errorText(e)}}
}
const readLocalHead=(storage,key)=>{
 try{if(!storage)throw new Error('localStorage unavailable');return {hash:fingerprint(storage.getItem(key))}}catch(e){return {unavailable:true,error:errorText(e)}}
};
const trimBook=(book,keep)=>({...book,branches:book.branches.map(b=>({...b,history:b.history.slice(-keep)}))});
function trimArchive(a,keep){
 const copy=trimBook(a,keep);
 if(a.saga)copy.saga={...a.saga,worlds:Object.fromEntries(Object.entries(a.saga.worlds).map(([id,b])=>[id,trimBook(b,keep)]))};
 return copy
}
// Play that began from the short emergency copy, put back on the full history it
// came from. Every book is found by its chapter, every branch by its place, and
// only turns older than the short copy's first are added. A new campaign is left alone.
function rejoin(full,played){
 const books=a=>({...(a.saga?.worlds||{}),[a.saga?.active??'']:a}),older=books(full);
 const book=(b,id)=>{const was=older[id]??(id==='stranded'?older['']:null);return was?{...b,branches:b.branches.map((v,i)=>{
  const h=was.branches[i]?.history,first=v.history[0];
  return h&&was.branches[i].name===v.name&&h[0].seed===first.seed?{...v,history:[...h.filter(s=>s.turn<first.turn),...v.history].slice(-Math.max(100,v.history.length))}:v
 })}:b};
 const out=book(played,played.saga?.active??'');
 return played.saga?{...out,saga:{...played.saga,worlds:Object.fromEntries(Object.entries(played.saga.worlds).map(([id,b])=>[id,book(b,id)]))}}:out
}
function historyDepth(a){
 const books=[a,...Object.values(a.saga?.worlds||{})];
 return Math.max(...books.flatMap(b=>b.branches.map(branch=>branch.history.length)))
}
// Only a single current turn head may be checkpointed. Historical snapshots,
 // other branches, chapter metadata and rules remain in the full archive.
function headSlot(a){const b=a?.branches?.[a.active],head=b?.history?.at(-1);return head?{active:a.active,name:b.name,world:a.saga?.active??null,seed:head.seed,turn:head.turn,ruleKey:head.ruleKey??null,depth:b.history.length}:null}
const sameSlot=(a,b)=>JSON.stringify(headSlot(a))===JSON.stringify(headSlot(b));
const headHash=a=>fingerprint(packValue(a.branches[a.active].history.at(-1)));
function sameHistory(a,b){
 if(!a||!b||!sameSlot(a,b)||a.branches.length!==b.branches.length)return false;
 if(Object.keys({...a,...b}).some(k=>k!=='branches'&&a[k]!==b[k]))return false;
 return a.branches.every((v,i)=>i!==a.active?v===b.branches[i]:Object.keys({...v,...b.branches[i]}).every(k=>k==='history'||v[k]===b.branches[i][k])&&v.history.slice(0,-1).every((h,j)=>h===b.branches[i].history[j]))
}
function withHead(a,head){const b=a.branches[a.active];return {...a,branches:a.branches.map((v,i)=>i===a.active?{...b,history:[...b.history.slice(0,-1),head]}:v)}}
// Fork receipts reference an already durable snapshot. They contain no copied
// archive, and can only append the canonical unmodified prefix of one branch.
function forkPrefix(a,from,index){
 if(!Number.isInteger(from)||from!==a.active||!Number.isInteger(index)||index<0||a.branches.length>=8||!a.branches[from]?.history[index])return null;
 return {name:'Fork '+a.branches.length,history:a.branches[from].history.slice(0,index+1)}
}
const snapshotHash=s=>fingerprint(packValue(s));
const exactBase=(a,b)=>sameHistory(a,b)&&headHash(a)===headHash(b);
function isPlainFork(before,after,from,index){
 const prefix=forkPrefix(before,from,index),n=before.branches.length;
 if(!prefix||after.active!==n||after.branches.length!==n+1)return false;
 if(Object.keys({...before,...after}).some(k=>!['active','branches'].includes(k)&&before[k]!==after[k]))return false;
 const b=after.branches[n];
 return before.branches.every((v,i)=>v===after.branches[i])&&Object.keys(b).length===2&&b.name===prefix.name&&b.history.length===prefix.history.length&&b.history.every((v,i)=>v===prefix.history[i])
}
const envelope=(a,marker)=>packValue(a).slice(0,-1)+',"shelf":'+JSON.stringify(marker)+'}';

// Standalone browser adapter. write() resolves ONLY on transaction completion,
// never on put success. A stale tab cannot overwrite a newer committed record.
export function indexedShelfBackend(indexedDB=globalThis.indexedDB,{openTimeout=2500,transactionTimeout=15000}={}){
 let opening=null;
 function database(){
  if(opening)return opening;
  if(!indexedDB?.open)return Promise.reject(failure('unavailable','IndexedDB unavailable'));
  opening=new Promise((resolve,reject)=>{
   let request,settled=false;
   const finish=(err,value)=>{if(settled){if(value)value.close();return}settled=true;clearTimeout(timer);err?reject(err):resolve(value)};
   const timer=setTimeout(()=>finish(failure('unavailable','IndexedDB open timed out')),openTimeout);
   try{request=indexedDB.open(DB,1)}catch(e){finish(e);return}
   request.onupgradeneeded=()=>{try{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE)}catch(e){try{request.transaction.abort()}catch{}finish(e)}};
   request.onblocked=()=>finish(failure('unavailable','IndexedDB upgrade blocked'));
   request.onerror=()=>finish(request.error||failure('unavailable','IndexedDB open failed'));
   request.onsuccess=()=>{const db=request.result,mine=opening,drop=()=>{if(opening===mine)opening=null};db.onversionchange=()=>{db.close();drop()};db.onclose=drop;finish(null,db)}
  });
  opening.catch(()=>{opening=null});return opening
 }
 // A phone may end the database process while the game is in the background. The
 // open connection is then dead for good, so drop it and try once on a new one.
 // Repeating a write is safe: it only replaces the record it expects to find.
 const DEAD=new Set(['InvalidStateError','UnknownError','AbortError','TransactionInactiveError']);
 async function transact(mode,operate){
  const held=opening;
  try{return await attempt(mode,operate)}catch(e){
   if(!held||!DEAD.has(e?.name))throw e;
   if(opening===held){held.then(db=>db.close()).catch(()=>{});opening=null}
   return attempt(mode,operate)
  }
 }
 async function attempt(mode,operate){
  const db=await database();
  return new Promise((resolve,reject)=>{
   let tx,value,problem=null,settled=false;
   const finish=(err,result)=>{if(settled)return;settled=true;clearTimeout(timer);err?reject(err):resolve(result)};
   // A timed-out write may have committed. Do not report a safe retry or fall
   // back to another store without learning the outcome via a fresh load.
   const timer=setTimeout(()=>{try{tx?.abort()}catch{}finish(failure(mode==='readwrite'?'uncertain':'unavailable','IndexedDB transaction timed out'))},transactionTimeout);
   try{
    tx=db.transaction(STORE,mode);
    tx.oncomplete=()=>finish(null,value);
    tx.onabort=()=>finish(problem||tx.error||failure('aborted','IndexedDB transaction aborted'));
    tx.onerror=()=>{problem=problem||tx.error};
    operate(tx.objectStore(STORE),v=>{value=v},e=>{problem=e;try{tx.abort()}catch{finish(e)}})
   }catch(e){try{tx?.abort()}catch{}finish(e)}
  })
 }
 return {
  async read(key){return transact('readonly',(s,done)=>{const r=s.get(key);r.onsuccess=()=>done(r.result??null)})},
  async write(key,record,expectedId){return transact('readwrite',(s,done,abort)=>{
   const get=s.get(key);
   get.onsuccess=()=>{
    if(get.result&&get.result.id===record.id){done(record.id);return} // The first try did commit.
    if((get.result?.id??null)!==expectedId){abort(failure('conflict','A different tab saved this world. Reload before saving.'));return}
    try{const put=s.put(record,key);put.onsuccess=()=>done(record.id)}catch(e){abort(e)}
   }
  })}
 }
}

// Source order after a crash:
// - If the local envelope or pre-transaction fingerprint matches the committed
//   IDB record, IDB wins (including a crash before the emergency copy update).
// - A *full* local save made after a definite IDB failure can be newer.
// - A trimmed fallback is NEVER promoted over an available full IDB save.
export function createSagaShelf({key,storage=defaultStorage(),indexedDB=globalThis.indexedDB,backend=indexedShelfBackend(indexedDB),validate=shelfArchiveOK,room=ROOM,idFactory=defaultID}={}){
 if(typeof key!=='string'||!key)throw new TypeError('Shelf requires a save key');
 let tail=Promise.resolve(),loaded=false,revision=null,revisionKnown=false,seenHash=null,seenMarker=null,blocked=false,unsure=null,short=null,whole=null;
 const pendingKey=key+':turn-head-v1';let lastSaved=null,lastSavedId=null,pendingWrite=null,seenPending=null,checkpointGeneration=0;
 const pendingRead=()=>{try{return storage?.getItem(pendingKey)??null}catch{return null}};
 function clearCheckpoint(raw){if(raw===null||pendingRead()!==raw)return;try{storage.removeItem(pendingKey);seenPending=null}catch{}}
 function recoverHead(result,id,localHash){
  lastSaved=result.archive;lastSavedId=id;seenPending=pendingRead();
  if(!seenPending||!result.archive||result.blocked||result.trimmed)return result;
  try{
   const q=JSON.parse(seenPending),a=result.archive;
   if(q.version===2){
    const n=q.count;
    if(!Number.isInteger(n)||n<1||n>=8||!Number.isInteger(q.from)||q.from<0||q.from>=n||!Number.isInteger(q.index)||q.index<0||!Array.isArray(q.anchors)||q.anchors.length<1||q.anchors.length>2)throw Error('invalid fork receipt');
    const source=a.branches[q.from],snap=source?.history[q.index];
    if(!snap||snapshotHash(snap)!==q.snapshot)throw Error('missing fork snapshot');
    const found=q.anchors.some(v=>v.id===id&&v.hash===snapshotHash(source.history.at(-1))&&(id!==null||v.localHash===localHash));
    if(a.branches.length===n+1&&a.active===n&&a.branches[n].name==='Fork '+n&&a.branches[n].history.length===q.index+1&&a.branches[n].history.every((v,i)=>snapshotHash(v)===snapshotHash(source.history[i]))){clearCheckpoint(seenPending);return result}
    if(!found||a.branches.length!==n||a.active!==q.from||JSON.stringify(q.slot)!==JSON.stringify(headSlot(a)))throw Error('different fork revision');
    const prefix=forkPrefix(a,q.from,q.index),next={...a,active:n,branches:[...a.branches,prefix]};
    if(!prefix||!validate(next))throw Error('invalid fork');
    return {...result,archive:next,checkpointRecovered:true,warning:'Latest history branch recovered after an interrupted save.'}
   }
   const head=unpackValue(q.head);

   if(q.version!==1||JSON.stringify(q.slot)!==JSON.stringify(headSlot(a)))throw Error('different turn or branch');
   const hash=headHash(a),found=q.anchors.some(v=>v.id===id&&v.hash===hash&&(id!==null||v.localHash===localHash));
   if(hash===fingerprint(packValue(head))){clearCheckpoint(seenPending);return result}
   if(!found)throw Error('different save revision');
   const next=withHead(a,head);if(!validate(next)||!sameSlot(a,next))throw Error('invalid turn head');
   return {...result,archive:next,checkpointRecovered:true,warning:'Latest action recovered after an interrupted save.'}
  }catch{return {...result,checkpointConflict:true,warning:'A pending action belongs to another saved revision. Full history was kept.'}}
 }
 // This synchronous sidecar is small even with hundreds of saved turns. It
 // records the exact immutable result, never re-executes a gear charge, and
 // requires a known saved ancestor and unchanged historical structure.
 function checkpointHead(archive){
  if(!loaded||blocked||unsure||short||whole||!revisionKnown||!lastSaved||!sameHistory(lastSaved,archive))return false;
  const before=readLocalHead(storage,key);if(before.unavailable||before.hash!==seenHash||pendingRead()!==seenPending)return false;
  const anchors=[{id:lastSavedId,hash:headHash(lastSaved),localHash:before.hash}];
  if(pendingWrite&&sameHistory(pendingWrite.archive,archive))anchors.push({id:pendingWrite.id,hash:headHash(pendingWrite.archive),localHash:before.hash});
  try{
   const text=JSON.stringify({version:1,slot:headSlot(archive),anchors,head:JSON.parse(packValue(archive.branches[archive.active].history.at(-1)))});
   if(text.length>Math.min(room,500000))return false;
   storage.setItem(pendingKey,text);seenPending=text;checkpointGeneration++;return true
  }catch{return false}
 }
 function checkpointFork(before,after,from,index){
  if(!loaded||blocked||unsure||short||whole||!revisionKnown||!lastSaved||seenPending||!exactBase(lastSaved,before)||!isPlainFork(before,after,from,index))return false;
  if(pendingWrite&&!exactBase(pendingWrite.archive,before))return false;
  const observed=readLocalHead(storage,key);if(observed.unavailable||observed.hash!==seenHash||pendingRead()!==seenPending)return false;
  const anchors=[{id:lastSavedId,hash:headHash(lastSaved),localHash:observed.hash}];
  if(pendingWrite)anchors.push({id:pendingWrite.id,hash:headHash(pendingWrite.archive),localHash:observed.hash});
  try{
   const text=JSON.stringify({version:2,count:before.branches.length,from,index,slot:headSlot(before),snapshot:snapshotHash(before.branches[from].history[index]),anchors});
   if(text.length>4096||text.length>room)return false;
   storage.setItem(pendingKey,text);seenPending=text;checkpointGeneration++;return true
  }catch{return false}
 }
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 const localWrite=(text,hash)=>{
  // Another tab or the previous app version may have changed this key while
  // the IDB write happened. Never overwrite it blindly.
  const observed=readLocalHead(storage,key);
  if(observed.unavailable)return false;
  if(observed.hash!==hash)return false;
  try{storage.setItem(key,text);seenHash=fingerprint(text);return true}catch{return false}
 };
 const metadata=(id,parent,primary,trimmed)=>({version:1,id,parent,primary,trimmed});
 const validRecord=r=>!!r&&r.version===1&&typeof r.id==='string'&&validate(r.archive);
 async function loadNow(){
  const local=localRead(storage,key,validate);seenHash=local.hash;seenMarker=local.marker;seenPending=pendingRead();
  let full=null,shelfError='';
  try{full=await backend.read(key);revision=full?.id??null;revisionKnown=true}catch(e){revision=null;revisionKnown=false;shelfError=errorText(e)}
  loaded=true;blocked=false;unsure=short=whole=null;
  const good=validRecord(full);
  const localMatches=good&&(local.marker?.id===full.id||local.hash===full.baseHash);
  // A legacy writer may have made a different local save after our last
  // backup; honor it rather than resurrecting an old campaign, unless it is
  // explicitly a trimmed emergency copy.
  const localNewer=good&&local.archive&&!localMatches&&!local.marker?.trimmed&&(!local.marker||local.marker.primary==='local'||local.marker.parent===full.id);
  if(good&&!localNewer)return recoverHead({archive:full.archive,source:'indexeddb',trimmed:false,warning:'',blocked:false},full.id,local.hash);
  if(local.archive){
   const trimmed=!!local.marker?.trimmed;
   // Only explicit, informed recovery can replace full history. When the database
   // answers that it holds nothing, there is nothing left to protect.
   blocked=trimmed&&!(revisionKnown&&!full);if(blocked)short=local.marker.id;
   const warning=trimmed&&!blocked?'The browser lost the full history. Recent turns were recovered.':trimmed?'Full history is unavailable. This emergency copy contains recent turns only; reload to recover the shelf before saving.':
    localNewer?'A newer local save was recovered.':shelfError?'IndexedDB unavailable; loaded the local save.':full?'The full save is unreadable; the local save was recovered.':'';
   return recoverHead({archive:local.archive,source:trimmed?'fallback':'local',trimmed,warning,blocked},local.marker?.id??null,local.hash)
  }
  blocked=!!full||!!local.raw||local.unavailable||!!seenPending;
  return {archive:null,source:'none',trimmed:false,blocked,warning:blocked?'The existing campaign could not be read. Reload before starting a new one.':shelfError?'IndexedDB is unavailable.':'',error:blocked?(shelfError||local.error||'Invalid archive'):undefined}
 }
 const fail=(warning,code='storage')=>({ok:false,source:'none',warning,trimmed:false,code});
 async function compactFallback(archive,id,parent,baseHash){
  const depth=historyDepth(archive);
  // Long sagas avoid expensive repeated full-archive packing; IDB already
  // cloned the entire archive losslessly. Keep the most recent few turns per
  // timeline plus world heads, forks, completed chapters and stored rules.
  const first=bigArchive(archive)&&depth>8?8:depth;
  for(const keep of [...new Set([first,Math.min(first,3),1])]){
   const trimmed=keep<depth,marker=metadata(id,parent,'indexeddb',trimmed);
   let text;try{text=envelope(trimmed?trimArchive(archive,keep):archive,marker)}catch{continue}
   if(text.length>room)continue;
   if(localWrite(text,baseHash)){seenMarker=marker;return {ok:true,trimmed}}
   // Quota can be lower than our assumed room, so try a smaller copy if the
   // observed key is unchanged. A concurrent local write will reject them all.
  }
  return {ok:false,trimmed:true}
 }
 async function saveNow(archive,{replace=false}={},generation=checkpointGeneration){
  if(generation!==checkpointGeneration&&!replace)return {ok:true,source:'checkpoint',trimmed:false,warning:''};
  if(!validate(archive))return fail('Cannot save an incomplete campaign.','invalid');
  if(!loaded)await loadNow();
  if(unsure){
   // The last write never answered. Look which of the two records is there, then
   // go on from it, so one silent moment does not end saving until a reload.
   try{const found=(await backend.read(key))?.id??null;if(found===unsure.id||found===unsure.parent){revision=found;revisionKnown=true;blocked=false;unsure=null}}catch{}
  }
  if(short&&!replace){
   // The database was silent when the page opened. If it now holds the save that
   // the short copy was made from, go on from there with nothing left out.
   try{const found=await backend.read(key);if(found?.id===short&&validRecord(found)){whole=found.archive;revision=found.id;revisionKnown=true;blocked=false;short=null}}catch{}
  }
  if(replace)short=whole=null;
  if(blocked&&!replace)return fail('The full campaign is unavailable. Reload before saving or explicitly restore the emergency copy.','recovery-required');
  if(whole)archive=rejoin(whole,archive);
  const before=readLocalHead(storage,key);
  if(!before.unavailable&&(before.hash!==seenHash||pendingRead()!==seenPending))return fail('A different tab saved this world. Reload before saving.','conflict');
  const baseHash=before.unavailable?seenHash:before.hash;
  let parent=revisionKnown?revision:(seenMarker?.primary==='indexeddb'?seenMarker.id:seenMarker?.parent??null),id=idFactory(),reason='';
  try{
   if(!revisionKnown){
    const found=await backend.read(key),foundId=found?.id??null;
    // The DB was unavailable at load. If a different full copy has meanwhile
    // appeared, preserve it; ask for reload rather than silently replacing it.
    if(foundId&&foundId!==parent&&!replace)return fail('A full save has become available. Reload before saving.','conflict');
    revision=parent=foundId;revisionKnown=true
   }
   pendingWrite={id,archive};
   try{await backend.write(key,{version:1,id,baseHash,archive},parent)}finally{pendingWrite=null}
   revision=id;revisionKnown=true;blocked=false;unsure=null;lastSaved=archive;lastSavedId=id;
   let fallback={ok:false};try{fallback=await compactFallback(archive,id,parent,baseHash)}catch{}
   if(generation===checkpointGeneration)clearCheckpoint(seenPending);
   return {ok:true,source:'indexeddb',trimmed:false,fallback: fallback.ok?(fallback.trimmed?'compact':'full'):'unavailable',warning:fallback.ok?'':'Full history saved; the local emergency copy could not be refreshed.'}
  }catch(e){
   if(e?.code==='conflict'||e?.code==='uncertain'){blocked=e.code==='uncertain';if(blocked)unsure={id,parent};return fail(errorText(e),e.code)}
   reason=errorText(e)
  }
  // Definite failure only. Local fallback MUST fit *all* history. Never call
  // the old trimming packer on this path, and never replace a prior valid save
  // with a reduced one to pretend success.
  let text,marker=metadata(id,parent,'local',false);
  try{text=envelope(archive,marker)}catch(e){return fail('Full save failed: '+errorText(e))}
  if(text.length<=room&&localWrite(text,baseHash)){
   seenMarker=marker;blocked=false;lastSaved=archive;lastSavedId=id;if(generation===checkpointGeneration)clearCheckpoint(seenPending);return {ok:true,source:'local',trimmed:false,warning:'IndexedDB unavailable; full history saved locally.'}
  }
  return fail('Full history could not be saved. Your previous saved campaign remains intact. '+reason)
 }
 return {load:()=>serial(loadNow),save:(archive,opts)=>{const generation=checkpointGeneration;return serial(()=>saveNow(archive,opts,generation))},checkpointHead,checkpointFork,flush:()=>tail}
}
