// The Vows page. Markup only: every number comes from the shared rules.
const plural=(n,word)=>n+' '+word+(n===1?'':'s');
const terms=t=>'Keep it: +'+t.prestige+' prestige, +'+t.kept+' cohesion, and the gift for '+plural(t.gift,'turn')+'. Break it: up to −'+t.broken+' cohesion, less for what you finished. It heals within '+plural(t.term,'turn')+'.';
// Advice is worked out once per snapshot, however often the page redraws.
const known=new WeakMap(),advice=(G,engine,s,map)=>{let a=known.get(s);if(!a)known.set(s,a=G.vowAdvice(engine,s,map));return a};
export function vowLabel(G,engine,s,map){
 const v=G.activeVow(s);if(v)return 'Vow '+Math.floor(v.done)+'/'+v.need+' · by turn '+v.by;
 // A quiet mention for two turns in each term, and only when something fits.
 if(!s.cities.length||s.turn%G.vowTerms(engine,s,'soil',0).term>1)return '';
 const best=advice(G,engine,s,map)[0];return best?'Society · a vow within reach':''
}
export function rivalVow(G,r,safe){
 const v=G.activeVow(r),last=G.vowsOf(r).last;
 return v?'<p class="vow-line">Has vowed: '+safe(G.vowText(v.kind,v.need))+' by turn '+v.by+' · '+v.done+'/'+v.need+'</p>':last?'<p class="vow-line">'+(last.kept?'Kept a vow: ':'Broke a vow: ')+safe(last.text)+' · turn '+last.turn+'</p>':''
}
export function vowPane({G,engine,state,map,safe,progress}){
 const v=G.activeVow(state),all=G.vowsOf(state),gift=G.vowGift(state),word=G.vowWord(engine,state);let html='';
 if(gift)html+='<div class="vow-card kept"><strong>'+safe(G.VOWS[gift.kind].name)+' · your gift</strong><p>'+safe(G.vowGiftText(state,gift.kind))+' until turn '+gift.until+'.</p></div>';
 if(v){
  html+='<div class="vow-card sworn"><div class="title-row"><strong>'+safe(G.VOWS[v.kind].name)+'</strong><span class="badge gold">By turn '+v.by+'</span></div><p>'+safe(G.vowText(v.kind,v.need))+'</p>'+progress(v.done,v.need,'gold')+'<p>Gift: '+safe(G.vowGiftText(state,v.kind))+'.</p><p class="small-note">'+v.done+' of '+v.need+'. '+terms(G.vowTerms(engine,state,v.kind,v.size))+'</p>';
  if(v.kind==='lamp')html+='<button class="choice" data-do="vow-visit" '+(G.vowVisitOrder(engine,state,map)?'':'disabled')+'><span>Send Atlas to the next city</span><span>›</span></button>';
  if(v.kind==='hand'){
   const left=v.need-v.done,part=Math.min(left,state.gold),to=G.vowPartners(state);
   html+=to.length?to.map(j=>'<button class="choice" data-do="vow-give" data-id="'+j+'" data-gold="'+part+'" '+(part<1?'disabled':'')+'><span>Give to '+safe(state.rivals[j].name)+'</span><span>'+part+' gold</span></button>').join(''):'<p>No civilization you have met can take it now.</p>'
  }
  return html+'</div>'
 }
 const offers=G.vowChoices(engine,state,map),fits=advice(G,engine,state,map),fit=k=>fits.find(q=>q.kind===k);
 const card=({kind,sizes})=>'<section class="vow-card"><strong>'+safe(G.VOWS[kind].name)+'</strong><p>'+safe(G.VOWS[kind].deed)+'. <span class="vow-gift">Gift: '+safe(G.vowGiftText(state,kind))+'.</span></p><div class="vow-sizes">'+sizes.map(({size,need})=>'<button data-do="vow-ask" data-kind="'+kind+'" data-size="'+size+'"><small>'+G.VOW_SIZES[size]+(fit(kind)?.size===size?' · at your pace':'')+'</small><b>'+need+'</b></button>').join('')+'</div></section>';
 const near=fits.map(q=>offers.find(o=>o.kind===q.kind)).filter(Boolean),rest=offers.filter(o=>!near.includes(o));
 html+='<p>Promise one thing in public and keep it by turn '+(state.turn+G.vowTerms(engine,state,'soil',0).term)+'. You choose what, and how much. Nothing here is required.</p>';
 if(near.length)html+='<h3>Within reach</h3>'+near.map(card).join('');
 if(rest.length)html+='<details class="vow-more"'+(near.length?'':' open')+'><summary>'+(near.length?'Other promises':'Promises')+' · '+rest.length+'</summary>'+rest.map(card).join('')+'</details>';
 if(!offers.length)html+='<p>No vow is open to you now.</p>';
 if(all.mend)html+='<p class="small-note">Your broken vow is healing: '+(all.mend.total-all.mend.given)+' cohesion still to come back by turn '+all.mend.by+'.</p>';
 if(all.kept||all.broken)html+='<p class="small-note">'+(all.kept||0)+' kept, '+(all.broken||0)+' broken. '+(word>0?'Rivals trust your word: peace costs '+word*4+' gold less.':word<0?'Until it heals, peace costs '+-word*4+' gold more.':'')+'</p>';
 return html
}
export function vowAsk({G,engine,state,map,safe},kind,size){
 const pick=G.vowChoices(engine,state,map).find(q=>q.kind===kind)?.sizes.find(q=>q.size===size);if(!pick)return null;
 const t=G.vowTerms(engine,state,kind,size);
 return '<h2>'+safe(G.VOWS[kind].name)+'</h2><img class="vow-art" src="art/atlas-vow-v72.webp" width="1279" height="720" alt="Atlas before the council at dawn"><p><strong>'+safe(G.vowText(kind,pick.need))+' by turn '+(state.turn+t.term)+'.</strong></p><p>Gift: '+safe(G.vowGiftText(state,kind))+'.</p><p>'+terms(t)+'</p><p class="small-note">Every ruler you know will hear it. A vow cannot be taken back.</p><button class="choice primary" data-do="vow-swear" data-kind="'+kind+'" data-size="'+size+'"><span>Swear it</span><span>'+G.VOW_SIZES[size]+'</span></button>'
}
