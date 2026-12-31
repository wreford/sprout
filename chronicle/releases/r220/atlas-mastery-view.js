import {MASTERY_PATHS,MASTERY_BY_ID,MARKS_PER_MASTERY_POINT,masteryStatus,masteryBenefitText} from './atlas-mastery.js?v=99-harvest'
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const bonus=state=>masteryBenefitText(state.mastery).map(e).join(' · ')||'No masteries learned yet'
export function masterySummaryHtml(archive){
 const s=masteryStatus(archive)
 if(!s.enabled)return ''
 return '<section class="mastery-summary"><div><small>ATLAS · PERMANENT MASTERY</small><strong>'+s.available+' point'+(s.available===1?'':'s')+' available</strong><p>'+e(s.mastery.unlocked.length)+' learned · '+e(s.lifetime)+' travel marks</p><p>'+bonus(s)+'</p></div><button class="choice" data-do="saga-mastery">Open mastery tree</button></section>'
}
function skillCard(q){
 const state=q.owned?'learned':q.eligible?'ready':'locked',title=q.owned?'Learned':q.eligible?'Learn · '+q.cost:'Locked · '+q.cost
 return '<article class="mastery-node '+state+'"><div class="mastery-node-head"><small>TIER '+q.tier+'</small><b>'+q.cost+' pt</b></div><h4>'+e(q.name)+'</h4><p>'+e(q.description)+'</p><small class="mastery-node-state">'+e(q.reason)+'</small><button type="button" data-do="saga-mastery-buy" data-key="'+e(q.id)+'" data-id="'+e(q.id)+'" aria-label="'+e(title+' '+q.name)+'" '+(!q.eligible?'disabled':'')+'>'+e(title)+'</button></article>'
}
export function masteryHtml(archive){
 const s=masteryStatus(archive)
 // This page hides the dialog's own Close button, so it always needs a way back.
 if(!s.enabled)return '<button class="choice mastery-back" data-do="codex-close">Back to journey</button><h2>Atlas’s mastery</h2><p>Begin a parallel journey to unlock this permanent skill tree.</p>'
 const nodes=new Map(s.nodes.map(n=>[n.id,n]))
 return '<section class="mastery-tree"><div class="mastery-header"><button class="choice mastery-back" data-do="codex-close">Back to journey</button><small>ONE TRAVELLER · MANY WORLDS</small><h2>Atlas’s mastery tree</h2><p>Knowledge survives the gate. Learn once. Before your first move, a new skill helps this landing too; otherwise it begins with the next jump. Every '+MARKS_PER_MASTERY_POINT+' unique marks from completed chapters earns one mastery point. Revisiting or forking a completed chapter never earns marks again. Your knowledge survives a new campaign.</p><div class="mastery-counters"><div><small>Available</small><b>'+s.available+'</b></div><div><small>Spent / earned</small><b>'+s.spent+' / '+s.earned+'</b></div><div><small>Travel marks</small><b>'+s.lifetime+'</b></div></div><p>Next point at '+s.nextAt+' marks'+(s.pendingMarks?' · Current chapter record: '+s.pendingMarks+' provisional marks ('+s.pendingPoints+' potential points when completed)':'')+'.</p><div class="mastery-arrival"><strong>Future landing bonuses</strong><p>'+bonus(s)+'</p><small>Existing legacy rank '+s.legacy.rank+' remains: +'+s.legacy.gold+' gold and +'+s.legacy.science+' science separately. Current and visited worlds do not change.</small></div></div><p class="small-note">Each path has a root, a permanent choice of one specialization, and a capstone. Choose your route carefully; skills cannot be unlearned.</p>'+MASTERY_PATHS.map(path=>{
 const [root,a,b,cap]=path.nodes.map(q=>nodes.get(q.id))
 return '<section class="mastery-path mastery-'+e(path.id)+'"><header><img src="art/'+e(path.art)+'" loading="lazy" decoding="async" alt=""><div><small>PATH · '+path.nodes.filter(q=>nodes.get(q.id).owned).length+' / 3 learned</small><h3>'+e(path.name)+'</h3><p>'+e(path.focus)+'</p></div></header><div class="mastery-branch">'+skillCard(root)+'<div class="mastery-connector" aria-hidden="true"></div><div class="mastery-split">'+skillCard(a)+skillCard(b)+'</div><div class="mastery-connector" aria-hidden="true"></div>'+skillCard(cap)+'</div></section>'
 }).join('')+'</section>'
}
