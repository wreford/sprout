import {PACK_CAPACITY,GEAR,CHRONO_SOCKETS,gearStats,chronoGems,socketOptions,packItems,packLoot,stashItems,packTravelOptions,slotsUsed,gearOffer} from './atlas-pack.js?v=106-pack';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const size=n=>n+' '+(n===1?'space':'spaces');
const charges=n=>n+' '+(n===1?'charge':'charges');
const ART_POS=Object.freeze({pulse:[0,0],salve:[50,0],lens:[100,0],folio:[0,50],forge:[50,50],compass:[100,50],ward:[0,100],gem:[50,100],pack:[100,100]});
const art=type=>{const [x,y]=ART_POS[type];return '<span class="pack-art" aria-hidden="true" style="--gear-x:'+x+'%;--gear-y:'+y+'%"></span>'};
const icon=item=>'<i aria-hidden="true" class="pack-icon '+e(gearStats(item).rarity.toLowerCase())+'">'+art(item.type)+'</i>';
export function packSummary(s){
 const items=packItems(s),loot=packLoot(s);
 return slotsUsed(items)+'/'+PACK_CAPACITY+' spaces'+(loot.length?' · '+loot.length+' '+(loot.length===1?'find':'finds'):'');
}
export function packEntry(s){
 if(!s.units.some(u=>u.type==='traveler'))return '';
 return '<button class="choice pack-entry" data-do="atlas-pack"><span class="pack-entry-title">'+art('pack')+'<span><strong>Atlas’s backpack</strong><small>Limited-use equipment · carried through gates</small></span></span><span>'+e(packSummary(s))+' ›</span></button>'
}
function slots(items){
 const occupied=items.map(x=>{const g=gearStats(x);return '<span class="pack-slot-filled '+e(g.rarity.toLowerCase())+'" style="grid-column:span '+g.size+'" aria-hidden="true" title="'+e(g.name)+' · '+size(g.size)+'">'+art(x.type)+'</span>'}).join('');
 return '<div class="pack-spaces" role="img" aria-label="'+slotsUsed(items)+' of '+PACK_CAPACITY+' spaces used">'+occupied+Array.from({length:PACK_CAPACITY-slotsUsed(items)},()=>'<i aria-hidden="true">·</i>').join('')+'</div>';
}
export function backpackHtml(G,s){
 const items=packItems(s),loot=packLoot(s),used=slotsUsed(items),alive=s.units.some(u=>u.type==='traveler');
 const row=(x,found=false)=>{const g=gearStats(x),offer=gearOffer(G,s,x),fits=used+g.size<=PACK_CAPACITY,enhance=socketOptions(s,x.id);
  return '<article class="pack-item">'+icon(x)+'<div><small class="pack-rarity '+e(g.rarity.toLowerCase())+'">'+e(g.rarity)+' · '+size(g.size)+' · '+charges(x.charges)+'</small><strong>'+e(g.name)+'</strong><small>'+e(g.detail)+'</small>'+(g.affix?'<small class="pack-affix">'+e(CHRONO_SOCKETS[g.affix].name)+' · '+e(CHRONO_SOCKETS[g.affix].detail)+'</small>':'')+(g.socket?'<small class="pack-affix socketed">◆ '+e(CHRONO_SOCKETS[g.socket].name)+' socketed</small>':'')+(found?'<small>'+e(x.source)+(x.gemAward?' · <b class="chrono-gem">◆ Chrono gem</b>':'')+'</small>':'')+'</div><div class="pack-actions">'+(found?'<button data-do="gear-take" data-key="'+e(x.id)+'" '+(!fits||s.victory?'disabled':'')+'>'+(fits?'Pack':'Full')+'</button>':'<button data-do="gear-choose" data-key="'+e(x.id)+'" '+(!offer.ready?'disabled title="'+e(offer.reason)+'"':'')+'>Use</button><button data-do="gear-leave" data-key="'+e(x.id)+'" '+(s.victory?'disabled':'')+'>Store</button>'+(enhance.length?'<button class="socket-button" data-do="gear-enhance" data-key="'+e(x.id)+'">◆ Enhance</button>':''))+'</div>'+(!found&&!offer.ready?'<small class="pack-unready">'+e(offer.reason)+'</small>':'')+'</article>';
 };
 if(!alive)return '<h2>Atlas’s backpack</h2><p>Atlas is not here to carry it.</p>';
 return '<div class="pack-head"><h2>Atlas’s backpack</h2><span class="badge gold">'+used+'/'+PACK_CAPACITY+'</span></div>'+slots(items)+'<div class="chrono-gem-row">'+art('gem')+'<b>Chrono gems</b><strong>'+chronoGems(s)+'</strong><small>Spend one to enhance a packed item once.</small></div><p>Six spaces. Charges never refill when you jump.</p><div class="pack-shortcuts"><button data-do="sanctuary">Sanctuary · '+stashItems(s).length+'</button><button data-do="traveler-kit">Relics</button></div>'+
 (items.length?items.map(x=>row(x)).join(''):'<p class="small-note">The pack is empty.</p>')+
 (loot.length?'<h3>Found in this world</h3><p class="small-note">Pack what you need now. Other finds go to the sanctuary at your next jump.</p>'+loot.map(x=>row(x,true)).join(''):'<p class="small-note">Explore ruins or venture through an ancient gate to find rare gear.</p>');
}
export function pulseTargetHtml(G,s,key){
 const x=packItems(s).find(x=>x.id===key);if(x?.type!=='pulse')return '';
 const o=gearOffer(G,s,x);if(!o.ready)return '';
 return '<h2>Emergency pulse</h2><p>One of '+charges(x.charges)+' remaining. Spend all Atlas’s movement. Choose a hostile unit:</p>'+o.targets.map(t=>'<button class="choice" data-do="gear-target" data-key="'+e(key)+'" data-rival="'+t.rival+'" data-id="'+t.id+'"><span>'+e(t.name)+'<small>'+t.hp+' → '+Math.max(0,t.hp-gearStats(x).power)+' HP</small></span><span>Use ›</span></button>').join('')+'<button class="choice" data-do="atlas-pack">Back to backpack</button>';
}
export function socketMenuHtml(s,id){
 const x=packItems(s).find(x=>x.id===id),options=socketOptions(s,id);if(!x||!options.length)return '';
 const g=gearStats(x);
 const effect=(o)=>o.key==='charged'?charges(x.charges+1)+' instead of '+charges(x.charges):o.key==='compact'?size(o.stats.size)+' instead of '+size(g.size):o.stats.detail;
 return '<h2>Enhance '+e(g.name)+'</h2><p>◆ '+chronoGems(s)+' Chrono gems. Spend one on a single permanent enhancement to this item. Its charges remain limited.</p>'+options.map(o=>'<button class="choice" data-do="gear-socket" data-key="'+e(id)+'" data-socket="'+e(o.key)+'"><span><strong>'+e(o.name)+'</strong><small>'+e(effect(o))+'</small></span><span>◆ 1</span></button>').join('')+'<button class="choice" data-do="atlas-pack">Back to backpack</button>';
}
export function packTravelHtml(s){
 const options=packTravelOptions(s),used=slotsUsed(packItems(s));
 const option=x=>'<label class="saga-option"><input type="checkbox" name="gear" value="'+e(x.id)+'" data-size="'+gearStats(x).size+'" '+(x.packed?'checked':'')+'>'+icon(x)+'<span><strong>'+e(GEAR[x.type].name)+'</strong><small>'+e(gearStats(x).rarity)+' · '+size(gearStats(x).size)+' · '+charges(x.charges)+(gearStats(x).affix?' · '+e(CHRONO_SOCKETS[gearStats(x).affix].name):'')+(gearStats(x).socket?' · ◆ Enhanced':'')+(x.gemAward?' · ◆ Gem':'')+'</small></span></label>';
 return '<details open class="saga-pack pack-crossing"><summary>Backpack · <span id="pack-travel-spaces">'+used+'</span>/'+PACK_CAPACITY+' spaces</summary><p>Only the backpack crosses. Unchecked gear stays safely in the sanctuary, ready for later jumps. Chrono gems are banked safely.</p>'+(options.length?'<h4>Packed</h4>'+(options.some(x=>x.packed)?options.filter(x=>x.packed).map(option).join(''):'<p class="small-note">Nothing currently packed.</p>')+(options.some(x=>!x.packed)?'<h4>Sanctuary stash &amp; new finds</h4>'+options.filter(x=>!x.packed).map(option).join(''):''):'<p>Nothing packed yet.</p>')+'</details>';
}

// A quiet home between worlds, backed by the actual persisted stash rather
// than a second progression screen. Pack selections happen at the gate.
export function sanctuaryHtml(s){
 const stash=stashItems(s),groups=[...stash].sort((a,b)=>a.type.localeCompare(b.type)||a.id.localeCompare(b.id));
 return '<div class="sanctuary-art"><img src="art/atlas-sanctuary-v107.webp" alt="Atlas returns to her island outside time" loading="lazy" decoding="async"><h2>The Sanctuary</h2></div><div class="sanctuary-stats"><span><b>'+stash.length+'</b> stored</span><span><b>'+chronoGems(s)+'</b> Chrono gems</span></div><p>Here, between worlds, everything you recover has a place. Choose the next backpack at a gate.</p>'+
 (groups.length?groups.map(x=>{const g=gearStats(x);return '<article class="pack-item sanctuary-item">'+icon(x)+'<div><small class="pack-rarity '+e(g.rarity.toLowerCase())+'">'+e(g.rarity)+' · '+size(g.size)+' · '+charges(x.charges)+'</small><strong>'+e(g.name)+'</strong><small>'+e(g.detail)+'</small>'+(g.affix?'<small class="pack-affix">'+e(CHRONO_SOCKETS[g.affix].name)+'</small>':'')+(g.socket?'<small class="pack-affix socketed">◆ '+e(CHRONO_SOCKETS[g.socket].name)+' socketed</small>':'')+'</div></article>'}).join(''):'<p class="small-note">Your collection is empty. Discover ruins, explore worlds and bring something home.</p>')+
 '<button class="choice" data-do="atlas-pack"><span>Back to backpack</span><span>›</span></button>';
}
