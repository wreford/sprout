// One storyteller's journal for ordinary play, one opt-in workshop for time
// branches. Rendering is separate from game state: opening either changes no
// orders, source revision, snapshots or saved worlds.
import {emotionPortrait} from './atlas-emotions.js';
import {questLogText,errandText,ERRANDS} from './expedition-errands.js';
const e=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export const JOURNAL_PANES=['journal','kit','saga']
export const visibleJournalPane=pane=>JOURNAL_PANES.includes(pane)?pane:'journal'
export function journalTabs(pane,charge){
 const links=[['journal','Journal'],['kit','Relics · '+charge],['saga','Expedition']]
 return '<div class="subtabs journal-tabs" aria-label="Atlas’s journal sections">'+links.map(([key,label])=>'<button data-do="history-pane" data-mode="'+key+'" aria-pressed="'+(key===visibleJournalPane(pane))+'">'+e(label)+'</button>').join('')+'</div>'
}
function entryHtml(note,illustrated=false){
 const portrait=emotionPortrait(note.art);
 return '<article class="atlas-journal-entry">'+(illustrated?'<img'+(portrait?' class="emotion-portrait"':'')+' src="art/'+e(note.art)+'" alt="'+e(portrait?.alt||'')+'" loading="lazy" decoding="async">':'')+'<div><small>'+(note.turn?'Turn '+e(note.turn):'Memory')+'</small><h3>'+e(note.title)+'</h3><blockquote>“'+e(note.text)+'”</blockquote></div></article>'
}
// A field notebook, not a second quest system: read the actual expedition
// receipts, lead with the newest active one, and keep older active notes folded.
export function questJournalHtml(records,turn,worldName){
 const quests=(records||[]).filter(r=>{const q=r.boon?.errand;return q&&Object.hasOwn(ERRANDS,q.kind)&&Number.isFinite(q.need)&&q.need>=0&&Number.isFinite(q.done)&&q.done>=0&&Number.isFinite(q.amount)&&q.amount>=0&&['food','production','gold','science','charge','cohesion'].includes(q.pays)});
 const active=quests.filter(r=>r.boon.errand.turn===undefined).reverse();
 const recent=quests.filter(r=>Number.isInteger(r.boon.errand.turn)&&r.boon.errand.turn<=turn&&turn-r.boon.errand.turn<=3).sort((a,b)=>b.boon.errand.turn-a.boon.errand.turn)[0];
 if(!active.length&&!recent)return '';
 const row=r=>'<div class="journal-quest-note"><small>'+e(worldName(r.world)||'Other world')+'</small><strong>'+e(errandText(r.boon.errand,true))+'</strong></div>';
 return '<section class="journal-quests" aria-label="Expedition quests">'+(active.length?row(active[0])+(active.length>1?'<details class="journal-fold"><summary>'+ (active.length-1)+' more active '+(active.length===2?'quest':'quests')+'</summary>'+active.slice(1).map(row).join('')+'</details>':''):row(recent))+'</section>';
}
export function adventureJournal({entries=[],turn,voice=true,debrief='',arrival='',opening='',gallery='',field='',log=[],voices=[],traveller='',quests=''}){
 const recent=entries.slice(0,3),older=entries.slice(3),events=log.slice(0,10),emotionIndex=recent.findIndex(note=>emotionPortrait(note.art)),illustratedIndex=emotionIndex<0?0:emotionIndex
 return '<section class="adventure-journal"><header class="journal-heading"><div><small>Atlas Jackson · Turn '+e(turn)+'</small><h2>Atlas’s journal</h2></div><button class="quiet-action journal-voice" data-do="atlas-voice-toggle" aria-pressed="'+voice+'">Thoughts '+(voice?'on':'off')+'</button></header>'+
 debrief+quests+traveller+
 (recent.length?recent.map((note,i)=>entryHtml(note,i===illustratedIndex)).join(''):'<p class="journal-empty">The road starts here. Atlas will record discoveries as you explore.</p>')+
 (older.length?'<details class="journal-fold"><summary>Earlier memories · '+older.length+'</summary>'+older.map(note=>entryHtml(note,!!emotionPortrait(note.art))).join('')+'</details>':'')+
 (voices.length?'<details class="journal-fold journal-voices"><summary>Voices of the journey · '+voices.length+'</summary>'+voices.map(q=>'<article class="atlas-journal-entry"><div><small>Turn '+e(q.turn)+(q.title?' · '+e(q.title):'')+'</small><h3>'+e(q.speaker)+'</h3><blockquote>“'+e(q.text)+'”</blockquote></div></article>').join('')+'</details>':'')+
 ((arrival||opening)?'<details class="journal-fold"><summary>Arrival and first discoveries</summary>'+arrival+opening+'</details>':'')+
 gallery+field+
 (events.length?'<details class="journal-fold"><summary>Recent world events</summary>'+events.map(l=>'<div class="log"><b>Turn '+e(l.turn)+'</b><span>'+e(questLogText(l.text))+'</span></div>').join('')+'</details>':'')+
 '<button class="quiet-action journal-lore" data-support="journal">Stories of the gateways ›</button></section>'
}
export function advancedJournalActions(){
 return [['history-tools','Timeline workshop','View past turns & branches']]
}
export function timelineWorkshop({branch,hist,timeline,current,branches,active,echoes=''}){
 const checkpoint=hist[timeline]
 return '<section class="timeline-workshop"><button class="quiet-action journal-return" data-do="history-pane" data-mode="journal">‹ Back to journal</button><div class="title-row"><h2>Timeline workshop</h2><span class="badge gold">Advanced</span></div><p>Explore a past map without changing your game, or start a separate future from that turn.</p>'+
 '<label class="timeline-label" for="timeline-slider">'+e(branch.name)+' · Choose historical turn</label><input class="timeline-select" id="timeline-slider" type="range" min="0" max="'+Math.max(0,hist.length-1)+'" value="'+timeline+'" aria-label="Choose historical turn">'+
 '<div class="compare"><div><small>Turn '+checkpoint.turn+' · snapshot</small><b>'+checkpoint.score+'</b><small>Prestige · '+checkpoint.cities.length+' cities</small></div><div><small>Turn '+current.turn+' · current</small><b>'+current.score+'</b><small>Prestige · '+current.cities.length+' cities</small></div></div>'+
 '<div class="actions"><button data-do="preview-history">View map</button><button data-do="fork" class="primary" '+(branches.length>=8?'disabled':'')+'>Fork from turn '+checkpoint.turn+'</button></div><h3>Branches</h3><div class="list">'+branches.map((b,i)=>{const s=b.history.at(-1);return '<div class="row '+(i===active?'selected':'')+'"><span class="icon">⑃</span><div class="copy"><strong>'+e(b.name)+'</strong><small>Turn '+s.turn+' · '+s.score+' prestige · '+s.cities.length+' cities</small></div><button data-do="branch" data-id="'+i+'" '+(i===active?'disabled':'')+'>Open</button></div>'}).join('')+'</div>'+echoes+'</section>'
}
