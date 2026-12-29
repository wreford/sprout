// How the research screen words its forecast, shortens long unlock lists and
// finds the painted thumbnails. No game rules live here.
export const TECH_ART=Object.freeze({irrigation:'tech-irrigation-v69.webp',masonry:'tech-masonry-v69.webp',sailing:'tech-seafaring-v69.webp',pottery:'tech-pottery-v69.webp',
 writing:'tech-writing-v94.webp',currency:'tech-currency-v94.webp',metallurgy:'tech-metallurgy-v94.webp',navigation:'tech-navigation-v94.webp',printing:'tech-printing-v94.webp',sanitation:'tech-sanitation-v94.webp',steam:'tech-steam-v94.webp',electricity:'tech-electricity-v94.webp',radio:'tech-radio-v94.webp'});
// The drawn symbol stays underneath, so a missing painting leaves the symbol.
// The browser fetches a painting only once the card holding it is on show.
export const techPicture=(id,symbol)=>'<span class="tech-icon">'+symbol+(Object.hasOwn(TECH_ART,id)?'<img class="tech-art" src="art/'+TECH_ART[id]+'" loading="lazy" decoding="async" alt="">':'')+'</span>';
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
export function compactTechRow({tech,picture,costIcon,done=false,enabled=false,planning=false,planned=false,recommended=false,requirements=[],route=[],cost=0,time='',accessibleTime=time,saving=0,objective='',unlocks=[]}){
 const name=e(tech.name),req=requirements.join(' + '),routeText=route.join(' → '),state=done?'known':enabled?'available':'locked';
 const label=done?'Known '+tech.name:planning?(planned?'Planned '+tech.name:enabled?'Plan '+tech.name+(route.length?' via '+routeText:''):'Unavailable '+tech.name):enabled?'Research '+tech.name+' · '+cost+' science · '+accessibleTime:'Locked '+tech.name;
 const info=[...(objective&&!done?['<p><strong>Inspiration</strong> '+e(objective)+'</p>']:[]),...(unlocks.length?['<p><strong>Opens</strong> '+e(unlocks.join(' · '))+'</p>']:[])].join('');
 const card='<button class="tech-card '+state+(recommended?' recommended-tech':'')+'" data-do="'+(planning?'plan-research':'research')+'" data-tech="'+e(tech.id)+'" '+(!enabled?'disabled':'')+' aria-label="'+e(label+' · '+tech.desc+(req?' · needs '+req:'')+(saving?' · Inspired, '+saving+' science saved':''))+'">'+picture+'<span class="tech-copy"><strong>'+name+'</strong><span>'+e(tech.desc)+'</span>'+(recommended?'<small class="tech-suggested">✦ Suggested</small>':'')+(req?'<small class="tech-route">Needs '+e(req)+'</small>':'')+(planning&&route.length?'<small class="tech-route">Via '+e(routeText)+'</small>':'')+'</span><span class="tech-cost">'+(done?'Known':planned&&planning?'Planned':enabled?costIcon+' '+e(cost):'Locked')+(enabled?'<small>'+e(time)+'</small>':'')+(saving&&!done?'<small class="tech-saved">−'+e(saving)+' inspired</small>':'')+'</span></button>';
 // A true sibling disclosure: revealing an inspiration cannot start research.
 return '<div class="compact-tech-entry '+state+(info?' has-info':'')+'">'+card+(info?'<details class="compact-tech-info"><summary aria-label="Details for '+name+'" title="Details">ⓘ</summary><div>'+info+'</div></details>':'')+'</div>'
}
export function activeResearchLine({tech,picture,progress,time,remaining,saving}){
 return '<section class="compact-research-active" aria-label="Current research">'+picture+'<div><small>Researching</small><strong>'+e(tech.name)+'</strong>'+progress+'</div><span class="compact-research-eta"><b>'+e(time)+'</b><small>'+e(remaining)+' science left'+(saving?' · inspired':'')+'</small></span></section>'
}
export function researchScreenHtml({planning=false,active='',queueCount=0,queueHtml='',available=[],future='',known='',eraProgress='',context='',knownAll=false}){
 const toolbar='<header class="research-toolbar"><h2>'+ (planning?'Research plan':'Research')+'</h2><button data-do="research-mode" data-mode="'+(planning?'now':'plan')+'" class="quiet-action research-planner">'+(planning?'‹ Research':'Planner'+(queueCount?' · '+queueCount:'')+' ›')+'</button></header>';
 const empty='<p class="research-no-choices">'+(knownAll?'Every discovery is complete.':'No other discoveries available now.')+'</p>';
 const choices='<div class="compact-tech-list">'+(available.length?available.join(''):empty)+'</div>';
 if(!planning)return '<section class="research-selector">'+toolbar+active+(active&&available.length?'<p class="research-switch-note">Choose another discovery</p>':'')+choices+'</section>';
 return '<section class="research-selector research-planning">'+toolbar+active+queueHtml+
 '<p class="research-switch-note">Choose a discovery to add its missing prerequisites.</p>'+
 (available.length?'<h3 class="research-section-title">Available now</h3>':'')+choices+future+known+
 (eraProgress?'<details class="tech-group research-era-fold"><summary>Era progress</summary>'+eraProgress+'</details>':'')+
 (context?'<details class="tech-group research-context"><summary>Research conditions</summary>'+context+'</details>':'')+
 '</section>';
}
