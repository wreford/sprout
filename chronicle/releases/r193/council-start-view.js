// A one-time founding choice: the actual offer data and ordinary reducer
// remain the source of every reward. UI names describe the immediate payoff.
import {foundingChoice} from './opening.js?v=92-culture';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const headline=p=>p.recruit==='builder'?'Build faster':p.recruit==='warrior'?'Defend your city':'Research sooner';
function gain(p,G){
 return [p.recruit&&'Free '+G.PROJECTS[p.recruit].name,p.production&&'+'+p.production+' production',p.science&&'+'+p.science+' science',p.gold&&'+'+p.gold+' gold',p.food&&'+'+p.food+' food'].filter(Boolean).join(' · ')
}
function impact(G,state,map,p,pending){
 if(!pending)return p.recruit==='builder'?'Improve land and start building.':p.recruit==='warrior'?'Guards your capital until you wake it.':'No extra unit. More research sooner.';
 const effect=foundingChoice(state,pending,p),capital=state.cities[0];
 if(effect.project&&capital&&G.availableProject(state,capital,effect.project,map))return 'Your capital starts '+G.PROJECTS[effect.project].name+'.';
 if(p.recruit==='builder')return 'Your Builder can improve land; current production stays.';
 if(p.recruit==='warrior')return effect.guard?'Guards your capital until you wake it.':'Use the Infantry to guard your capital.';
 return 'No extra unit. More research sooner.'
}
export function foundingBonusPrompt(G,id){
 const offer=G.OPENING_FINDS.council.choices[0];
 return '<div class="founding-bonus-note"><span><small>Found city includes</small><strong>'+e(gain(offer,G))+'</strong></span><button class="quiet-action land-choice" data-do="founding-options" data-id="'+e(id)+'" aria-label="Change starting bonus">Change bonus ›</button></div>'
}
export function foundingBonusHtml(G,state,map,{unitId,pending}={}){
 const newCity=!pending;
 return '<section class="council-start"><h2>Starting bonus</h2><p class="small-note">'+(newCity?'Pick one to found your city.':'Pick one. Tap to claim it.')+'</p>'+G.OPENING_FINDS.council.choices.map((p,i)=>{
  const recommended=newCity&&i===0;
  return '<button class="choice council-bonus'+(recommended?' default-bonus':'')+'" data-do="'+(newCity?'settle-council':'opening-choose')+'" '+(newCity?'data-id="'+e(unitId)+'"':'data-key="'+e(pending.key)+'"')+' data-choice="'+i+'"><span><span class="council-bonus-title">'+e(headline(p))+(recommended?'<small>Default</small>':'')+'</span><strong class="council-gain">'+e(gain(p,G))+'</strong><small>'+e(impact(G,state,map,p,pending))+'</small></span><span aria-hidden="true">›</span></button>'
 }).join('')+'</section>'
}
