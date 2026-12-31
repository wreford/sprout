import {unityText} from './cohesion-view.js';
// One illustrated roster, one selected profile, no duplicate full cards.
// The selection is local UI state: inspecting a portrait never changes a save.
export function councilRows({G,state,roster,filter,selection}){
 const patron=G.leader(state);
 const rows=roster.map(([key,leader])=>({key,leader,rival:state.rivals.some(r=>r.leaderId===key),chosen:state.leaderId===key,available:!patron&&G.patronAvailable(state,key)}));
 const displayed=filter==='available'?rows.filter(r=>r.available):filter==='rivals'?rows.filter(r=>r.rival):rows;
 return {rows,displayed,selected:displayed.find(r=>r.key===selection)||null,patron};
}
export function councilGridHtml({G,state,roster,filter,selection,safe,cardArt}){
 const {rows,displayed,selected,patron}=councilRows({G,state,roster,filter,selection});
 const tabs='<div class="subtabs council-filter" aria-label="Council roster filters">'+[['all','All',rows.length],['available','Available',rows.filter(r=>r.available).length],['rivals','Rivals',rows.filter(r=>r.rival).length]].map(([key,label,n])=>'<button data-do="council-filter" data-mode="'+key+'" aria-pressed="'+(filter===key)+'">'+label+' '+n+'</button>').join('')+'</div>';
 const status=r=>r.chosen?'On council':r.available?'Available':r.rival?'Rival ruler':patron?'Council filled':'Unavailable';
 const grid='<div class="council-gallery" aria-label="Historical rulers">'+displayed.map(r=>'<button type="button" class="council-tile '+(r.chosen?'chosen ':'')+(r.rival?'rival ':'')+'" data-do="council-profile" data-key="'+safe(r.key)+'" aria-pressed="'+(selected?.key===r.key)+'" aria-label="'+safe(r.leader.name+' · '+r.leader.civilization+' · '+status(r))+'">'+cardArt(r.key,true)+'<strong>'+safe(r.leader.civilization)+'</strong><small>'+safe(r.leader.name)+'</small></button>').join('')+'</div>';
 if(!displayed.length)return tabs+'<p class="small-note">No rulers match this filter.</p>';
 let profile='';
 if(selected){const {key,leader:l,chosen,available}=selected;
  profile='<article id="council-profile" class="leader-profile council-inspector '+(chosen?'selected':'')+'">'+cardArt(key,true)+'<div class="leader-profile-copy"><h3>'+safe(l.name)+'</h3><small>'+safe(l.civilization)+' · '+safe(l.years)+'</small><strong>'+safe(l.trait)+'</strong><p>'+safe(unityText(l.ability))+'</p><div class="signature-detail">'+cardArt('signature-'+key)+'<div><strong>'+safe(l.unit.name)+'</strong><p>'+safe(l.unit.desc)+'</p></div></div><details><summary>Historical inspiration</summary><p>'+safe(l.bio)+' <a href="'+safe(l.source)+'" target="_blank" rel="noopener noreferrer">Source ↗</a></p><small>Abilities and artwork are fictional interpretations.</small></details><button class="choice" data-do="society-act" data-mode="choose-patron" data-key="'+safe(key)+'" '+(available?'':'disabled')+'>'+(available?'Invite to council':status(selected))+'</button></div></article>';
 }
 return tabs+(profile||'<p class="small-note council-prompter">Tap a portrait to compare. Invite one patron.</p>')+grid;
}
