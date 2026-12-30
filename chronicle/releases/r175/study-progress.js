// A read-only view of the two actual selected studies. Both use the same
// current-rate estimate as Research; no projected future income or auto choice.
import {techCatalog,researchQuote,researchEstimate} from './game-model.js?v=99-harvest';
import {CIVICS,CIVIC_BY_ID,civicQuote,civicAvailable} from './civics.js?v=96-journeys';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const studyEta=q=>q.stalled?'Stalled · no income':q.turns===1?'Next turn':'~'+q.turns+' turns';
export function studyProgress(engine,s,kind,rate){
 const civic=kind==='culture',stock=civic?s.culture?.points??0:s.science??0,unit=civic?'culture':'science',title=civic?'Civic progress':'Research progress';
 const catalog=civic?CIVICS:techCatalog(s),done=civic?s.culture?.completed??[]:s.techs;
 const item=civic?CIVIC_BY_ID[s.culture?.study]:catalog.find(q=>q.id===s.research);
 const active=item&&!done.includes(item.id)&&(!civic||civicAvailable(s,item));
 const base={unit,title,stock,rate,active:!!active,canOpen:!s.landing};
 if(s.landing)return {...base,active:false,reason:'Found your first city to begin '+(civic?'civic development.':'research.')};
 if(civic&&!s.culture)return {...base,active:false,reason:'Civic development has not begun.'};
 if(!active)return {...base,reason:done.length>=catalog.length?'All '+(civic?'civics':'discoveries')+' completed.':(civic?'No civic selected.':'No research selected.')+' Your '+unit+' is saved.'};
 const quote=civic?civicQuote(engine,s,item):researchQuote(engine,s,item),estimate=researchEstimate(stock,rate,quote.cost);
 return {...base,name:item.name,cost:quote.cost,left:estimate.left,eta:s.victory?'Era ended':civic&&!s.cities.length?'Stalled · no city':studyEta(estimate),saving:civic?quote.base-quote.cost:quote.saving};
}
export function studyProgressHtml(q,{historical=false}={}){
 const action=q.unit==='science'?'Research':'Civics',kind=q.unit==='science'?'blue':'violet',earned=Math.max(0,Math.min(q.stock,q.cost??0));
 return '<section class="study-quick"><h2>'+esc(q.title)+'</h2><p class="study-bank"><strong>'+esc(q.stock)+'</strong> '+q.unit+' stored <span> · '+esc(q.rate>=0?'+'+q.rate:q.rate)+'/turn</span></p>'+
 (historical?'<p class="small-note">Current timeline, not the historical map.</p>':'')+
 (q.active?'<div class="study-current"><h3>'+esc(q.name)+'</h3><p class="study-count"><b>'+esc(earned)+' / '+esc(q.cost)+'</b><span>'+esc(q.left)+' remaining</span></p><div class="progress '+kind+'" role="progressbar" aria-label="'+esc(q.name)+'" aria-valuemin="0" aria-valuemax="'+esc(Math.max(0,q.cost))+'" aria-valuenow="'+esc(earned)+'"><i style="width:'+Math.min(100,q.cost>0?100*earned/q.cost:100)+'%"></i></div><p><strong>'+esc(q.eta)+'</strong>'+(q.saving>0?' · '+esc(q.saving)+' saved by inspiration':'')+'</p><small>Estimated at the current income.</small></div>':'<p class="study-idle">'+esc(q.reason)+'</p>')+
 (q.canOpen?'<button class="choice primary" data-do="study-progress-open" data-mode="'+q.unit+'"><span>Open '+action+'</span><span aria-hidden="true">›</span></button>':'')+'</section>';
}
