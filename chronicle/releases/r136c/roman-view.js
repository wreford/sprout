import {romanStatus,ROME_ART,ROME_FACT,ROME_FICTION,ROME_SOURCE,romanLegacy} from './roman-crisis.js?v=104-rome';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function romanCard(engine,s){
 const q=romanStatus(engine,s);if(!q?.active||s.landing)return '';
 if(q.choice)return '<button class="choice" data-do="roman-menu"><span>Roman council · '+e(q.choice.name)+'</span><small>'+q.left+' turns ›</small></button>';
 return '<section class="harvest-card"><img src="art/'+ROME_ART+'" alt="" loading="lazy"><div><small>476 CE · '+(q.active?q.left+' turns left':'Recovery')+'</small><strong>After the empire</strong><p>'+e(q.choice?.name||(q.active?'The towns lose 2 gold per turn':'The council’s window has passed'))+'</p><button class="choice" data-do="roman-menu">'+(q.canChoose?'Council decision':'View history')+'</button></div></section>';
}
export function romanDialog(engine,s){
 const q=romanStatus(engine,s);if(!q)return '';
 const legacy=romanLegacy(s);
 return '<section class="harvest-dialog"><div class="harvest-hero"><img src="art/'+ROME_ART+'" alt="" /><span>476 CE · AFTER THE EMPIRE</span></div><h2>The roads of Rome</h2><div class="harvest-status"><b>'+(q.active?q.left+' turns of disruption remain':'The crisis has ended')+'</b><p>'+(q.active?'Trade disruption costs every city 2 gold per turn (minimum zero).':'The temporary gold penalty is gone.')+'</p><p>'+e(q.choice?'Adopted: '+q.choice.name:'No policy adopted')+'</p>'+(legacy?'<p>'+e(q.choice.carry)+'</p>':'')+'</div>'+(q.canChoose?'<h3>Choose a lasting policy</h3><p>One-time cost. Wait if you wish; the council will not interrupt your turn.</p>'+q.options.map(o=>'<button class="choice harvest-option" data-do="roman-choose" data-key="'+o.id+'" '+(!o.ready?'disabled':'')+'><span><strong>'+e(o.name)+'</strong><small>'+e(o.description)+'</small><small>'+e(o.carry)+'</small><small>Across current cities: +'+o.gold+' gold · +'+o.science+' science / turn before caps</small></span><b>'+o.cost+' gold</b></button>').join(''):'')+'<details class="small-note"><summary>Historical inspiration</summary><p>'+e(ROME_FACT)+'</p><p>'+e(ROME_FICTION)+'</p><a href="'+ROME_SOURCE+'" target="_blank" rel="noopener noreferrer">The Metropolitan Museum of Art · Roman Empire</a></details></section>';
}
