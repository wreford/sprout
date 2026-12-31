import {replaceModalContent} from './modal-focus.js';
import {gameStorageKey} from './game-storage.js?v=96-journeys'
import {readSave} from './world-saves.js?v=92-culture'
import {DIMENSIONS} from './dimensions.js?v=96-journeys'
import {TRACE_LIMIT,createGameReport,reportName,reportText,storeTrace,safeError,availableSnapshots,reportCoverageMessage} from './game-report.js?v=96-journeys'
import {fieldNote,visitedNotes,JOURNAL_OPENING} from './field-notes.js?v=96-journeys'
const $=id=>document.getElementById(id)
const key=gameStorageKey('chronicle-report-trace-v1'),dialog=$('dialog'),content=$('dialog-content')
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
let events=[],timer=0,liveSnapshot=()=>null
export function setReportSnapshot(read){liveSnapshot=read}
try{const prior=JSON.parse(localStorage.getItem(key));if(Array.isArray(prior))events=prior.slice(-TRACE_LIMIT)}catch{}
function flush(){clearTimeout(timer);timer=0;try{localStorage.setItem(key,JSON.stringify(events))}catch{}}
function record(kind,data={}){
 events=storeTrace(events,{at:new Date().toISOString(),turn:Number($('turn')?.textContent)||null,kind,...data})
 clearTimeout(timer);timer=setTimeout(flush,600)
}
window.addEventListener('pagehide',flush)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
const ids=new Set(['next','more','home-play','home-new','home-watch','close-dialog','zoom-in','zoom-out','center','map-key','mini-toggle','attention','gold-budget','sheet-toggle'])
document.addEventListener('click',e=>{
 const target=e.target instanceof Element?e.target:null;if(!target)return
 const button=target.closest('button')
 if(button&&(button.dataset.do||button.dataset.tab||ids.has(button.id))){
  const data={}
  for(const k of ['do','tab','id','mode','key','tech','project','city','kind','choice','queue','category'])if(button.dataset[k]!==undefined)data[k]=String(button.dataset[k]).slice(0,60)
  record('ui',{control:button.dataset.do||button.dataset.tab||button.id,data})
 }else if(target.id==='map'){
  const r=target.getBoundingClientRect();record('map-tap',{x:Math.round(e.clientX-r.left),y:Math.round(e.clientY-r.top)})
 }
},true)
window.addEventListener('error',e=>{if(e.message)record('error',{message:safeError(e.message),file:String(e.filename||'').split('/').at(-1)?.split('?')[0]?.slice(0,100),line:e.lineno||0})})
window.addEventListener('unhandledrejection',e=>record('error',{message:safeError(e.reason?.message??'Unhandled promise rejection')}))
const toast=$('map-toast')
if(toast)new MutationObserver(()=>{const text=toast.textContent.trim();if(text)record('message',{text:safeError(text)})}).observe(toast,{childList:true,characterData:true,subtree:true})
function currentState(){try{const a=liveSnapshot()||readSave(localStorage.getItem(gameStorageKey('chronicle-v1-save')));return a?.branches?.[a.active]?.history?.at(-1)}catch{return null}}
function buildReport(){const entry=document.querySelector('[data-game-build]')||document.querySelector('script[src^="game.js"]'),build=entry?.dataset.gameBuild||(entry?.src?new URL(entry.src).searchParams.get('v'):null)||'unknown'
 return createGameReport({storage:localStorage,search:location.search,build,events,liveArchive:liveSnapshot(),environment:{width:innerWidth,height:innerHeight,pixelRatio:devicePixelRatio,browser:navigator.userAgent},visible:{turn:$('turn')?.textContent,tab:$('app')?.dataset.screen,selection:$('sheet')?.querySelector('h2,h3')?.textContent,next:$('next-text')?.textContent}})}
function button(label,action,detail=''){return '<button class="choice" data-support="'+action+'"><span>'+esc(label)+(detail?'<small>'+esc(detail)+'</small>':'')+'</span><span>›</span></button>'}
// Also called from a page of the game, as in the Journal, where no dialog is open yet.
function show(html){if(!dialog.open)dialog.className='';replaceModalContent(dialog,content,html)}
function reportMenu(){
 const s=currentState(),live=liveSnapshot(),count=live?availableSnapshots(live):null
 show('<h2>Game report</h2><div class="support-summary"><b>'+(s?'Turn '+esc(s.turn)+' · Seed '+esc(s.seed):'No local save found')+'</b><small>'+events.length+' recent game events · '+(s?.cities?.length??0)+' cities</small>'+(count===null?'':'<small>'+count+(count===1?' snapshot':' snapshots')+' available in memory</small>')+'</div><p class="small-note">Diagnostic save, rules, settings and recent game events/errors. Large histories may omit older snapshots; the file lists what was omitted. Full backup: Campaign backup &amp; restore. No account or unrelated site data. Nothing uploads automatically.</p>'+button('Share game report','share','Send the JSON file to this chat')+button('Download report','download','Save a copy to Files')+'<p id="report-status" role="status" class="small-note"></p>')
}
function download(file){const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
async function exportReport(share){
 const status=$('report-status')
 try{
  const r=buildReport(),file=new File([reportText(r)],reportName(r),{type:'application/json'})
  if(share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Chrono Traveller game report'});status.textContent='Report shared. '+reportCoverageMessage(r.saveCoverage);return}catch(e){if(e.name==='AbortError'){status.textContent='Sharing cancelled. No data sent.';return}}}
  download(file);status.textContent='Report saved. '+reportCoverageMessage(r.saveCoverage)+' Attach the JSON file in our chat.'
 }catch(e){status.textContent='Could not create the report: '+safeError(e.message)}
}
function journalMenu(){
 const s=currentState(),notes=visitedNotes(DIMENSIONS,s?.expeditions)
 show('<h2>Atlas’s field journal</h2><p class="field-opening">'+esc(JOURNAL_OPENING)+'</p>'+(notes.length?notes.map(({world,entry,turn,artifact})=>'<article class="field-entry"><small>Turn '+esc(turn)+' · '+esc(artifact)+'</small><h3>'+esc(entry.title)+'</h3><p>'+esc(entry.note)+'</p><a href="'+esc(world.url)+'" target="_blank" rel="noopener noreferrer">'+esc(world.source)+'</a></article>').join(''):'<p class="small-note">Explore a gateway to add a new page. The journal never interrupts a turn.</p>'))
}
document.addEventListener('click',e=>{const target=e.target instanceof Element?e.target.closest('[data-support]'):null;if(!target)return;switch(target.dataset.support){case 'report':reportMenu();break;case 'journal':journalMenu();break;case 'share':exportReport(true);break;case 'download':exportReport(false);break}})
export function enhanceDialog(){
 if(content.querySelector('h2')?.textContent==='Chrono Traveller'&&!content.querySelector('[data-support=report]')){
  const pane=document.createElement('div');pane.className='support-menu';pane.innerHTML=button('Game report','report','Save and share a bug report')+button('Atlas’s field journal','journal','The stories behind the gateways')
  const first=content.querySelector('button.choice');if(first)first.before(pane)
 }
 const story=content.querySelector('.dimension-content');if(!story||story.querySelector('.field-note'))return
 const world=DIMENSIONS.find(w=>w.name===story.querySelector('h2')?.textContent),note=world&&fieldNote(world.id);if(!note)return
 // Compact gate choices already contain one optional World notes
 // disclosure after the routes. Put Atlas's full note inside it, not in a
 // second nested disclosure or above the player's available choices.
 const source=story.querySelector('.expedition-source');
 if(source){
  const section=document.createElement('section');section.className='field-note expedition-field-note';
  section.innerHTML='<h3>Atlas’s notes · '+esc(note.title)+'</h3><p>'+esc(note.note)+'</p>';source.before(section);return
 }
 const detail=document.createElement('details');detail.className='field-note';detail.innerHTML='<summary>Atlas’s notes</summary><h3>'+esc(note.title)+'</h3><p>'+esc(note.note)+'</p>'
 story.querySelector('p.small-note')?.before(detail)
}
new MutationObserver(enhanceDialog).observe(content,{childList:true})
enhanceDialog()
