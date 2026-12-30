import {unityText} from './cohesion-view.js';
// Presentation only: the same model used by the CPU owns every amount and action.
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const labels=['food','production','gold','science']
export const giftText=(v=[])=>v.map((n,i)=>n?'+'+n+' '+labels[i]:'').filter(Boolean).join(' · ')||'No gift'
const perTurn=v=>giftText(v)+' / turn'
const art=(q,kind)=>'art/city-'+q.specialty+'-v93.webp'
export function cityDiplomacyFacts(G,engine,s,map,id){
 const offer=G.cityStateOffer(s,id,engine)
 if(!offer)return null
 const quests=G.cityStateQuests(engine,s,map,id),friendship=G.cityStateFriendship(engine,s,id),favour=G.cityStateFavour(engine,s,map,id)
 const kind=G.CITY_STATE_TYPES[offer.city.type],actual=offer.allied?(friendship.closest==='you'?friendship.gift:offer.reward):null
 return {offer,quests,friendship,favour,kind,actual,art:art(quests,kind),ready:!!favour?.options.some(o=>o.ready)&&!s.victory}
}
function requests(q){
 if(!q.offer.allied)return ''
 const list=q.quests.quests,active=list.find(x=>!x.done)
 return '<section class="dip-section"><div class="dip-title"><h3>Requests</h3><small>'+list.filter(x=>x.done).length+' / 2 completed</small></div>'+
 (list.length?list.map(x=>'<article class="dip-request '+(x.done?'done':'')+'"><strong>'+e(x.text)+'</strong><small>'+ (x.done?(x.helped?'Closed after their assistance':'Completed · turn '+x.turn)+(x.paid?' · '+e(giftText(x.paid))+' received':''):e(x.value+' / '+x.need)+' · '+e(giftText(q.quests.thanks))+' on completion')+'</small>'+(!x.done?'<progress value="'+x.value+'" max="'+x.need+'" aria-label="'+e(x.text)+'"></progress>':'')+'</article>').join(''):'<p class="small-note">Their first request arrives on a subsequent turn.</p>')+
 (active?'<small class="dip-note">Completes automatically when the requirement is met.</small>':'')+'</section>'
}
function favourButton(q,o,primary=false){
 return '<button class="choice dip-favour '+(primary?'primary':'')+'" data-do="city-state-favour" data-id="'+q.offer.city.id+'"'+(o.choice?' data-choice="'+e(o.choice)+'"':'')+(!o.ready?' disabled':'')+'><span>'+e(o.label)+'<small>'+e(o.detail)+'</small></span><span>'+(o.ready?'Free':'—')+'</span></button>'
}
// A free earned favour outranks requests and history. Gatekeepers with two
// genuine choices keep both (the story belongs to the player, not the UI).
export function cityDiplomacyNext(q,s){
 const {offer:o,favour:f,kind}=q;
 if(s.victory)return {kind:'none',label:'This era has ended'};
 if(!o.allied){
  const requirement=!s.cities.length?'Found your first city to negotiate.':o.quest?'Building requirement met.':kind.quest+' in any city for a free compact.';
  return {kind:'compact',ready:o.available,label:o.quest?'Sign free compact':'Send delegation',cost:o.cost,requirement,short:o.available?(o.quest?'Free compact ready':'Delegation · '+o.cost+' gold'):!s.cities.length?'Found a city first':'Need '+Math.max(0,o.cost-s.gold)+' more gold'};
 }
 const ready=(f?.options||[]).filter(x=>x.ready);
 if(f?.owed&&ready.length)return {kind:'favour',ready,short:f.owed+' favour'+(f.owed===1?'':'s')+' ready'};
 return {kind:'none',label:f?.owed?'Favour owed · requirement not met':'No action needed'};
}
function favourSection(q,s){
 const f=q.favour;if(!f)return '';
 const next=cityDiplomacyNext(q,s),ready=next.kind==='favour'?next.ready:[],other=f.options.filter(o=>!ready.includes(o));
 return '<section class="dip-section dip-favours"><div class="dip-title"><h3>'+(ready.length?'Favour ready':'Favours')+'</h3><small>'+f.owed+' owed · '+f.used+' / 2 used</small></div>'+
 (f.used>=2?'<p class="small-note">All favours received.</p>':!f.owed?'<p class="small-note">Complete a request to earn a free favour.</p>':ready.length?ready.map(o=>favourButton(q,o,ready.length===1)).join('')+(other.length?'<details class="dip-history"><summary>Other favour options</summary>'+other.map(o=>favourButton(q,{...o,ready:false})).join('')+'</details>':''):s.victory?'<p class="small-note">This era has ended.</p>':f.options.map(o=>favourButton(q,{...o,ready:false})).join(''))+
 (f.given.length?'<details class="dip-history"><summary>Previous favours ('+f.given.length+')</summary>'+f.given.map(x=>'<p>Turn '+x.turn+' · '+e(unityText(x.said||'Favour received'))+'</p>').join('')+'</details>':'')+'</section>'
}
function friendshipSection(q){
 const f=q.friendship
 if(!q.offer.allied)return ''
 const next=f.closest==='you'?'You are their closest friend.':f.closest==='unknown'?'Their closest friend is an empire you have not met.':f.closest?f.closest+' is their closest friend.':'No closest friend yet.'
 return '<section class="dip-section"><div class="dip-title"><h3>Influence</h3><small>'+f.influence+' influence</small></div><p>'+e(next)+'</p>'+
 '<progress value="'+Math.min(f.influence,f.from)+'" max="'+f.from+'" aria-label="Minimum influence for closest friend"></progress><small class="dip-note">'+e(f.quests+' fulfilled requests · '+f.craft+' '+f.craftName)+' · Closest friend requires at least '+f.from+'.</small>'+
 (f.behind>0?'<small class="dip-note">Gain '+f.behind+' more influence to pass '+e(f.closest)+'.</small>':'')+
 '<div class="dip-bonus"><b>'+e(giftText(f.extra))+'</b> / turn extra for closest friendship</div></section>'
}
export function cityDiplomacyHtml(G,engine,s,map,id){
 const q=cityDiplomacyFacts(G,engine,s,map,id);if(!q)return ''
 const {offer:o,quests,kind,friendship:f}=q
 const next=cityDiplomacyNext(q,s),terms=o.allied?'':('<section class="dip-section dip-next"><div class="dip-title"><h3>Make a compact</h3><small>'+e(next.short||next.label)+'</small></div>'+
 '<button class="choice primary" data-do="city-state-sign" data-id="'+id+'" '+(o.available?'':'disabled')+'><span>'+e(o.quest?'Sign free compact':'Send delegation')+'</span><span>'+(o.quest?'Free':o.cost+' gold')+'</span></button>'+
 '<small class="dip-note">'+e(next.requirement||'This era has ended.')+'</small></section>')
 return '<section class="dip-card"><div class="dip-hero"><img src="'+q.art+'" alt="" decoding="async"><div><small>'+e(quests.name)+'</small><h2>'+e(o.city.name)+'</h2><span class="badge '+(f.closest==='you'?'teal':'')+'">'+(o.allied?(f.closest==='you'?'Closest friend':'Friendship compact'):'Independent city')+'</span></div></div>'+
 '<div class="city-state-reward"><strong>'+(o.allied?'':'Potential: ')+e(perTurn(q.actual||o.reward))+'</strong><small>'+G.cityStateStrength(s)+'× benefits · current capital'+(f.closest==='you'?' · including friendship bonus':'')+'</small></div>'+terms+
 (o.allied?(next.kind==='favour'?favourSection(q,s)+requests(q):requests(q)+favourSection(q,s))+friendshipSection(q):'<p class="small-note">A compact opens two special requests and two possible favours.</p>')+
 '<button class="choice dip-locate" data-do="city-state-locate" data-id="'+id+'"><span>Find on map</span><span>›</span></button></section>'
}
export function cityDiplomacyList(G,engine,s,map,filter='all'){
 if(!G.cityStates(s).length)return ''
 const rows=G.knownCityStates(s).map(c=>cityDiplomacyFacts(G,engine,s,map,c.id)).filter(Boolean)
 const counts={all:rows.length,ready:rows.filter(q=>q.ready).length,friend:rows.filter(q=>q.offer.allied).length,other:rows.filter(q=>!q.offer.allied).length}
 const visible=rows.filter(q=>filter==='ready'?q.ready:filter==='friend'?q.offer.allied:filter==='other'?!q.offer.allied:true).sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(b.friendship.closest==='you')-Number(a.friendship.closest==='you')||a.offer.city.name.localeCompare(b.offer.city.name))
 return '<section class="city-state-list dip-list"><h3>Independent cities <small>'+counts.all+' discovered · '+counts.friend+' friend'+(counts.friend===1?'':'s')+'</small></h3>'+
 (rows.length?'<div class="subtabs dip-filters">'+[['all','All'],['ready','Favours'],['friend','Friends'],['other','Independent']].map(([k,label])=>'<button data-do="city-state-filter" data-mode="'+k+'" aria-pressed="'+(filter===k)+'">'+label+' '+counts[k]+'</button>').join('')+'</div>':'')+
 (!rows.length?'<p>Explore to discover independent cities and their requests.</p>':!visible.length?'<p class="small-note">No cities in this view.</p>':visible.map(q=>{const o=q.offer,a=q.quests.quests.find(v=>!v.done),next=cityDiplomacyNext(q,s);return '<button class="city-state-row dip-row" data-do="city-state-menu" data-id="'+o.city.id+'"><img src="'+q.art+'" loading="lazy" decoding="async" alt=""><span><strong>'+e(o.city.name)+'</strong><small>'+e(q.quests.name)+' · '+(q.friendship.closest==='you'?'Closest friend':o.allied?'Compact':'Independent')+'</small><b>'+e(perTurn(q.actual||o.reward))+(o.allied?'':' potential')+'</b>'+(q.ready?'<small class="dip-ready">'+e(next.short)+'</small>':next.kind==='compact'?'<small class="'+(next.ready?'dip-ready':'')+'">'+e(next.short)+'</small>':a?'<small>'+e(a.text)+' · '+a.value+'/'+a.need+'</small>':'')+'</span><span aria-hidden="true">›</span></button>'}).join(''))+'</section>'
}
