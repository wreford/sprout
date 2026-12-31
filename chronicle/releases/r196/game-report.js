// Local diagnostics only. No network requests, free-text keystrokes, account data,
// unrelated site storage or cookies. A player explicitly chooses to share a file.
import {gameStorageKey,practiceMode} from './game-storage.js?v=96-journeys'
import {readSave,saveText} from './world-saves.js?v=92-culture'
export const TRACE_LIMIT=180
const REPORT_TARGET=3_600_000
const SETTINGS=['chronicle-reminders-v1','chronicle-waits-v1','chronicle-automation-v1','chrono-gold-reminders-v1','chrono-map-style']
const cut=(s,n=180)=>String(s??'').slice(0,n)
export function safeError(s){return cut(String(s??'').replace(/https?:\/\/[^\s)]+/g,'[url]').replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,'[email]'),300)}
export function storeTrace(events,event){return [...events.slice(-(TRACE_LIMIT-1)),event]}
function parse(s){try{return JSON.parse(s)}catch{return null}}
function get(storage,key,search){try{return storage.getItem(gameStorageKey(key,search))}catch{return null}}
// The report is a diagnostic snapshot, not a lossless campaign backup.
// Compare the exact included archive with the live source when it exists.
// A committed local save may already have lost earlier turns; do not guess.
function books(a){
 if(!a)return []
 return [{chapter:a.saga?.active??null,current:true,book:a},...Object.entries(a.saga?.worlds??{}).map(([chapter,book])=>({chapter,current:false,book}))]
}
function branches(book){return Array.isArray(book?.branches)?book.branches:[]}
function span(branch){
 const h=Array.isArray(branch?.history)?branch.history:[]
 return {snapshots:h.length,oldestTurn:h[0]?.turn??null,newestTurn:h.at(-1)?.turn??null}
}
export function availableSnapshots(a){return books(a).reduce((n,{book})=>n+branches(book).reduce((m,b)=>m+span(b).snapshots,0),0)}
function saveCoverage(original,included,chars){
 const source=original?'in-memory':'local-save',prior=books(original)
 const rows=books(included).map(({chapter,current,book})=>{
  const before=prior.find(x=>x.chapter===chapter&&x.current===current)?.book
  return {chapter,current,activeBranch:book?.active??null,branches:branches(book).map((b,index)=>{
   const old=before?.branches?.[index],original=old?span(old):null
   return {index,name:b?.name??null,original,included:span(b),omitted:original?original.snapshots-span(b).snapshots:null}
  })}
 })
 const includedSnapshots=availableSnapshots(included),originalSnapshots=original?availableSnapshots(original):null
 return {source,originalSnapshots,includedSnapshots,omittedSnapshots:originalSnapshots===null?null:originalSnapshots-includedSnapshots,
  saveChars:chars,targetChars:original?REPORT_TARGET:null,overTarget:original?chars>REPORT_TARGET:null,books:rows}
}
export function reportCoverageMessage(c){
 if(!c)return ''
 const suffix=c.overTarget?' The save payload exceeds the size target. The latest snapshot of every branch is retained.':''
 if(c.source==='local-save')return c.includedSnapshots+' saved snapshots included. Earlier snapshots may have been removed before this report; original count unknown.'
 if(c.omittedSnapshots>0)return c.includedSnapshots+' of '+c.originalSnapshots+' available snapshots included; '+c.omittedSnapshots+' older snapshots omitted to reduce the file size.'+suffix
 return (c.includedSnapshots===1?'The 1 snapshot':'All '+c.includedSnapshots+' snapshots')+' currently available in memory included.'+suffix
}
export function createGameReport({storage,search='',build='',events=[],liveArchive=null,environment={},now=new Date(),visible={}}){
 const raw=liveArchive?saveText(liveArchive,REPORT_TARGET):get(storage,'chronicle-v1-save',search);let packed=null,archive=null,saveError=null
 if(raw){try{packed=JSON.parse(raw);archive=readSave(raw)}catch(e){saveError=safeError(e.message)}}else saveError='No local campaign was found'
 const h=archive?.branches?.[archive.active]?.history,state=Array.isArray(h)?h.at(-1):null
 if(!saveError&&!state)saveError='No readable campaign snapshot was found'
 const coverage=state?saveCoverage(liveArchive,archive,raw.length):null
 const settings=Object.fromEntries(SETTINGS.map(k=>{const text=get(storage,k,search);return [k,k==='chrono-map-style'?cut(text,30):parse(text)]}))
 return {format:'chrono-traveller-report',schema:1,created:now.toISOString(),build,mode:practiceMode(search)?'practice':'campaign',
  environment:{width:Number(environment.width)||0,height:Number(environment.height)||0,pixelRatio:Number(environment.pixelRatio)||1,browser:cut(environment.browser,180)},
  summary:state?{turn:state.turn,seed:state.seed,campaign:state.campaign,world:state.world?.size??'compact',arrival:state.arrival,branch:archive.active,sagaChapter:archive.saga?.active??null,chaptersCompleted:Object.keys(archive.saga?.completed??{}).length,outcome:state.victory??null,cityCount:state.cities?.length,unitCount:state.units?.length,gold:state.gold,science:state.science,prestige:state.score,techs:state.techs,gateCount:state.attunedGates?.length??0}:null,
  visible:{turn:cut(visible.turn,12),tab:cut(visible.tab,24),selection:cut(visible.selection,100),next:cut(visible.next,100)},
  saveNote:saveError||(liveArchive?'Current in-memory campaign; ':'Last locally committed campaign; ')+reportCoverageMessage(coverage)+' Includes saved rules. Recent UI events start at installation of the report feature.',
  saveCoverage:coverage,save:packed,settings,recentEvents:events.slice(-TRACE_LIMIT),gameLog:state?.log?.slice(0,150)??[]}
}
export function reportName(report){return 'chrono-report-'+report.mode+'-turn-'+(report.summary?.turn??'unknown')+'.json'}
export function reportText(report){return JSON.stringify(report)}
