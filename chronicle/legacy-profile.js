// Atlas's records travel between campaigns, not the old civilizations.
// One receipt per seed and completed chapter. Reopening a branch, restoring
// an older same-campaign backup, or repeating a seed cannot multiply marks.
import {parallelMarks} from './parallel-histories.js?v=99-harvest'
export const runKey=saga=>Number.isInteger(saga?.rootSeed)&&saga.rootSeed>=0&&saga.rootSeed<=2147483647?'earth:'+saga.rootSeed:null
const validRun=id=>typeof id==='string'&&/^earth:\d{1,10}$/.test(id)&&Number(id.slice(6))<=2147483647
const validChapter=id=>['stranded','first-gate','roads','archive','far-shore','home'].includes(id)
const validMark=x=>typeof x==='string'&&x.length<=256&&(/^(crossing|discovery|world|city|pact|mastery|project|jump):/.test(x)||/^field-cache:(stranded|first-gate|roads|archive|far-shore|home):(sun-seal|star-lens|hourglass)$/.test(x)||/^field-return:(stranded|first-gate|roads|archive|far-shore|home)$/.test(x))
export function ledgerOf(archive){
 const out={};
 function record(id,chapter,marks){
  if(!validRun(id)||!validChapter(chapter)||!Array.isArray(marks))return;
  const key=id+'|'+chapter;
  // First recorded chapter is authoritative. Never union mutually exclusive
  // timelines to generate rewards. A stale import cannot remove newer data.
  if(!Object.hasOwn(out,key))out[key]=[...new Set(marks.filter(validMark))].sort();
 }
 for(const [key,marks] of Object.entries(archive?.legacyProfile?.receipts??{})){const [id,chapter,...extra]=key.split('|');if(!extra.length)record(id,chapter,marks)}
 if(archive?.saga?.parallel){const id=runKey(archive.saga);for(const [chapter,entry] of Object.entries(archive.saga.completed??{}))record(id,chapter,entry?.parallelMarks)}
 return out
}
const gearProfile=raw=>raw?.version===1&&Array.isArray(raw.unlocked)?{version:1,unlocked:[...new Set(raw.unlocked.filter(t=>typeof t==='string'&&t.length<=64))].slice(0,32),selected:typeof raw.selected==='string'&&raw.selected.length<=64?raw.selected:null}:null;
export function profileOf(archive){
 const receipts=ledgerOf(archive),mastery=archive?.saga?.parallel?archive.saga.mastery??archive.legacyProfile?.mastery:archive?.legacyProfile?.mastery;
 const gearTree=gearProfile(archive?.saga?.gearTree??archive?.legacyProfile?.gearTree);return {version:1,receipts,mastery:{version:1,unlocked:Array.isArray(mastery?.unlocked)?[...mastery.unlocked]:[]},...(gearTree?{gearTree}:{})}
}
export function lifetimeMarks(archive){return Object.values(ledgerOf(archive)).reduce((n,marks)=>n+marks.length,0)}
export function bankUnfinished(archive,state){
 const p=profileOf(archive),saga=archive?.saga,id=runKey(saga);
 if(!saga?.parallel||!id)return p;
 const candidates={...Object.fromEntries(Object.entries(saga.worlds??{}).map(([ch,b])=>[ch,b.branches?.[b.active]?.history?.at(-1)])),[saga.active]:state};
 for(const [chapter,head] of Object.entries(candidates)){
  if(!validChapter(chapter)||!head)continue;
  const key=id+'|'+chapter;
  if(Object.hasOwn(p.receipts,key))continue;
  // Withdrawal only banks actual work, not a free crossing mark.
  const marks=parallelMarks(head,chapter).filter(m=>!m.startsWith('crossing:'));
  if(marks.length)p.receipts[key]=marks;
 }
 return p
}
export function mergeTravelProfiles(current,incoming){
 const a=profileOf(current),b=profileOf(incoming);
 // A restore does not erase already-banked achievements. If this device has
 // seen a chapter before, its first receipt wins, not alternative branches.
 const gearTree=a.gearTree||b.gearTree?{version:1,unlocked:[...new Set([...(a.gearTree?.unlocked||[]),...(b.gearTree?.unlocked||[])])],selected:a.gearTree?a.gearTree.selected:b.gearTree?.selected??null}:null;return {version:1,receipts:{...b.receipts,...a.receipts},mastery:{version:1,unlocked:[...new Set([...a.mastery.unlocked,...b.mastery.unlocked])]},...(gearTree?{gearTree}:{})}
}
