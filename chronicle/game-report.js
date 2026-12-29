// Local diagnostics only. No network requests, free-text keystrokes, account data,
// unrelated site storage or cookies. A player explicitly chooses to share a file.
import {gameStorageKey,practiceMode} from './game-storage.js?v=99-settlers-arrive-20261229'
import {readSave,saveText} from './world-saves.js?v=99-settlers-arrive-20261229'
export const TRACE_LIMIT=180
const SETTINGS=['chronicle-reminders-v1','chronicle-waits-v1','chronicle-automation-v1','chrono-gold-reminders-v1','chrono-map-style']
const cut=(s,n=180)=>String(s??'').slice(0,n)
export function safeError(s){return cut(String(s??'').replace(/https?:\/\/[^\s)]+/g,'[url]').replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,'[email]'),300)}
export function storeTrace(events,event){return [...events.slice(-(TRACE_LIMIT-1)),event]}
function parse(s){try{return JSON.parse(s)}catch{return null}}
function get(storage,key,search){try{return storage.getItem(gameStorageKey(key,search))}catch{return null}}
export function createGameReport({storage,search='',build='',events=[],liveArchive=null,environment={},now=new Date(),visible={}}){
 const raw=liveArchive?saveText(liveArchive,3600000):get(storage,'chronicle-v1-save',search);let packed=null,archive=null,saveError=null
 if(raw){try{packed=JSON.parse(raw);archive=readSave(raw)}catch(e){saveError=safeError(e.message)}}else saveError='No local campaign was found'
 const state=archive?.branches?.[archive.active]?.history?.at(-1)
 const settings=Object.fromEntries(SETTINGS.map(k=>{const text=get(storage,k,search);return [k,k==='chrono-map-style'?cut(text,30):parse(text)]}))
 return {format:'chrono-traveller-report',schema:1,created:now.toISOString(),build,mode:practiceMode(search)?'practice':'campaign',
  environment:{width:Number(environment.width)||0,height:Number(environment.height)||0,pixelRatio:Number(environment.pixelRatio)||1,browser:cut(environment.browser,180)},
  summary:state?{turn:state.turn,seed:state.seed,campaign:state.campaign,world:state.world?.size??'compact',arrival:state.arrival,branch:archive.active,sagaChapter:archive.saga?.active??null,chaptersCompleted:Object.keys(archive.saga?.completed??{}).length,outcome:state.victory??null,cityCount:state.cities?.length,unitCount:state.units?.length,gold:state.gold,science:state.science,prestige:state.score,techs:state.techs,gateCount:state.attunedGates?.length??0}:null,
  visible:{turn:cut(visible.turn,12),tab:cut(visible.tab,24),selection:cut(visible.selection,100),next:cut(visible.next,100)},
  saveNote:saveError||(liveArchive?'Current in-memory campaign; ':'Last locally committed campaign; ')+'includes available branches, snapshots and saved rules. Recent UI events start at installation of the report feature.',
  save:packed,settings,recentEvents:events.slice(-TRACE_LIMIT),gameLog:state?.log?.slice(0,150)??[]}
}
export function reportName(report){return 'chrono-report-'+report.mode+'-turn-'+(report.summary?.turn??'unknown')+'.json'}
export function reportText(report){return JSON.stringify(report)}
