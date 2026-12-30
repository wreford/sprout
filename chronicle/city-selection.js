// The selected map city is a quick control, not a second Cities page.
// These facts use the same city economy, Sprout estimates and availability as
// the actual turn. Growth is an ETA, not an invented food threshold.
import {programRateText} from './city-programs.js';
import {PROJECTS,availableProject,urbanBlockedProject,projectCost,projectEstimate,projectTitle,queuedProjects,repeatingProject} from './game-model.js?v=99-harvest'
import {cityGrowthLabel} from './turn-review.js?v=99-harvest'
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const etaLabel=q=>q.stalled?'Stalled':q.turns===1?'Next turn':q.turns?'~'+q.turns+' turns':q.beyond?q.beyond+'+ turns':'No date'
export function citySelectionFacts(engine,s,map,c,e){
 const queue=queuedProjects(c),repeat=repeatingProject(c),hasProject=!!c.project&&availableProject(s,c,c.project,map),
  growth=s.victory?'Growth paused':cityGrowthLabel(engine,s,c,e.food),
  queueText=queue.length?queue.length+' queued':repeat?'Repeat':'',
  queueDetail=[queue.length?queue.length+' queued: '+queue.map(k=>projectTitle(s,k)).join(', '):'',repeat?'Repeat '+projectTitle(s,repeat):''].filter(Boolean).join('. ');
 const base={id:c.id,name:c.name,pop:c.pop,growth,foodStock:c.food,foodRate:e.food,hasProject,queueText,queueDetail};
 if(urbanBlockedProject(s,c,c.project||queue[0],map))return {...base,blocked:true,title:projectTitle(s,c.project||queue[0]),detail:'Needs building space · effort kept'};
 if(!hasProject)return {...base,title:'Choose production',detail:c.project?'Current project unavailable':null};
 if(e.program)return {...base,title:projectTitle(s,c.project),standing:true,detail:programRateText(e.program)+' · Ongoing',queueText:base.queueText?'Orders paused':'',queueDetail:base.queueDetail?'Paused: '+base.queueDetail:''};
 const p=PROJECTS[c.project],cost=projectCost(engine,s,c.project),estimate=projectEstimate(engine,c.production,e.prod,cost);
 return {...base,title:projectTitle(s,c.project),verb:p.type==='unit'?'Training':'Building',cost,stock:c.production,left:estimate.left,eta:s.victory?'Era ended':etaLabel(estimate),pct:cost>0?Math.max(0,Math.min(100,100*c.production/cost)):100};
}
export function citySelectionHtml(q,{yieldHtml,governorHtml,atlasShortcut=''}){
 const title=q.hasProject&&!q.standing?q.verb+' '+q.title:q.title,
  note=q.hasProject&&!q.standing?q.stock+' of '+q.cost+' production, '+q.left+' remaining. '+q.eta+'. Estimated at current production.':q.detail||'No active project.',
  label='Production: '+title+'. '+note+(q.queueDetail?' '+q.queueDetail+'.':''),
  metric=q.hasProject&&!q.standing?q.stock+' / '+q.cost+' · '+q.eta:q.detail??'',
  growthDetail=q.pop+' population. '+q.growth+'. '+q.foodStock+' food stored, '+q.foodRate+' gross food per turn. Estimated at current food yield.';
 return '<div class="selection-line city-selection"><div class="identity"><strong>'+esc(q.name)+'</strong><small title="'+esc(growthDetail)+'" aria-label="'+esc(growthDetail)+'">'+q.pop+' population · '+esc(q.growth)+'</small></div>'+atlasShortcut+'</div>'+yieldHtml+
 '<div class="quick-actions city-quick-actions"><button class="quick-action recommended city-project-action" data-do="project-dialog" data-id="'+q.id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+(q.hasProject&&!q.standing?' style="--city-build-pct:'+q.pct+'%"':'')+'><span class="city-project-copy"><strong>'+esc(q.title)+'</strong>'+((metric||q.queueText)?'<small class="city-project-meta">'+(metric?'<span>'+esc(metric)+'</span>':'')+(q.queueText?'<span class="city-project-queue">'+(metric?'· ':'')+esc(q.queueText)+'</span>':'')+'</small>':'')+'</span><span class="city-project-arrow" aria-hidden="true">›</span></button>'+governorHtml+'</div>';
}
