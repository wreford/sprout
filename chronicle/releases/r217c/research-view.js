import {EXPANDED_TECH_ART,expandedWorkPicture} from './era-looks.js?v=99-harvest';
import {EXPANDED_ARM_TECHS} from './military.js?v=92-culture';
// How the research screen words its forecast, shortens long unlock lists and
// finds the painted thumbnails. No game rules live here.
export const TECH_ART=Object.freeze({'field-engineering':'frontier-fort-map-v178.webp','paved-roads':'tech-paved-roads-v169.webp',irrigation:'tech-irrigation-v69.webp',masonry:'tech-masonry-v69.webp',sailing:'tech-seafaring-v69.webp',pottery:'tech-pottery-v69.webp',
 writing:'tech-writing-v94.webp',currency:'tech-currency-v94.webp',metallurgy:'tech-metallurgy-v94.webp',navigation:'tech-navigation-v94.webp',printing:'tech-printing-v94.webp',sanitation:'tech-sanitation-v94.webp',steam:'tech-steam-v94.webp',electricity:'tech-electricity-v94.webp',radio:'tech-radio-v94.webp'});
// The drawn symbol stays underneath, so a missing painting leaves the symbol.
// The browser fetches a painting only once the card holding it is on show.
export const techPicture=(id,symbol)=>{if(id==='field-engineering')return '<span class="tech-icon" aria-hidden="true" style="background-image:url(art/frontier-fort-map-v178.webp);background-size:contain;background-repeat:no-repeat;background-position:center"></span>';const w=EXPANDED_TECH_ART.indexOf(id);if(w>=0)return '<span class="tech-icon" aria-hidden="true" style="'+expandedWorkPicture(w)+'"></span>';const i=EXPANDED_ARM_TECHS.findIndex(t=>t.id===id);if(i>=0)return '<span class="tech-icon" aria-hidden="true" style="background-image:url(art/arms-expansion-v133.webp);background-size:400% 300%;background-position:'+100*(i%4)/3+'% '+50*Math.floor(i/4)+'%"></span>';return '<span class="tech-icon">'+symbol+(Object.hasOwn(TECH_ART,id)?'<img class="tech-art" src="art/'+TECH_ART[id]+'" loading="lazy" decoding="async" alt="">':'')+'</span>';}
// A turn count is only what today's science would take, never a promised date.
export const atCurrentRate=(estimate,text)=>estimate?.turns>1?text+' at the current rate':text;
export const rateNote=rate=>rate>0?'Turns at the current rate, +'+rate+' science':'No science income yet';
export const UNLOCKS_SHOWN=3;
export function unlockLine(names){
 if(!names.length)return null;
 if(names.length<=UNLOCKS_SHOWN)return {text:'Opens '+names.join(' · '),more:null};
 return {text:'Opens '+names.slice(0,2).join(', ')+' and '+(names.length-2)+' more',more:names}
}

// All incoming prerequisites appear on the card. The model owns availability;
// this is only presentation and works with both single and multi-input techs.
export function techRequirements(tech){
 return Array.from(new Set([tech.req,...(Array.isArray(tech.also)?tech.also:tech.also?[tech.also]:[])].filter(Boolean)))
}
export function unmetRequirements(tech,known,techs){
 return techRequirements(tech).filter(id=>!known.includes(id)).map(id=>techs.find(q=>q.id===id)?.name||id)
}
export function discoveryUnlocks(tech,techs,projects,title){
 return [...Object.entries(projects).filter(([k,p])=>techRequirements(p).includes(tech.id)).map(([k])=>title(k)),...techs.filter(t=>techRequirements(t).includes(tech.id)).map(t=>t.name)]
}

// Portrait research selector: the persistent HUD already owns science stock
// and income. This page owns choices, current progress, and an opt-in planner.
const e=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export function compactTechRow({tech,picture,costIcon,done=false,enabled=false,planning=false,planned=false,recommended=false,requirements=[],route=[],cost=0,time='',accessibleTime=time,saving=0,objective='',unlocks=[],leads=[]}){
 const name=e(tech.name),req=requirements.join(' + '),routeText=route.join(' → '),state=done?'known':enabled?'available':'locked';
 const label=done?'Known '+tech.name:planning?(planned?'Planned '+tech.name:enabled?'Plan '+tech.name+(route.length?' via '+routeText:''):'Unavailable '+tech.name):enabled?'Research '+tech.name+' · '+cost+' science · '+accessibleTime:'Locked '+tech.name;
 const quick=!planning&&!done&&enabled,leadText=leads.length?'Leads to '+leads.slice(0,2).join(' · ')+(leads.length>2?' +'+(leads.length-2)+' more':''):'',
  quickInfo=quick?[(leadText?'<small class="tech-route">'+e(leadText)+'</small>':''),(objective&&!saving?'<small class="tech-inspiration">Inspiration: '+e(objective)+'</small>':'')].join(''):'';
 const info=quick?'':[...(objective&&!done?['<p><strong>Inspiration</strong> '+e(objective)+'</p>']:[]),...(unlocks.length?['<p><strong>Opens</strong> '+e(unlocks.join(' · '))+'</p>']:[])].join('');
 const card='<button class="tech-card '+state+(recommended?' recommended-tech':'')+'" data-do="'+(planning?'plan-research':'research')+'" data-tech="'+e(tech.id)+'" '+(!enabled?'disabled':'')+' aria-label="'+e(label+' · '+tech.desc+(req?' · needs '+req:'')+(saving?' · Inspired, '+saving+' science saved':'')+(quick&&leads.length?' · Leads to '+leads.join(' · '):'')+(quick&&objective&&!saving?' · Inspiration: '+objective:''))+'">'+picture+'<span class="tech-copy"><strong>'+name+'</strong><span>'+e(tech.desc)+'</span>'+(recommended?'<small class="tech-suggested">✦ Suggested</small>':'')+(req?'<small class="tech-route">Needs '+e(req)+'</small>':'')+(planning&&route.length?'<small class="tech-route">Via '+e(routeText)+'</small>':'')+quickInfo+'</span><span class="tech-cost">'+(done?'Known':planned&&planning?'Planned':enabled?costIcon+' '+e(cost):'Locked')+(enabled?'<small>'+e(time)+'</small>':'')+(saving&&!done?'<small class="tech-saved">−'+e(saving)+' inspired</small>':'')+'</span></button>';
 // A true sibling disclosure: revealing an inspiration cannot start research.
 return '<div class="compact-tech-entry '+state+(info?' has-info':'')+'">'+card+(info?'<details class="compact-tech-info"><summary aria-label="Details for '+name+'" title="Details">ⓘ</summary><div>'+info+'</div></details>':'')+'</div>'
}
export function activeResearchLine({tech,picture,progress,time,remaining,saving}){
 return '<section class="compact-research-active" aria-label="Current research">'+picture+'<div><small>Researching</small><strong>'+e(tech.name)+'</strong>'+progress+'</div><span class="compact-research-eta"><b>'+e(time)+'</b><small>'+e(remaining)+' science left'+(saving?' · inspired':'')+'</small></span></section>'
}
export function researchScreenHtml({planning=false,active='',queueCount=0,queueHtml='',available=[],future='',known='',eraProgress='',context='',knownAll=false,pathHtml='',rateHint=''}){
 const toolbar='<header class="research-toolbar"><h2>'+ (planning?'Research plan':'Research')+'</h2><button data-do="research-mode" data-mode="'+(planning?'now':'plan')+'" class="quiet-action research-planner">'+(planning?'‹ Research':'Planner'+(queueCount?' · '+queueCount:'')+' ›')+'</button></header>';
 const empty='<p class="research-no-choices">'+(knownAll?'Every discovery is complete.':'No other discoveries available now.')+'</p>';
 const choices='<div class="compact-tech-list">'+(available.length?available.join(''):empty)+'</div>';
 if(!planning)return '<section class="research-selector">'+toolbar+active+(available.length&&(rateHint||active)?'<p class="research-switch-note">'+(active?'Switch research'+(rateHint?' · ':''):'')+e(rateHint)+'</p>':'')+choices+'</section>';
 if(pathHtml)return '<section class="research-selector research-planning">'+toolbar+active+pathHtml+queueHtml+
 '<details class="tech-group discovery-catalog"><summary>All discoveries</summary>'+
 (available.length?'<h3 class="research-section-title">Available now</h3>':'')+choices+future+known+'</details>'+
 (eraProgress?'<details class="tech-group research-era-fold"><summary>Era progress</summary>'+eraProgress+'</details>':'')+
 (context?'<details class="tech-group research-context"><summary>Research conditions</summary>'+context+'</details>':'')+'</section>';
 return '<section class="research-selector research-planning">'+toolbar+active+queueHtml+
 '<p class="research-switch-note">Choose a discovery to add its missing prerequisites.</p>'+
 (available.length?'<h3 class="research-section-title">Available now</h3>':'')+choices+future+known+
 (eraProgress?'<details class="tech-group research-era-fold"><summary>Era progress</summary>'+eraProgress+'</details>':'')+
 (context?'<details class="tech-group research-context"><summary>Research conditions</summary>'+context+'</details>':'')+
 '</section>';
}

// A navigable, local chart of the real dependency graph, rather than packing all
// thirty-eight discoveries into one unreadable phone-width diagram. Every edge
// is the actual prerequisite relation; a second parent is named on the child.
export function discoveryChart(techs,focus){
 const byId=new Map(techs.map(t=>[t.id,t])),centre=byId.get(focus)||techs[0];
 if(!centre)return null;
 const parents=techRequirements(centre).map(id=>byId.get(id)).filter(Boolean);
 const children=techs.filter(t=>techRequirements(t).includes(centre.id));
 return {centre,parents,children};
}
export function discoveryChartState(id,known,active,queue,available){
 return known.includes(id)?'known':id===active?'active':queue.includes(id)?'planned':available.has(id)?'available':'locked';
}
const CHART_STATES={known:'Discovered',active:'Researching',planned:'Planned',available:'Available',locked:'Locked'};
function chartLink(nodes,toCentre,status,centre){
 const lines=nodes.map((t,i)=>{
  const x=(i+.5)*100/nodes.length,from=toCentre?x:50,to=toCentre?50:x;
  const bright=toCentre?status(t.id)==='known':status(centre.id)==='known';
  return '<path d="M'+from.toFixed(3)+' 0 C'+from.toFixed(3)+' 10 '+to.toFixed(3)+' 10 '+to.toFixed(3)+' 20" class="'+(bright?'earned':'unearned')+'"/>';
 }).join('');
 return '<svg class="discovery-links" aria-hidden="true" viewBox="0 0 100 20" preserveAspectRatio="none">'+lines+'</svg>';
}
export function researchChartHtml({techs,focus,known,active,queue,available,picture,quote,costIcon,time,route,forecast}){
 const chart=discoveryChart(techs,focus);if(!chart)return '';
 const {centre,parents,children}=chart,byId=new Map(techs.map(t=>[t.id,t]));
 const status=id=>discoveryChartState(id,known,active,queue,available),state=status(centre.id);
 const node=(t,selected=false)=>{
  const s=status(t.id),extra=selected||parents.includes(t)?[]:techRequirements(t).filter(id=>id!==centre.id&&!known.includes(id)).map(id=>byId.get(id)?.name||id);
  const accessible=t.name+' · '+CHART_STATES[s]+(extra.length?' · also needs '+extra.join(' and '):'');
  return '<button class="discovery-node '+s+(selected?' chosen':'')+'" data-do="research-focus" data-tech="'+e(t.id)+'" aria-pressed="'+selected+'" aria-label="'+e(accessible)+'">'+
   '<span class="discovery-medallion">'+picture(t)+'</span><strong>'+e(t.name)+'</strong><small>'+e(CHART_STATES[s])+'</small>'+
   (extra.length?'<span class="discovery-extra">+ '+e(extra.join(' + '))+'</span>':'')+'</button>';
 };
 const row=(items,cls)=>'<div class="discovery-nodes '+cls+'" style="--node-count:'+items.length+'">'+items.map(t=>node(t)).join('')+'</div>';
 const options=techs.map(t=>'<option value="'+e(t.id)+'" '+(t.id===centre.id?'selected':'')+'>'+e(t.name+' · '+CHART_STATES[status(t.id)])+'</option>').join('');
 const pathNames=route.map(id=>byId.get(id)?.name||id),missing=techRequirements(centre).filter(id=>!known.includes(id)).map(id=>byId.get(id)?.name||id);
 let action='';
 if(state==='known')action='<span class="discovery-receipt">Already discovered</span>';
 else if(state==='active')action='<span class="discovery-receipt">Research in progress</span>';
 else if(state==='planned')action='<span class="discovery-receipt">In your research plan</span>';
 else if(route.length)action='<button class="primary discovery-commit" data-do="plan-research" data-tech="'+e(centre.id)+'">'+(active?'Queue ':'Plan ')+e(centre.name)+' <span>'+e(forecast)+'</span></button>';
 else action='<span class="discovery-receipt">No available path</span>';
 return '<section class="discovery-chart" aria-label="Research paths"><div class="discovery-chart-head"><span>Explore a discovery</span><select data-research-focus aria-label="Explore a discovery">'+options+'</select></div>'+
  '<div class="discovery-diagram">'+(parents.length?'<p class="discovery-caption">Requires</p>'+row(parents,'parents')+chartLink(parents,true,status,centre):'')+
  '<div class="discovery-nodes centre" style="--node-count:1">'+node(centre,true)+'</div>'+
  (children.length?chartLink(children,false,status,centre)+row(children,'children')+'<p class="discovery-caption">Leads to</p>':'')+'</div>'+
  '<div class="discovery-detail"><p>'+e(centre.desc)+'</p>'+
  (state!=='known'?'<div class="discovery-cost">'+costIcon+' '+e(quote.cost)+' science <small>'+e(time)+(quote.saving?' · '+e(quote.saving)+' inspired':'')+'</small></div>':'')+
  (missing.length?'<p class="discovery-needs">Needs '+e(missing.join(' + '))+'</p>':'')+
  (pathNames.length>1?'<p class="discovery-route">Plan: '+e(pathNames.join(' → '))+'</p>':'')+
  action+'</div></section>';
}
