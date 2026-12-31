import {citylessContract} from './cityless-expedition.js';
// Portable, full campaign backups. Never touches localStorage, network or the
// live archive: only the caller may persist an explicitly confirmed import.
import {packValue,unpackValue} from './world-saves.js?v=92-culture'
import {MAX_SOURCE} from './mods.js?v=96-journeys'

export const BACKUP_MAX_BYTES=32*1024*1024
const FORMAT='chrono-traveller-backup',MAX_DEPTH=100,MAX_SLOTS=24_000_000,MAX_EXPANDED=80_000_000
const encoder=new TextEncoder(),reserved=new Set(['__proto__','prototype','constructor'])
const own=(o,k)=>Object.hasOwn(o,k)
const record=o=>!!o&&typeof o==='object'&&!Array.isArray(o)
const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max
const finite=v=>typeof v==='number'&&Number.isFinite(v)
const string=(v,max=4096)=>typeof v==='string'&&v.length<=max
const list=(v,max=16384)=>Array.isArray(v)&&v.length<=max
const fail=msg=>{throw Error(msg)}
const assert=(truth,msg)=>{if(!truth)fail(msg)}
const plainScalar=v=>v===null||typeof v==='boolean'||finite(v)||typeof v==='string'
const keyValid=k=>string(k,1024)&&!reserved.has(k)
const limitText=text=>{
 assert(typeof text==='string','Choose a JSON campaign backup.')
 assert(text.length<=BACKUP_MAX_BYTES&&encoder.encode(text).length<=BACKUP_MAX_BYTES,'Backup exceeds the 32 MiB file limit.')
}

// A seal over everything the file says, so a file that changed on its way
// (a bad copy, a full disk, an edit) is noticed before it replaces a campaign.
// It guards against accidents, not against someone who wants to cheat.
const DAMAGED='This backup file is damaged: something in it has changed since it was made. Your campaign was not touched. Try another copy of the file.'
function seal(mode,created,packed){
 const s=mode+'|'+created+'|'+packed;let a=2166136261,b=0x9e3779b9
 for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,2246822519)}
 return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')
}

// Packed saves may contain compressed integer runs and shared subtrees. Check
// *before* allocating them, including expanded cost (a tiny malicious graph
// can otherwise cause enormous allocations during load/render/intern).
function checkPacked(p){
 assert(p?.packed===1&&list(p.nodes,1_000_000)&&list(p.shapes,20_000),'Unsupported packed save.')
 let slots=0;const depth=[],weight=[]
 for(const shape of p.shapes){
  assert(list(shape,4096)&&shape.every(keyValid)&&new Set(shape).size===shape.length,'Invalid packed object keys.')
  if((slots+=shape.length)>MAX_SLOTS)fail('Backup data is too large.')
 }
 function ref(v,i){
  if(plainScalar(v))return [0,1]
  assert(Array.isArray(v)&&v.length===1&&integer(v[0],0,i-1),'Invalid packed reference.')
  return [depth[v[0]],weight[v[0]]]
 }
 for(let i=0;i<p.nodes.length;i++){
  const row=p.nodes[i];assert(Array.isArray(row)&&row.length>0,'Invalid packed row.')
  const tag=row[0];let d=1,w=1
  if(tag==='r'){
   assert(row.length%2===1,'Invalid packed integer run.')
   let n=0
   for(let j=1;j<row.length;j+=2){
    const start=row[j],length=row[j+1]
    assert(integer(start)&&integer(length,1,16384)&&Number.isSafeInteger(start+length-1),'Invalid packed integer run.')
    n+=length;assert(n<=16384,'Packed integer run too long.')
   }
   slots+=n;w+=n
  }else{
   assert(tag==='a'||integer(tag,0,p.shapes.length-1),'Invalid packed row type.')
   if(tag!=='a')assert(row.length===p.shapes[tag].length+1,'Invalid packed object.')
   slots+=row.length-1
   for(let j=1;j<row.length;j++){const [child,n]=ref(row[j],i);d=Math.max(d,child+1);w+=n;if(w>MAX_EXPANDED)fail('Backup expanded data is too large.')}
  }
  assert(d<=MAX_DEPTH&&slots<=MAX_SLOTS&&w<=MAX_EXPANDED,'Backup data is too large or too deeply nested.')
  depth.push(d);weight.push(w)
 }
 ref(p.root,p.nodes.length)
}
function readPacked(p){checkPacked(p);return unpackValue(p)}

// Raw legacy JSON receives the same plain-data, depth and allocation limits.
function validateRaw(root){
 const pending=[[root,0]];let slots=0
 while(pending.length){
  const [v,d]=pending.pop()
  if(plainScalar(v))continue
  assert(record(v)||Array.isArray(v),'Invalid JSON value.')
  assert(d<=MAX_DEPTH,'Backup data is too deeply nested.')
  const keys=Object.keys(v);slots+=keys.length
  assert(slots<=MAX_SLOTS,'Backup data is too large.')
  for(const k of keys){assert(keyValid(k),'Invalid object key.');pending.push([v[k],d+1])}
  Object.freeze(v)
 }
}

function validateState(s){
 assert(record(s)&&integer(s.seed,0,2147483647)&&integer(s.turn,1,1_000_000)&&integer(s.nextId,1),'Invalid campaign turn or seed.')
 let n=285
 if(s.world!==undefined){
  const w=s.world
  assert(record(w)&&integer(w.w,8,128)&&integer(w.h,8,128)&&w.generator===1&&integer(w.land,0,15),'Unsupported world geometry.')
  n=w.w*w.h
  assert(list(w.starts,17)&&w.starts.length>0&&w.starts.every(x=>integer(x,0,n-1))&&list(w.regions,17)&&w.regions.length===w.starts.length&&w.regions.every(x=>string(x,128)),'Invalid world starting positions.')
 }
 const tile=x=>integer(x,0,n-1),id=x=>integer(x,1)
 const unit=u=>record(u)&&id(u.id)&&tile(u.tile)&&string(u.type,128)&&finite(u.mp)
 const city=c=>record(c)&&id(c.id)&&tile(c.tile)&&string(c.name,512)&&finite(c.pop)&&finite(c.food)&&finite(c.production)&&list(c.buildings,1024)&&c.buildings.every(x=>string(x,128))&&(c.project===null||c.project===undefined||string(c.project,128))
 assert(list(s.cities,n)&&s.cities.every(city)&&list(s.units,20000)&&s.units.every(unit),'Invalid cities or units.')
 assert(list(s.rivals,16)&&s.rivals.every(r=>record(r)&&string(r.name,512)&&list(r.cities,n)&&r.cities.every(city)&&(r.units===undefined||list(r.units,20000)&&r.units.every(unit))&&(r.explored===undefined||list(r.explored,n)&&r.explored.every(tile))),'Invalid rival civilization.')
 for(const k of ['sites','explored'])assert(list(s[k],n)&&s[k].every(tile),'Invalid explored terrain.')
 assert(record(s.improvements)&&Object.keys(s.improvements).every(k=>tile(Number(k))&&string(s.improvements[k],128)),'Invalid land improvements.')
 assert(list(s.techs,4096)&&s.techs.every(x=>string(x,128))&&(s.research===null||string(s.research,128)),'Invalid research.')
 assert([s.gold,s.science,s.score].every(finite)&&string(s.victory,4096)&&list(s.log,2000)&&s.log.every(l=>record(l)&&integer(l.turn,1)&&string(l.text,8192)),'Invalid resources or chronicle.')
 if(own(s,'gateSites'))assert(list(s.gateSites,n)&&s.gateSites.every(tile),'Invalid gateway positions.')
 if(own(s,'cityless'))assert(!!citylessContract(s)&&!s.cities.length&&!s.rivals.length&&!s.units.some(u=>u.type==='settler'),'Invalid cityless expedition.');
 if(own(s,'ruleKey'))assert(string(s.ruleKey,128),'Invalid rules reference.')
 // Older saves legitimately lack some optional systems. Do not migrate or
 // synthesize their fields during this purely informational preview.
 if(own(s,'expeditions'))assert(list(s.expeditions,n)&&s.expeditions.every(e=>record(e)&&string(e.world,128)&&integer(e.turn,1)&&integer(e.choice,0,32)),'Invalid expedition history.')
}

// Return a summary without interpreting rule source, loading the world, or
// modifying (possibly shared and frozen) snapshots. Validate every fork and
// retained chapter, not just the visible head.
export function campaignBackupStats(a){
 assert(record(a)&&a.version===1,'Unsupported campaign save version.')
 const visited=new WeakSet(),stats={chapters:0,timelines:0,snapshots:0,rules:0}
 function book(b){
  assert(record(b)&&list(b.branches,8)&&b.branches.length>0&&integer(b.active,0,b.branches.length-1),'Invalid timeline archive.')
  stats.chapters++;stats.timelines+=b.branches.length
  for(const branch of b.branches){
   assert(record(branch)&&string(branch.name,512)&&list(branch.history,2000)&&branch.history.length>0,'Invalid timeline history.')
   stats.snapshots+=branch.history.length
   assert(stats.snapshots<=16000,'Too many saved turns.')
   for(const s of branch.history){if(record(s)&&visited.has(s))continue;validateState(s);visited.add(s)}
  }
 }
 book(a)
 if(a.saga!==undefined){
  const s=a.saga
  assert(record(s)&&s.version===1&&string(s.active,64)&&/^[a-z][a-z0-9-]*$/.test(s.active)&&integer(s.rootSeed,0,2147483647)&&record(s.worlds)&&record(s.completed),'Invalid saga archive.')
  assert(!own(s.worlds,s.active)&&Object.keys(s.worlds).length<=15&&Object.keys(s.completed).length<=16,'Invalid saga chapters.')
  for(const [id,b] of Object.entries(s.worlds)){assert(/^[a-z][a-z0-9-]{0,63}$/.test(id),'Invalid saga chapter.');book(b)}
  for(const [id,entry] of Object.entries(s.completed))assert(/^[a-z][a-z0-9-]{0,63}$/.test(id)&&record(entry)&&integer(entry.turn,1)&&record(entry.memory)&&record(entry.carried),'Invalid completed saga record.')
 }
 const checkGearTree=t=>t===undefined||record(t)&&t.version===1&&list(t.unlocked,32)&&t.unlocked.every(x=>string(x,64))&&(t.selected===null||string(t.selected,64));
 assert(checkGearTree(a.saga?.gearTree),'Invalid Sanctuary gear tree.');
 if(a.legacyProfile!==undefined){
  const p=a.legacyProfile;
  assert(checkGearTree(p?.gearTree),'Invalid Sanctuary gear tree.');
  assert(record(p)&&p.version===1&&record(p.receipts)&&record(p.mastery)&&p.mastery.version===1&&list(p.mastery.unlocked,128)&&p.mastery.unlocked.every(x=>string(x,128)),'Invalid Atlas travel profile.');
  assert(Object.keys(p.receipts).length<=8192&&Object.entries(p.receipts).every(([k,v])=>/^earth:\d{1,10}\|(stranded|first-gate|roads|archive|far-shore|home)$/.test(k)&&list(v,4096)&&v.every(x=>string(x,256))),'Invalid travel receipt.');
 }
 if(a.rules!==undefined){
  assert(record(a.rules)&&Object.keys(a.rules).length<=128,'Invalid saved Sprout rules.')
  for(const [key,source] of Object.entries(a.rules)){
   assert(keyValid(key)&&typeof source==='string'&&source.trim()&&source.length<=MAX_SOURCE&&encoder.encode(source).length<=MAX_SOURCE,'Invalid saved Sprout rules.')
   stats.rules++
  }
 }
 const s=a.branches[a.active].history.at(-1)
 assert(s.cities.length||s.landing||s.victory||citylessContract(s),'Backup has no readable current civilization.')
 return Object.freeze({...stats,turn:s.turn,seed:s.seed,cityCount:s.cities.length,size:s.world?.size||'compact',chapter:a.saga?.active??null,branch:a.branches[a.active].name})
}

export function makeCampaignBackup(a,{practice=false,now=new Date()}={}){
 // No saveText(): it deliberately trims history to fit localStorage.
 const packed=packValue(a),mode=practice?'practice':'main',created=now.toISOString()
 const text='{"format":"'+FORMAT+'","version":1,"mode":"'+mode+'","created":'+JSON.stringify(created)+',"seal":"'+seal(mode,created,packed)+'","archive":'+packed+'}'
 limitText(text)
 // The player learns now, and not on the day it is needed, that a file this
 // reader would refuse can't bring the campaign back.
 checkPacked(JSON.parse(packed))
 return text
}

const prepared=new WeakSet()
export function prepareCampaignBackup(text){
 limitText(text)
 let parsed;try{parsed=JSON.parse(text)}catch{fail('Invalid JSON campaign backup. The file is damaged or incomplete. Your campaign was not touched.')}
 let sourceMode='unknown',created=null,payload=parsed
 if(own(parsed??{},'format')){
  assert(parsed.format===FORMAT&&parsed.version===1&&['main','practice'].includes(parsed.mode),'Unsupported backup format.')
  assert(string(parsed.created,64)&&Number.isFinite(Date.parse(parsed.created)),'Invalid backup date.')
  sourceMode=parsed.mode;created=parsed.created;payload=parsed.archive
  // Backups made before the seal have none, and open as they always did.
  if(own(parsed,'seal'))assert(parsed.seal===seal(sourceMode,created,JSON.stringify(payload)),DAMAGED)
 }
 let archive
 if(record(payload)&&own(payload,'packed'))archive=readPacked(payload)
 else{validateRaw(payload);archive=payload}
 const preview=Object.freeze({...campaignBackupStats(archive),sourceMode,created,bytes:encoder.encode(text).length})
 const result=Object.freeze({archive,preview});prepared.add(result);return result
}

export const campaignRestoreLabel=practice=>practice?'Replace practice campaign':'Replace main campaign'
export async function confirmCampaignBackup(candidate,{practice=false,confirmation,restore}={}){
 assert(prepared.has(candidate),'Read and validate a backup before restoring.')
 assert(confirmation===campaignRestoreLabel(practice),'Confirm which campaign to replace.')
 assert(typeof restore==='function','No campaign storage destination.')
 // Only the host decides how to persist. An imported file CANNOT select a
 // storage key, leave Practice mode, or write to another campaign.
 const restored=await restore(candidate.archive,{practice:!!practice,preview:candidate.preview})
 if(restored===false)fail('Could not restore the backup. Your previous campaign was not replaced.')
 return restored
}

export async function readCampaignBackup(file){
 assert(file&&typeof file.text==='function'&&integer(file.size,1,BACKUP_MAX_BYTES),'Choose a JSON backup no larger than 32 MiB.')
 return prepareCampaignBackup(await file.text())
}

export function downloadCampaignBackup(a,{practice=false,now=new Date(),document=globalThis.document,url=globalThis.URL}={}){
 const text=makeCampaignBackup(a,{practice,now}),date=now.toISOString().replace(/[:.]/g,'-')
 const filename='chrono-'+(practice?'practice-':'campaign-')+date+'.json'
 const blob=new Blob([text],{type:'application/json'}),href=url.createObjectURL(blob),link=document.createElement('a')
 link.href=href;link.download=filename;link.hidden=true;document.body.append(link)
 try{link.click()}finally{link.remove();setTimeout(()=>url.revokeObjectURL(href),60000)}
 return {filename,bytes:blob.size}
}

// The caller owns the dialog. Native DOM keeps backup-supplied labels entirely
// inert. A selected file is merely a preview; a separate explicit button is
// the only route to the caller's atomic replacement callback.
export function mountCampaignBackup(host,{getArchive,practice=false,restore}={}){
 const doc=host.ownerDocument,element=(tag,text)=>{const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;return n}
 const destination=practice?'Practice':'Main'
 const intro=element('p','Keep a portable copy of every saved branch, saga chapter and rule version. Nothing leaves your device.')
 const download=element('button','Download full backup');download.type='button';download.className='choice primary'
 const input=element('input');input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','Choose campaign backup')
 const heading=element('h3','Restore into '+destination)
 const hint=element('p','Choose a file to inspect it. It will not replace the current campaign until you confirm below.')
 const summary=element('div'),status=element('p');status.setAttribute('role','status')
 const confirm=element('button',campaignRestoreLabel(practice));confirm.type='button';confirm.className='choice';confirm.disabled=true;confirm.hidden=true
 host.replaceChildren(intro,download,heading,hint,input,summary,status,confirm)
 let selected=null,ticket=0,busy=false
 download.onclick=()=>{
  try{const result=downloadCampaignBackup(getArchive(),{practice});status.textContent='Backup created · '+(result.bytes/1048576).toFixed(1)+' MiB.'}
  catch(err){status.textContent=err.message||'Unable to export backup.'}
 }
 input.onchange=async()=>{
  if(busy)return
  const seq=++ticket,file=input.files?.[0];selected=null;summary.replaceChildren();confirm.hidden=true;confirm.disabled=true
  if(!file){status.textContent='No backup selected.';return}
  status.textContent='Checking backup…'
  try{
   const candidate=await readCampaignBackup(file);if(seq!==ticket||!host.isConnected)return
   selected=candidate;const p=candidate.preview
   const details=element('p',p.sourceMode==='unknown'?'Legacy backup · origin unknown':'From '+(p.sourceMode==='practice'?'Practice':'Main')+' campaign')
   const counts=element('p','Turn '+p.turn+' · '+(p.chapter?p.chapter.replace(/-/g,' ')+' · ':'')+p.size+' world · seed '+p.seed)
   const totals=element('p',p.chapters+' world'+(p.chapters===1?'':'s')+' · '+p.timelines+' timelines · '+p.snapshots+' stored snapshots')
   const warning=element('p','This replaces your '+destination.toLowerCase()+' campaign. Download the existing campaign first if you want to keep it.')
   warning.className='warning'
   summary.replaceChildren(details,counts,totals,warning)
   if(p.sourceMode===(practice?'practice':'main'))summary.append(element('p','Already-banked Atlas travel marks in this campaign slot are kept. Duplicate chapter receipts count once.'))
   if(p.rules)summary.append(element('p','Includes '+p.rules+' editable Sprout rule version'+(p.rules===1?'':'s')+'. Restore only backups you trust.'))
   if(p.sourceMode!=='unknown'&&p.sourceMode!==(practice?'practice':'main'))summary.append(element('p','The source and destination differ. Only the '+destination.toLowerCase()+' campaign will be replaced.'))
   status.textContent='Validated structure. Ready to restore.';confirm.hidden=false;confirm.disabled=false
  }catch(err){if(seq===ticket&&host.isConnected)status.textContent=err.message||'Could not read this backup.'}
 }
 confirm.onclick=async()=>{
  if(!selected||busy||confirm.disabled)return
  busy=true;confirm.disabled=true;input.disabled=true;download.disabled=true;status.textContent='Restoring campaign…'
  try{await confirmCampaignBackup(selected,{practice,confirmation:confirm.textContent,restore});selected=null;confirm.hidden=true;summary.replaceChildren();input.value='';status.textContent='Campaign restored.'}
  catch(err){status.textContent=err.message||'Restore failed. Your prior campaign remains unchanged.';confirm.disabled=false}
  finally{busy=false;input.disabled=false;download.disabled=false}
 }
 return host
}
