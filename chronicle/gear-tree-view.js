import {GEAR_TREE_BRANCHES,MARKS_PER_GEAR_POINT,gearTreeStatus} from './gear-tree.js';
import {wearableArt} from './equipment-view.js';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Short visible copy preserves the actual conditional effects and full
// model-derived names/reasons remain in each control's accessible label.
const compactBenefit=benefit=>benefit.replace('sight radius','sight').replace('movement from next turn','move next turn').replace('science per turn with a city','science/turn with city');
const compactReason=reason=>reason.replace(/Need (\d+) more gear points?/,'Need $1 more pt');
function nodeHtml(q,status,branch,tier){
 const state=q.selected?'selected':q.owned?'learned':q.eligible?'ready':'locked',when=status.preparation?'Worn this jump':'Selected for next jump';
 const label=q.selected?when:q.owned?'Learned · Select':q.eligible?'Learn · '+q.cost+' pt':q.cost+' pt · Locked';
 const reason=q.selected?when:q.owned?'Learned. Select at no additional cost.':q.eligible?'Ready to unlock for '+q.cost+' gear point'+(q.cost===1?'':'s')+'.':q.reason+'. Costs '+q.cost+' gear point'+(q.cost===1?'':'s')+'.';
 const full=branch.name+' · '+q.name+' · '+q.benefit+' · '+reason;
 return '<button class="gear-tree-node '+state+'" data-do="'+(q.owned?'gear-tree-select':'gear-tree-learn')+'" data-key="'+e(q.type)+'" data-tier="'+tier+'" title="'+e(full)+'" aria-label="'+e(full)+'"'+(q.owned?' aria-pressed="'+q.selected+'"':'')+((!q.owned&&!q.eligible)||q.selected?' disabled':'')+'><span class="gear-tree-socket" aria-hidden="true">'+wearableArt(q.artType||q.type)+'</span><strong>'+e(q.name)+'</strong><small class="gear-tree-benefit">'+e(compactBenefit(q.benefit))+'</small><span class="gear-tree-action">'+e(label)+'</span>'+(state==='locked'?'<small class="gear-tree-reason">'+e(compactReason(q.reason))+'</small>':'')+'</button>';
}
export function gearTreeHtml(archive){
 const status=gearTreeStatus(archive);if(!status.enabled)return '';
 const byType=new Map(status.nodes.map(q=>[q.type,q])),branches=GEAR_TREE_BRANCHES,progress=status.marks%MARKS_PER_GEAR_POINT;
 return '<section class="gear-tree" aria-label="Gear unlocks"><header class="gear-tree-header"><h2>Gear unlocks</h2><span class="gear-tree-points"><b>'+status.available+'</b> available</span></header><div class="gear-tree-progress"><small>'+status.marks+' banked marks · next point at '+status.nextAt+'</small><progress value="'+progress+'" max="'+MARKS_PER_GEAR_POINT+'" aria-label="Travel marks toward next gear point"></progress></div><p class="gear-tree-note">Permanent unlocks · one outfit per world. '+(status.preparation?'Choose before your first move.':'Your choice applies to the next jump.')+'</p><div class="gear-tree-grid">'+
 branches.map(b=>'<h3 class="gear-tree-branch">'+e(b.name)+'</h3>').join('')+
 branches.map(b=>nodeHtml(byType.get(b.nodes[0].type),status,b,1)).join('')+
 branches.map(b=>'<div class="gear-tree-link'+(byType.get(b.nodes[0].type).owned?' earned':'')+'" aria-hidden="true"><i></i></div>').join('')+
 branches.map(b=>nodeHtml(byType.get(b.nodes[1].type),status,b,2)).join('')+
 branches.map(b=>'<div class="gear-tree-link'+(byType.get(b.nodes[1].type).owned?' earned':'')+'" aria-hidden="true"><i></i></div>').join('')+
 branches.map(b=>nodeHtml(byType.get(b.nodes[2].type),status,b,3)).join('')+
 '</div>'+(status.tree.selected?'<button class="gear-tree-clear" data-do="gear-tree-select" data-key="">Travel without a blueprint</button>':'')+'</section>';
}
export function gearTreeSummaryHtml(archive){const q=gearTreeStatus(archive);return q.enabled?'<button class="choice" data-do="sanctuary"><span><strong>Gear unlocks</strong><small>'+q.available+' available · '+q.tree.unlocked.length+' learned</small></span><span>›</span></button>':''}
