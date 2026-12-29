import {PACK_CAPACITY,PACK_WIDTH,PACK_HEIGHT,GEAR,CHRONO_SOCKETS,gearFootprint,packLayout,fitPack,packGridCells,packMoveOptions,gearStats,chronoGems,socketOptions,packItems,packLoot,stashItems,packTravelOptions,slotsUsed,gearOffer,fieldLoot,canPack,duplicateQuote,autoSellDuplicates,gearComparisons} from './atlas-pack.js?v=106-pack';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const size=n=>n+' '+(n===1?'space':'spaces');
const charges=n=>n+' '+(n===1?'charge':'charges');
const ART_POS=Object.freeze({pulse:[0,0],salve:[50,0],lens:[100,0],folio:[0,50],forge:[50,50],compass:[100,50],ward:[0,100],gem:[50,100],pack:[100,100]});
const art=type=>{const [x,y]=ART_POS[type];return '<span class="pack-art" aria-hidden="true" style="--gear-x:'+x+'%;--gear-y:'+y+'%"></span>'};
const icon=item=>'<i aria-hidden="true" class="pack-icon '+e(gearStats(item).rarity.toLowerCase())+'">'+art(item.type)+'</i>';
// Reuse the exact item sprite and real derived statistics from the bag.
export function ruinLootHtml(info,key){
 if(!info)return '';
 const item=info.item,g=gearStats(item),deep=gearStats(info.better);
 const traits=[g.rarity,charges(item.charges),size(g.size),g.affix?CHRONO_SOCKETS[g.affix].name:'',item.gemAward?'Chrono gem':''].filter(Boolean).join(' · ');
 const upgrade=[!g.affix&&deep.affix?CHRONO_SOCKETS[deep.affix].detail:'',!item.gemAward&&info.better.gemAward?'Chrono gem':''].filter(Boolean).join(' + ');
 return '<div class="row ruin-loot">'+icon(item)+'<span class="copy"><strong>'+e(g.name)+'</strong><small>'+e(traits)+'</small><small>'+e(g.detail)+'</small></span></div>'+
 (info.waiting?'<p class="small-note" role="status">Searching · ready next turn</p>':info.canSearch?'<button class="choice" data-do="ruin-search" data-key="'+e(key)+'"><span><strong>Search deeper</strong><small>'+e(upgrade)+' · spend Atlas’s '+info.hero.mp+' remaining moves</small></span><span>1 turn ›</span></button>':!info.searched&&info.meaningful?'<p class="small-note">'+e(info.reason)+(info.hero&&info.located&&!info.nearby?' <button class="quiet-action" data-do="ruin-locate" data-key="'+e(key)+'">Locate ruin ›</button>':'')+'</p>':'')+
 '<p class="small-note">'+(info.waiting?'The cache stays here if you jump before collecting it.':'Choose a reward below to recover this gear.')+'</p>';
}
// One quiet recovery control in the existing discovery dialog; a full
// backpack never disables the civilization's reward.
export function findLootControls(s,q,{ruin=false}={}){
 const item=fieldLoot(s,q);if(!item||!s.units.some(u=>u.type==='traveler'))return '';
 const g=gearStats(item),fits=canPack(s,item),sale=autoSellDuplicates(s)&&duplicateQuote(s,item);
 return (ruin?'':'<div class="row">'+icon(item)+'<span class="copy"><strong>'+e(g.name)+'</strong><small>'+e(g.rarity)+' · '+charges(item.charges)+' · '+size(g.size)+'</small></span></div>')+
 '<fieldset class="find-loot-options"><legend>Recovered gear</legend>'+
 '<label><input type="radio" name="find-loot-mode" value="keep" '+(!sale?'checked':'')+'><span>Keep</span></label>'+
 '<label><input type="radio" name="find-loot-mode" value="pack" '+(!fits?'disabled':'')+'><span>'+(fits?'Pack now':'Pack full')+'</span></label>'+
 (sale?'<label><input type="radio" name="find-loot-mode" value="sell" checked><span>Sell +'+sale.gold+'</span></label>':'')+'</fieldset><small class="small-note">'+(sale?'Sell this ordinary duplicate for '+sale.gold+' gold. ':'')+'Kept gear goes to the sanctuary at your next jump.</small>';
}
const comparisonStats=x=>{const g=gearStats(x);return '<small>'+e(g.rarity)+' · '+charges(x.charges)+' · '+size(g.size)+'</small><small>'+e(g.detail)+'</small>'+enhancements(g)};
export function gearComparisonHtml(s,id){
 const pairs=gearComparisons(s,id);if(!pairs.length)return '';
 const incoming=pairs[0].incoming,g=gearStats(incoming);
 return '<h2>Compare gear</h2><article class="pack-item">'+icon(incoming)+'<div><small>New find</small><strong>'+e(g.name)+'</strong>'+comparisonStats(incoming)+'</div></article><p class="small-note">The replaced item stays in the sanctuary, with its current charges.</p>'+
 pairs.map(({old})=>'<article class="pack-item">'+icon(old)+'<div><small>Currently packed</small><strong>'+e(gearStats(old).name)+'</strong>'+comparisonStats(old)+'</div><div class="pack-actions"><button data-do="gear-replace" data-key="'+e(id)+'" data-old="'+e(old.id)+'">Swap</button></div></article>').join('')+
 '<button class="choice" data-do="atlas-pack">Back to backpack</button>';
}
export function packSummary(s){
 const items=packItems(s),loot=packLoot(s);
 return slotsUsed(items)+'/'+PACK_CAPACITY+' spaces'+(loot.length?' · '+loot.length+' '+(loot.length===1?'find':'finds'):'');
}
export function packEntry(s){
 if(!s.units.some(u=>u.type==='traveler'))return '';
 return '<button class="choice pack-entry" data-do="atlas-pack"><span class="pack-entry-title">'+art('pack')+'<span><strong>Atlas’s backpack</strong><small>Limited-use equipment · carried through gates</small></span></span><span>'+e(packSummary(s))+' ›</span></button>'
}
// Render actual board coordinates, not a row of space-count icons. Occupied
// cells are touch targets; a piece's art is a separate, inert visual layer.
export function packGridHtml(items,layout,{selected='',moving=false,anchors=[],interactive=true}={}){
 const cells=packGridCells(items,layout),byId=new Map(items.map(x=>[x.id,x])),legal=new Set(anchors.map(p=>p.y*PACK_WIDTH+p.x)),first=new Set();
 const squares=cells.map((id,i)=>{
  const x=i%PACK_WIDTH,y=Math.floor(i/PACK_WIDTH),item=byId.get(id),g=item?gearStats(item):null,selectedCell=id===selected,anchor=moving&&legal.has(i),style=' style="grid-column:'+(x+1)+';grid-row:'+(y+1)+'"',label='column '+(x+1)+', row '+(y+1),classes='pack-grid-cell'+(item?' occupied '+g.rarity.toLowerCase():' empty')+(selectedCell?' selected':'')+(anchor?' legal-anchor':'');
  if(interactive&&anchor)return '<button class="'+classes+'"'+style+' data-do="pack-place" data-x="'+x+'" data-y="'+y+'" aria-label="Place selected item at '+label+'"></button>';
  if(interactive&&item&&!moving){const secondary=first.has(id);first.add(id);return '<button class="'+classes+'"'+style+' data-do="pack-select" data-key="'+e(id)+'" aria-label="'+e('Select '+g.name+', '+charges(item.charges)+', '+size(g.size))+'" aria-pressed="'+selectedCell+'"'+(secondary?' tabindex="-1"':'')+'></button>'}
  return '<span class="'+classes+'"'+style+' aria-hidden="true">'+(!item?'·':'')+'</span>';
 }).join('');
 const pieces=items.map(item=>{
  const pos=layout[item.id];if(!pos)return '';const g=gearStats(item),shape=gearFootprint(item,pos.rot),isL=g.size===3,elbow=isL?shape.cells.find(([x,y])=>shape.cells.filter(([a,b])=>Math.abs(x-a)+Math.abs(y-b)===1).length===2):null;
  const marker=elbow?' style="grid-column:'+(elbow[0]+1)+';grid-row:'+(elbow[1]+1)+'"':'';
  return '<span class="pack-grid-piece '+e(g.rarity.toLowerCase())+(item.id===selected?' selected':'')+(isL?' l-shape':'')+(shape.height>shape.width?' vertical':'')+'" data-rot="'+pos.rot+'" style="grid-column:'+(pos.x+1)+' / span '+shape.width+';grid-row:'+(pos.y+1)+' / span '+shape.height+';--piece-cols:'+shape.width+';--piece-rows:'+shape.height+'" aria-hidden="true"><span class="pack-piece-art"'+marker+'>'+art(item.type)+'<b class="pack-piece-charges">'+item.charges+'</b>'+(g.socket?'<span class="pack-piece-gem">◆</span>':'')+'</span></span>';
 }).join('');
 return '<div class="pack-grid'+(moving?' placing':'')+(!interactive?' readonly':'')+'" role="group" aria-label="Backpack grid: '+slotsUsed(items)+' of '+PACK_CAPACITY+' spaces used, '+PACK_WIDTH+' columns and '+PACK_HEIGHT+' rows">'+squares+pieces+'</div>';
}
export function packTravelGridHtml(s,chosen=null){
 const options=packTravelOptions(s),ids=Array.isArray(chosen)?new Set(chosen):null,items=options.filter(x=>ids?ids.has(x.id):x.packed);
 const layout=fitPack(items,packLayout(s));
 return layout?packGridHtml(items,layout,{interactive:false}):'<p class="warning">These items do not fit together.</p>';
}
function enhancements(g){
 return (g.affix?'<small class="pack-affix">'+e(CHRONO_SOCKETS[g.affix].name)+' · '+e(CHRONO_SOCKETS[g.affix].detail)+'</small>':'')+(g.socket?'<small class="pack-affix socketed">◆ '+e(CHRONO_SOCKETS[g.socket].name)+' socketed</small>':'');
}
function inspector(G,s,item,moving){
 const g=gearStats(item),offer=gearOffer(G,s,item),enhance=socketOptions(s,item.id),active=!s.victory&&!moving,shape=gearFootprint(item),pos=packLayout(s)[item.id],canRotate=shape.rotations>1&&packMoveOptions(s,item.id,(pos.rot+1)%shape.rotations).length>0,id=e(item.id);
 return '<section class="pack-inspector" aria-label="Selected gear">'+icon(item)+'<div><small class="pack-rarity '+e(g.rarity.toLowerCase())+'">'+e(g.rarity)+' · '+size(g.size)+'</small><h3>'+e(g.name)+'</h3><div class="pack-charge-line"><strong>'+item.charges+'/'+g.max+'</strong> charges <span class="pack-charge-pips" aria-hidden="true">'+Array.from({length:g.max},(_,i)=>'<i class="'+(i<item.charges?'full':'')+'"></i>').join('')+'</span></div></div><div class="pack-inspector-detail"><p>'+e(g.detail)+'</p>'+enhancements(g)+(!offer.ready?'<small class="pack-unready">'+e(offer.reason)+'</small>':'')+'</div><div class="pack-primary-actions"><button data-do="gear-choose" data-key="'+id+'" '+(!active||!offer.ready?'disabled':'')+'>Use item</button><button data-do="gear-leave" data-key="'+id+'" '+(!active?'disabled':'')+'>Store</button>'+(enhance.length?'<button class="socket-button" data-do="gear-enhance" data-key="'+id+'" '+(!active?'disabled':'')+'>◆ Enhance</button>':'')+'</div><div class="pack-position-actions"><button data-do="pack-move-mode" data-key="'+id+'" '+(s.victory?'disabled':'')+' aria-pressed="'+moving+'">'+(moving?'Cancel move':'Move')+'</button><button data-do="pack-rotate" data-key="'+id+'" '+(s.victory||!canRotate||moving?'disabled title="No room to rotate. Try Auto-pack."':'')+'>↻ Rotate</button></div></section>';
}
function lootRow(G,s,x,used){
 const g=gearStats(x),fits=canPack(s,x),compare=gearComparisons(s,x.id).length;
 return '<article class="pack-item pack-find">'+icon(x)+'<div><small class="pack-rarity '+e(g.rarity.toLowerCase())+'">'+e(g.rarity)+' · '+size(g.size)+' · '+charges(x.charges)+'</small><strong>'+e(g.name)+'</strong><small>'+e(g.detail)+'</small>'+enhancements(g)+'<small>'+e(x.source)+(x.gemAward?' · <b class="chrono-gem">◆ Chrono gem</b>':'')+'</small></div><div class="pack-actions"><button data-do="gear-take" data-key="'+e(x.id)+'" '+(!fits||s.victory?'disabled':'')+'>'+(fits?'Pack':'Full')+'</button>'+(compare&&!s.victory?'<button data-do="gear-compare" data-key="'+e(x.id)+'">Compare</button>':'')+'</div></article>';
}
export function backpackHtml(G,s,{selected='',moving=false}={}){
 const items=packItems(s),loot=packLoot(s),used=slotsUsed(items),alive=s.units.some(u=>u.type==='traveler');
 if(!alive)return '<h2>Atlas’s backpack</h2><p>Atlas is not here to carry it.</p>';
 const item=items.find(x=>x.id===selected)||items[0],id=item?.id||'',placing=!!(moving&&id===selected&&!s.victory),layout=packLayout(s);
 return '<div class="pack-head">'+art('pack')+'<div><h2>Atlas’s backpack</h2><small>Six physical spaces</small></div><span class="badge gold">'+used+'/'+PACK_CAPACITY+'</span></div>'+
 packGridHtml(items,layout,{selected:id,moving:placing,anchors:placing?packMoveOptions(s,id):[]})+
 '<div class="pack-board-controls"><small role="status">'+(placing?'Tap a highlighted square to place the item.':'Tap an item to inspect it.')+'</small><button data-do="pack-auto" '+(!items.length||s.victory?'disabled':'')+'>Auto-pack</button></div>'+
 (item?inspector(G,s,item,placing):'<p class="small-note">The pack is empty.</p>')+
 '<div class="chrono-gem-row">'+art('gem')+'<b>Chrono gems</b><strong>'+chronoGems(s)+'</strong><small>Spend one to enhance a packed item once.</small></div><p class="small-note">Charges never refill when you jump.</p><div class="pack-shortcuts"><button data-do="sanctuary">Sanctuary · '+stashItems(s).length+'</button><button data-do="traveler-kit">Relics</button></div>'+
 '<details class="pack-loot-settings"><summary>Loot settings</summary><button class="choice" data-do="gear-auto-sell" data-on="'+(!autoSellDuplicates(s))+'" '+(s.victory?'disabled':'')+'><span>Auto-sell ordinary duplicates<small>New finds only · never rare, gem or enhanced gear</small></span><span>'+(autoSellDuplicates(s)?'ON':'OFF')+'</span></button></details>'+
 (loot.length?'<h3>Found in this world</h3><p class="small-note">Packing automatically finds room; other finds go to the sanctuary at your next jump.</p>'+loot.map(x=>lootRow(G,s,x,used)).join(''):'<p class="small-note">Explore ruins or venture through an ancient gate to find rare gear.</p>');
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
 return '<details open class="saga-pack pack-crossing"><summary>Backpack · <span id="pack-travel-spaces">'+used+'</span>/'+PACK_CAPACITY+' spaces</summary><p>Only the backpack crosses. Unchecked gear stays safely in the sanctuary, ready for later jumps. Chrono gems are banked safely.</p><div id="pack-travel-layout">'+packTravelGridHtml(s)+'</div>'+(options.length?'<h4>Packed</h4>'+(options.some(x=>x.packed)?options.filter(x=>x.packed).map(option).join(''):'<p class="small-note">Nothing currently packed.</p>')+(options.some(x=>!x.packed)?'<h4>Sanctuary stash &amp; new finds</h4>'+options.filter(x=>!x.packed).map(option).join(''):''):'<p>Nothing packed yet.</p>')+'</details>';
}

// A quiet home between worlds, backed by the actual persisted stash rather
// than a second progression screen. Pack selections happen at the gate.
export function sanctuaryHtml(s){
 const stash=stashItems(s),groups=[...stash].sort((a,b)=>a.type.localeCompare(b.type)||a.id.localeCompare(b.id));
 return '<div class="sanctuary-art"><img src="art/atlas-sanctuary-v107.webp" alt="Atlas returns to her island outside time" loading="lazy" decoding="async"><h2>The Sanctuary</h2></div><div class="sanctuary-stats"><span><b>'+stash.length+'</b> stored</span><span><b>'+chronoGems(s)+'</b> Chrono gems</span></div><p>Here, between worlds, everything you recover has a place. Choose the next backpack at a gate.</p>'+
 (groups.length?groups.map(x=>{const g=gearStats(x);return '<article class="pack-item sanctuary-item">'+icon(x)+'<div><small class="pack-rarity '+e(g.rarity.toLowerCase())+'">'+e(g.rarity)+' · '+size(g.size)+' · '+charges(x.charges)+'</small><strong>'+e(g.name)+'</strong><small>'+e(g.detail)+'</small>'+(g.affix?'<small class="pack-affix">'+e(CHRONO_SOCKETS[g.affix].name)+'</small>':'')+(g.socket?'<small class="pack-affix socketed">◆ '+e(CHRONO_SOCKETS[g.socket].name)+' socketed</small>':'')+'</div></article>'}).join(''):'<p class="small-note">Your collection is empty. Discover ruins, explore worlds and bring something home.</p>')+
 '<button class="choice" data-do="atlas-pack"><span>Back to backpack</span><span>›</span></button>';
}
