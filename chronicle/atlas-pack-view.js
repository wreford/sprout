import {PACK_CAPACITY,GEAR,packItems,packLoot,stashItems,packTravelOptions,slotsUsed,gearOffer} from './atlas-pack.js?v=106-pack';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const size=n=>n+' '+(n===1?'space':'spaces');
const charges=n=>n+' '+(n===1?'charge':'charges');
const icon=(item)=>'<i aria-hidden="true" class="pack-icon '+e(GEAR[item.type].rarity.toLowerCase())+'">'+e(GEAR[item.type].icon)+'</i>';
export function packSummary(s){
 const items=packItems(s),loot=packLoot(s);
 return slotsUsed(items)+'/'+PACK_CAPACITY+' spaces'+(loot.length?' · '+loot.length+' '+(loot.length===1?'find':'finds'):'');
}
export function packEntry(s){
 if(!s.units.some(u=>u.type==='traveler'))return '';
 return '<button class="choice pack-entry" data-do="atlas-pack"><span><strong>Atlas’s backpack</strong><small>Limited-use equipment · carried through gates</small></span><span>'+e(packSummary(s))+' ›</span></button>'
}
function slots(items){
 const occupied=items.flatMap(x=>Array.from({length:GEAR[x.type].size},(_,i)=>'<i class="filled '+e(GEAR[x.type].rarity.toLowerCase())+'" aria-hidden="true">'+(i===0?e(GEAR[x.type].icon):'·')+'</i>'));
 return '<div class="pack-spaces" role="img" aria-label="'+slotsUsed(items)+' of '+PACK_CAPACITY+' spaces used">'+occupied.join('')+Array.from({length:PACK_CAPACITY-occupied.length},()=>'<i aria-hidden="true">·</i>').join('')+'</div>';
}
export function backpackHtml(G,s){
 const items=packItems(s),loot=packLoot(s),used=slotsUsed(items),alive=s.units.some(u=>u.type==='traveler');
 const row=(x,found=false)=>{const g=GEAR[x.type],offer=gearOffer(G,s,x),fits=used+g.size<=PACK_CAPACITY;
  return '<article class="pack-item">'+icon(x)+'<div><small class="pack-rarity '+e(g.rarity.toLowerCase())+'">'+e(g.rarity)+' · '+size(g.size)+' · '+charges(x.charges)+'</small><strong>'+e(g.name)+'</strong><small>'+e(g.detail)+'</small>'+(found?'<small>'+e(x.source)+'</small>':'')+'</div><div class="pack-actions">'+(found?'<button data-do="gear-take" data-key="'+e(x.id)+'" '+(!fits||s.victory?'disabled':'')+'>'+(fits?'Pack':'Full')+'</button>':'<button data-do="gear-choose" data-key="'+e(x.id)+'" '+(!offer.ready?'disabled title="'+e(offer.reason)+'"':'')+'>Use</button><button data-do="gear-leave" data-key="'+e(x.id)+'" '+(s.victory?'disabled':'')+'>Store</button>')+'</div>'+(!found&&!offer.ready?'<small class="pack-unready">'+e(offer.reason)+'</small>':'')+'</article>';
 };
 if(!alive)return '<h2>Atlas’s backpack</h2><p>Atlas is not here to carry it.</p>';
 return '<div class="pack-head"><h2>Atlas’s backpack</h2><span class="badge gold">'+used+'/'+PACK_CAPACITY+'</span></div>'+slots(items)+'<p>One pack for every world. Spent gear frees its space; charges never refill at a gate. Store gear safely at the sanctuary; choose it again at a jump.</p>'+
 (items.length?items.map(x=>row(x)).join(''):'<p class="small-note">The pack is empty.</p>')+
 (stashItems(s).length?'<p class="small-note">Sanctuary stash: '+stashItems(s).length+' '+(stashItems(s).length===1?'item':'items')+' · available at your next jump.</p>':'')+(loot.length?'<h3>Found in this world</h3><p class="small-note">Pack what you need now. Other finds go to the sanctuary at your next jump.</p>'+loot.map(x=>row(x,true)).join(''):'<p class="small-note">Explore ruins or venture through an ancient gate to find rare gear.</p>');
}
export function pulseTargetHtml(G,s,key){
 const x=packItems(s).find(x=>x.id===key);if(x?.type!=='pulse')return '';
 const o=gearOffer(G,s,x);if(!o.ready)return '';
 return '<h2>Emergency pulse</h2><p>One of '+charges(x.charges)+' remaining. Spend all Atlas’s movement. Choose a hostile unit:</p>'+o.targets.map(t=>'<button class="choice" data-do="gear-target" data-key="'+e(key)+'" data-rival="'+t.rival+'" data-id="'+t.id+'"><span>'+e(t.name)+'<small>'+t.hp+' → '+Math.max(0,t.hp-60)+' HP</small></span><span>Use ›</span></button>').join('')+'<button class="choice" data-do="atlas-pack">Back to backpack</button>';
}
export function packTravelHtml(s){
 const options=packTravelOptions(s),used=slotsUsed(packItems(s));
 const option=x=>'<label class="saga-option"><input type="checkbox" name="gear" value="'+e(x.id)+'" data-size="'+GEAR[x.type].size+'" '+(x.packed?'checked':'')+'>'+icon(x)+'<span><strong>'+e(GEAR[x.type].name)+'</strong><small>'+size(GEAR[x.type].size)+' · '+charges(x.charges)+'</small></span></label>';
 return '<details class="saga-pack pack-crossing"><summary>Backpack · <span id="pack-travel-spaces">'+used+'</span>/'+PACK_CAPACITY+' spaces</summary><p>Only the backpack crosses. Unchecked gear stays safely in the sanctuary, ready for later jumps.</p>'+(options.length?'<h4>Packed</h4>'+(options.some(x=>x.packed)?options.filter(x=>x.packed).map(option).join(''):'<p class="small-note">Nothing currently packed.</p>')+(options.some(x=>!x.packed)?'<h4>Sanctuary stash &amp; new finds</h4>'+options.filter(x=>!x.packed).map(option).join(''):''):'<p>Nothing packed yet.</p>')+'</details>';
}
