import {gearTreeMode} from './gear-tree.js';
import {wearableVariantArt} from './equipment-variant-art.js';
import {wearableArt,equipmentHtml} from './equipment-view.js';
import {sanctuaryScene,starTrophyReceipt} from './sanctuary.js';
import {DIMENSIONS} from './dimensions.js?v=96-journeys';
import {OPENING_FINDS} from './opening.js?v=92-culture';
import {PACK_CAPACITY,PACK_WIDTH,PACK_HEIGHT,GEAR,CHRONO_SOCKETS,gearFootprint,packLayout,fitPack,packGridCells,packMoveOptions,gearStats,travellingForge,chronoGems,socketOptions,socketPreviewOptions,canReforge,packItems,packLoot,stashItems,packTravelOptions,packTravelPlan,expeditionGearReceipts,slotsUsed,gearOffer,fieldLoot,canPack,duplicateQuote,autoSellDuplicates,gearComparisons,sanctuaryOf,FACILITIES,TROPHIES,CRAFT_RECIPES,craftOffer,restorationOffers,packComboHints,ownedGearComparisons,gearComparisonFacts,EQUIPMENT_SLOTS,equipmentMode,equipmentSlot,wearable,equippedGear} from './atlas-pack.js?v=106-pack';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const size=n=>n+' '+(n===1?'space':'spaces');
const charges=n=>n+' '+(n===1?'charge':'charges');
const ART_POS=Object.freeze({pulse:[0,0],salve:[50,0],lens:[100,0],folio:[0,50],forge:[50,50],compass:[100,50],ward:[0,100],gem:[50,100],pack:[100,100]});
const CRAFT_ART=Object.freeze({seedvault:0,condenser:50,surgeon:100});
const art=(type,rarity=null)=>{if(wearableVariantArt(type))return wearableVariantArt(type);if(wearableArt(type))return wearableArt(type);if(type==='patternwheel')return '<span class="pack-art pattern-wheel-art" aria-hidden="true"></span>';if(type==='hourglass')return '<span class="pack-art courier-hourglass-art" aria-hidden="true"></span>';if(type==='folio'&&rarity==='Legendary')return '<span class="pack-art legendary-folio-art" aria-hidden="true"></span>';if(Object.hasOwn(CRAFT_ART,type))return '<span class="pack-art crafted-gear-art" aria-hidden="true" style="--gear-x:'+CRAFT_ART[type]+'%;--gear-y:50%"></span>';const [x,y]=ART_POS[type];return '<span class="pack-art" aria-hidden="true" style="--gear-x:'+x+'%;--gear-y:'+y+'%"></span>'};
const icon=item=>'<i aria-hidden="true" class="pack-icon '+e(gearStats(item).rarity.toLowerCase())+'">'+art(item.type,gearStats(item).rarity)+'</i>';
// Compact proof attached to the original journey record, not a second bag.
export function expeditionGearReceiptHtml(receipt){
 if(!receipt)return '';
 const {item,status}=receipt,g=gearStats(item),held=status==='packed'||status==='sanctuary',where=status==='packed'?(receipt.equipment?'Equipped':'Packed'):status==='sanctuary'?'Sanctuary':status==='unclaimed'?'Saved for later':'Claimed · no longer held here';
 return '<div class="expedition-gear-receipt" aria-label="Gear receipt">'+icon(item)+'<span><strong>'+e(g.rarity+' '+g.name)+'</strong><small>'+e(where)+(held||status==='unclaimed'?' · '+(wearable(item)?e(g.detail):item.charges+'/'+g.max+' charges'):'')+'</small></span></div>';
}
// Reuse the exact item sprite and real derived statistics from the bag.
export function encounterArtHtml(d,small=false){
 if(!d)return '';
 const index=d.index,x=(index%2)*100,y=Math.floor(index/2)*100;
 return '<div class="'+(small?'ruin-encounter-thumb':'opening-art ruin-art ruin-encounter-art')+'" style="--ruin-x:'+x+'%;--ruin-y:'+y+'%" role="img" aria-label="'+e(d.artLabel)+'"></div>';
}
function encounterOfferHtml(d,info,key){
 if(!d||d.started||info.searched)return '';
 const g=gearStats(d.item),stats=[g.rarity,...(wearable(d.item)?['Passive']:[charges(d.item.charges),size(g.size)]),g.affix?CHRONO_SOCKETS[g.affix].name:'',d.item.gemAward?'Chrono gem':''].filter(Boolean).join(' · ');
 return '<details class="ruin-encounter-offer"><summary><span><strong>'+e(d.title)+'</strong><small>'+e(g.rarity+' '+g.name+' · '+d.costText+' · '+d.turns+' '+(d.turns===1?'turn':'turns'))+'</small></span></summary><div class="ruin-encounter-intro">'+encounterArtHtml(d,true)+'<div><small>'+e(d.text)+'</small></div></div><div class="row ruin-loot">'+icon(d.item)+'<span class="copy"><strong>'+e(g.name)+'</strong><small>'+e(stats)+'</small><small>'+e(g.detail)+(d.bonusText?' · '+e(d.bonusText):'')+'</small></span></div>'+
 '<button class="choice" data-do="ruin-encounter" data-key="'+e(key)+'" '+(!d.canStart?'disabled':'')+'><span><strong>Begin expedition</strong><small>'+e(d.costText)+' · spend Atlas’s '+(info.hero?.mp||0)+' remaining moves</small></span><span>'+d.turns+' '+(d.turns===1?'turn':'turns')+' ›</span></button>'+
 (!d.canStart?'<small class="small-note">'+e(d.reason)+(info.hero&&info.located&&!info.nearby?' <button class="quiet-action" data-do="ruin-locate" data-key="'+e(key)+'">Locate ruin ›</button>':'')+'</small>':'')+'</details>';
}
export function ruinLootHtml(info,key,guardian=null){
 if(!info)return '';
 if(info.rogue){
  const d=info.encounter,mark=info.markEarned?'This world’s expedition mark is already earned.':'+1 expedition mark, banked on departure';
  if(d?.started)return '<p class="small-note" role="status">'+e(d.title)+' · '+(d.waiting?e(info.waitLabel):'Ready to collect')+'</p><p class="small-note">'+e(mark)+(d.bonusText?' · '+e(d.bonusText):'')+'</p>';
  if(info.searched)return '<p class="small-note" role="status">'+(info.waiting?'Searching · ready next turn':'Cache ready · choose a civilization reward')+'</p>';
  if(!d||info.markEarned||info.otherRoute)return '';
  const guarded=guardian?'<button class="choice" data-do="vault-guardian" data-key="'+e(key)+'" data-quote="'+e(guardian.quote)+'" '+(guardian.ready?'':'disabled')+'><span><strong>Challenge the boar</strong><small>'+guardian.hp+' HP guardian · 1 move to lure it out · Atlas must finish it for the same mark</small></span><span>Fight ›</span></button>'+(!guardian.ready?'<small class="small-note">Atlas needs at least two moves.</small>':''):'';
  return '<details class="ruin-encounter-offer"><summary><span><strong>Optional expedition · +1 mark</strong><small>'+(guardian?'Battle or '+e(d.costText):e(d.costText)+' · '+d.turns+' '+(d.turns===1?'turn':'turns'))+'</small></span></summary><div class="ruin-encounter-intro">'+(guardian?'<img class="ruin-encounter-thumb" src="art/atlas-boar-vault-v206.webp" alt="Atlas faces a giant boar in the vault" width="84" height="56" style="background:none;object-fit:cover">':encounterArtHtml(d,true))+'<div><strong>'+e(guardian?'The boar in the vault':d.title)+'</strong><small>'+e(guardian?'Fight the guardian, or take the unstable stair.':({0:'Help the caravan find a safe way through the ruins.',1:'Illuminate the deepest inscriptions and preserve their knowledge.',2:'Atlas braces the unstable stair to enter the sealed forge.',3:'Synchronize the great ring to chart the surrounding land.'})[d.index]||d.text)+'</small></div></div><p class="small-note">'+e(mark)+(d.bonusText?' · '+e(d.bonusText):'')+'. One per world.</p>'+guarded+'<button class="choice" data-do="ruin-encounter" data-key="'+e(key)+'" '+(!d.canStart?'disabled':'')+'><span><strong>'+e(guardian?'Brace the hidden stair':'Begin expedition')+'</strong><small>'+e(d.costText)+' · spend Atlas’s '+(info.hero?.mp||0)+' remaining moves</small></span><span>'+d.turns+' '+(d.turns===1?'turn':'turns')+' ›</span></button>'+(!d.canStart?'<small class="small-note">'+e(d.reason)+(info.hero&&info.located&&!info.nearby?' <button class="quiet-action" data-do="ruin-locate" data-key="'+e(key)+'">Locate ruin ›</button>':'')+'</small>':'')+'</details>';
 }
 const item=info.item,g=gearStats(item),deep=gearStats(info.better),encounter=info.encounter?.started?info.encounter:null;
 const traits=[g.rarity,...(wearable(item)?['Passive']:[charges(item.charges),size(g.size)]),g.affix?CHRONO_SOCKETS[g.affix].name:'',item.gemAward?'Chrono gem':''].filter(Boolean).join(' · ');
 const upgrade=[!g.affix&&deep.affix?CHRONO_SOCKETS[deep.affix].detail:'',!item.gemAward&&info.better.gemAward?'Chrono gem':''].filter(Boolean).join(' + ');
 return '<div class="row ruin-loot">'+icon(item)+'<span class="copy"><strong>'+e(g.name)+'</strong><small>'+e(traits)+'</small><small>'+e(g.detail)+(encounter?.bonusText?' · '+e(encounter.bonusText):'')+'</small></span></div>'+
 (encounter?'<p class="small-note" role="status">'+e(encounter.title)+' · '+(encounter.waiting?e(info.waitLabel):'Cache ready')+'</p>':info.waiting?'<p class="small-note" role="status">Searching · ready next turn</p>':info.canSearch?'<button class="choice" data-do="ruin-search" data-key="'+e(key)+'"><span><strong>Search deeper</strong><small>'+e(upgrade)+' · spend Atlas’s '+info.hero.mp+' remaining moves</small></span><span>1 turn ›</span></button>':!info.searched&&info.meaningful?'<p class="small-note">'+e(info.reason)+(info.hero&&info.located&&!info.nearby?' <button class="quiet-action" data-do="ruin-locate" data-key="'+e(key)+'">Locate ruin ›</button>':'')+'</p>':'')+
 encounterOfferHtml(info.encounter,info,key)+
 '<p class="small-note">'+(info.waiting?'The cache stays here if you jump before collecting it.':'Choose a reward below to recover this gear.')+'</p>';
}
const pairText=(label,values)=>label+' '+values[0]+(values[0]===values[1]?'':' → '+values[1]);
function comparisonLine(facts){
 if(!facts)return '';
 const oldCharges=facts.charges[0]+'/'+facts.max[0],newCharges=facts.charges[1]+'/'+facts.max[1];
 const lines=[pairText('Charges',[oldCharges,newCharges]),pairText('Spaces',facts.spaces)];
 if(facts.effect)lines.push(pairText(facts.effect.label,facts.effect.values));
 if(facts.ward)lines.push(pairText('Ward',facts.ward));
 if(facts.rarity[0]!==facts.rarity[1])lines.push(facts.rarity.join(' → '));
 if(facts.trait&&facts.trait[0]!==facts.trait[1])lines.push('Target '+facts.trait.map(v=>v?'Any owned city':'Capital').join(' → '));
 const trait=(k,values)=>values[0]===values[1]?'':pairText(k,values.map(v=>v?CHRONO_SOCKETS[v].name:'none'));
 const native=trait('Affix',facts.affix),socket=trait('Socket',facts.socket);if(native)lines.push(native);if(socket)lines.push(socket);
 return lines.join(' · ');
}
function ownedCompareHtml(s,item){
 const pairs=ownedGearComparisons(s,item);if(!pairs.length)return '';
 const row=q=>'<div class="loot-compare-row"><small><strong>'+e(q.location)+'</strong> · '+e(gearStats(q.item).name)+' → New find</small><small>'+e(comparisonLine(q.facts))+'</small>'+(q.combos.length?'<small>Linked: '+e(q.combos.join(' · '))+'</small>':'')+'</div>';
 return '<section class="loot-owned-compare" aria-label="Compare with owned gear">'+row(pairs[0])+(pairs.length>1?'<details><summary>'+ (pairs.length-1)+' more owned '+(pairs.length===2?'copy':'copies')+'</summary>'+pairs.slice(1).map(row).join('')+'</details>':'')+'</section>';
}
// One quiet recovery control in the existing discovery dialog; a full
// backpack never disables the civilization's reward.
export function findLootControls(s,q,{ruin=false}={}){
 if(gearTreeMode(s))return '';
 const item=fieldLoot(s,q);if(!item||!s.units.some(u=>u.type==='traveler'))return '';
 const g=gearStats(item),fits=canPack(s,item),sale=autoSellDuplicates(s)&&duplicateQuote(s,item);
 if(equipmentMode(s)){
  const old=equippedGear(s)[equipmentSlot(item)],title=EQUIPMENT_SLOTS.find(q=>q.id===equipmentSlot(item)).name;
  return (ruin?'':'<div class="row">'+icon(item)+'<span class="copy"><strong>'+e(g.name)+'</strong><small>'+e(g.rarity+' · '+title)+'</small><small>'+e(g.detail)+'</small></span></div>')+
  (old?'<p class="small-note">Currently wearing '+e(gearStats(old).name)+' · '+e(gearStats(old).detail)+'</p>':'')+
  '<fieldset class="find-loot-options"><legend>Recovered gear</legend><label><input type="radio" name="find-loot-mode" value="keep" '+(old?'checked':'')+'><span>Keep</span></label><label><input type="radio" name="find-loot-mode" value="pack" '+(!old?'checked':'')+'><span>'+(old?'Replace':'Equip')+'</span></label></fieldset><small class="small-note">Unworn gear stays in Sanctuary.</small>'
 }
 return (ruin?'':'<div class="row">'+icon(item)+'<span class="copy"><strong>'+e(g.name)+'</strong><small>'+e(g.rarity)+' · '+charges(item.charges)+' · '+size(g.size)+'</small><small>'+e(g.detail)+'</small>'+enhancements(g)+'</span></div>')+
 ownedCompareHtml(s,item)+
 '<fieldset class="find-loot-options"><legend>Recovered gear</legend>'+
 '<label><input type="radio" name="find-loot-mode" value="keep" '+(!sale?'checked':'')+'><span>Keep</span></label>'+
 '<label><input type="radio" name="find-loot-mode" value="pack" '+(!fits?'disabled':'')+'><span>'+(fits?'Pack now':'Pack full')+'</span></label>'+
 (sale?'<label><input type="radio" name="find-loot-mode" value="sell" checked><span>Sell +'+sale.gold+'</span></label>':'')+'</fieldset><small class="small-note">'+(sale?'Sell this ordinary duplicate for '+sale.gold+' gold. ':'')+(fits?'Pack now takes the gear immediately; kept gear goes to the sanctuary at your next jump.':'Pack full. Keep this find; make room in the backpack later, or choose it at your next jump.')+'</small>';
}
const comparisonStats=x=>{const g=gearStats(x);return '<small>'+e(g.rarity)+' · '+charges(x.charges)+' · '+size(g.size)+'</small><small>'+e(g.detail)+'</small>'+enhancements(g)};
export function gearComparisonHtml(s,id){
 const pairs=gearComparisons(s,id);if(!pairs.length)return '';
 const incoming=pairs[0].incoming,g=gearStats(incoming);
 return '<h2>Compare gear</h2><article class="pack-item">'+icon(incoming)+'<div><small>New find</small><strong>'+e(g.name)+'</strong>'+comparisonStats(incoming)+'</div></article><p class="small-note">The replaced item stays in the sanctuary, with its current charges.</p>'+
 pairs.map(({old})=>'<article class="pack-item">'+icon(old)+'<div><small>Currently packed</small><strong>'+e(gearStats(old).name)+'</strong>'+comparisonStats(old)+(gearComparisonFacts(incoming,old)?'<small class="loot-compare-row">'+e(comparisonLine(gearComparisonFacts(incoming,old)))+'</small>':'')+'</div><div class="pack-actions"><button data-do="gear-replace" data-key="'+e(id)+'" data-old="'+e(old.id)+'">Swap</button></div></article>').join('')+
 '<button class="choice" data-do="atlas-pack">Back to gear</button>';
}
export function packSummary(s){
 const items=packItems(s),loot=packLoot(s);
 return (equipmentMode(s)?items.length+'/6 slots':slotsUsed(items)+'/'+PACK_CAPACITY+' spaces')+(loot.length?' · '+loot.length+' '+(loot.length===1?'find':'finds'):'');
}
export function packEntry(s){
 if(gearTreeMode(s))return '<button class="choice" data-do="sanctuary"><span>Sanctuary · gear unlocks</span><span>›</span></button>';
 if(!s.units.some(u=>u.type==='traveler'))return '';
 return '<button class="choice pack-entry" data-do="atlas-pack"><span class="pack-entry-title">'+art('pack')+'<span><strong>'+ (equipmentMode(s)?'Atlas’s equipment':'Atlas’s gear')+'</strong><small>'+ (equipmentMode(s)?'Worn gear travels between worlds':'Gear and Sanctuary collection')+'</small></span></span><span>'+e(packSummary(s))+' ›</span></button>'
}
// Render actual board coordinates, not a row of space-count icons. Occupied
// cells are touch targets; a piece's art is a separate, inert visual layer.
export function packGridHtml(items,layout,{selected='',moving=false,anchors=[],interactive=true,draggable=false}={}){
 const cells=packGridCells(items,layout),byId=new Map(items.map(x=>[x.id,x])),legal=new Set(anchors.map(p=>p.y*PACK_WIDTH+p.x)),first=new Set();
 const squares=cells.map((id,i)=>{
  const x=i%PACK_WIDTH,y=Math.floor(i/PACK_WIDTH),item=byId.get(id),g=item?gearStats(item):null,selectedCell=id===selected,anchor=moving&&legal.has(i),style=' style="grid-column:'+(x+1)+';grid-row:'+(y+1)+'" data-col="'+x+'" data-row="'+y+'"',label='column '+(x+1)+', row '+(y+1),classes='pack-grid-cell'+(item?' occupied '+g.rarity.toLowerCase():' empty')+(selectedCell?' selected':'')+(anchor?' legal-anchor':'');
  if(interactive&&anchor)return '<button class="'+classes+'"'+style+' data-do="pack-place" data-x="'+x+'" data-y="'+y+'" aria-label="Place selected item at '+label+'"></button>';
  if(interactive&&item&&!moving){const secondary=first.has(id);first.add(id);return '<button class="'+classes+'"'+style+' data-do="pack-select" data-key="'+e(id)+'"'+(draggable?' data-drag-key="'+e(id)+'"':'')+' aria-label="'+e('Select '+g.name+', '+charges(item.charges)+', '+size(g.size))+'" aria-pressed="'+selectedCell+'"'+(secondary?' tabindex="-1"':'')+'></button>'}
  return '<span class="'+classes+'"'+style+' aria-hidden="true">'+(!item?'·':'')+'</span>';
 }).join('');
 const pieces=items.map(item=>{
  const pos=layout[item.id];if(!pos)return '';const g=gearStats(item),shape=gearFootprint(item,pos.rot),isL=g.size===3,elbow=isL?shape.cells.find(([x,y])=>shape.cells.filter(([a,b])=>Math.abs(x-a)+Math.abs(y-b)===1).length===2):null;
  const marker=elbow?' style="grid-column:'+(elbow[0]+1)+';grid-row:'+(elbow[1]+1)+'"':'';
  return '<span class="pack-grid-piece '+e(g.rarity.toLowerCase())+(item.id===selected?' selected':'')+(isL?' l-shape':'')+(shape.height>shape.width?' vertical':'')+'" data-piece-key="'+e(item.id)+'" data-rot="'+pos.rot+'" style="grid-column:'+(pos.x+1)+' / span '+shape.width+';grid-row:'+(pos.y+1)+' / span '+shape.height+';--piece-cols:'+shape.width+';--piece-rows:'+shape.height+'" aria-hidden="true"><span class="pack-piece-art"'+marker+'>'+art(item.type,g.rarity)+'<b class="pack-piece-charges">'+item.charges+'</b>'+(g.socket?'<span class="pack-piece-gem">◆</span>':'')+'</span></span>';
 }).join('');
 return '<div class="pack-grid'+(moving?' placing':'')+(!interactive?' readonly':'')+'" role="group" aria-label="Backpack grid: '+slotsUsed(items)+' of '+PACK_CAPACITY+' spaces used, '+PACK_WIDTH+' columns and '+PACK_HEIGHT+' rows">'+squares+pieces+'</div>';
}
// Preserve the exact cell grabbed on dominoes and L-shaped items. Preview the
// complete footprint, with the same legal anchors as the gear-move reducer.
export function packDragPreview(s,id,grab,hover){
 const item=packItems(s).find(x=>x.id===id),pos=packLayout(s)[id];
 if(!item||!pos||!grab||!hover||![grab.x,grab.y,hover.x,hover.y].every(Number.isInteger))return null;
 const shape=gearFootprint(item,pos.rot),dx=grab.x-pos.x,dy=grab.y-pos.y;
 if(!shape.cells.some(([x,y])=>x===dx&&y===dy))return null;
 const x=hover.x-dx,y=hover.y-dy,cells=shape.cells.map(([a,b])=>({x:x+a,y:y+b}));
 return {x,y,rot:pos.rot,cells,legal:packMoveOptions(s,id).some(p=>p.x===x&&p.y===y),unchanged:x===pos.x&&y===pos.y};
}
// Mouse and touch use the same preview. Vertical touch intent remains native
// scrolling; an intentional sideways slide starts a drag on the small board.
export function bindPackDrag(board,s,onPlace){
 if(!board||!board.querySelector('[data-drag-key]'))return;
 const status=board.parentElement.querySelector('.pack-board-controls [role=status]'),original=status?.textContent||'',cells=[...board.querySelectorAll('.pack-grid-cell')];
 let drag=null,suppressClick=false;
 const point=el=>({x:Number(el.dataset.col),y:Number(el.dataset.row)});
 const hit=(x,y)=>cells.find(el=>{const b=el.getBoundingClientRect();return x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom});
 const clean=()=>{board.classList.remove('dragging');for(const el of [...cells,...board.querySelectorAll('.pack-grid-piece')])el.classList.remove('drag-fit','drag-blocked','drag-origin');if(status)status.textContent=original;};
 const finish=()=>{const q=drag;drag=null;clean();if(q&&board.hasPointerCapture(q.pointer))board.releasePointerCapture(q.pointer);return q;};
 const preview=ev=>{
  const target=hit(ev.clientX,ev.clientY),p=target?packDragPreview(s,drag.id,drag.grab,point(target)):null;
  for(const el of cells){el.classList.remove('drag-fit','drag-blocked');const q=point(el);if(p?.cells.some(c=>c.x===q.x&&c.y===q.y))el.classList.add(p.legal?'drag-fit':'drag-blocked');}
  if(status)status.textContent=p?.legal?(p.unchanged?'Current position':'Release to place · fits'):(p?'Does not fit · keep dragging':'Move over the backpack');
  return p;
 };
 board.addEventListener('pointerdown',ev=>{
  const cell=ev.target.closest('[data-drag-key]');if(!cell||drag||!ev.isPrimary||ev.button!==0)return;
  suppressClick=false;drag={pointer:ev.pointerId,id:cell.dataset.dragKey,grab:point(cell),startX:ev.clientX,startY:ev.clientY,active:false,touch:ev.pointerType==='touch'};
 });
 board.addEventListener('pointermove',ev=>{
  if(!drag||drag.pointer!==ev.pointerId)return;
  const dx=Math.abs(ev.clientX-drag.startX),dy=Math.abs(ev.clientY-drag.startY);
  if(!drag.active){
   if(drag.touch&&dy>10&&dy>dx){finish();return;}
   if(drag.touch?dx<10||dx<=dy:Math.hypot(dx,dy)<7)return;
   drag.active=true;board.setPointerCapture(ev.pointerId);board.classList.add('dragging');
   for(const el of board.querySelectorAll('[data-piece-key]'))if(el.dataset.pieceKey===drag.id)el.classList.add('drag-origin');
  }
  if(ev.cancelable)ev.preventDefault();preview(ev);
 });
 board.addEventListener('pointerup',ev=>{
  if(!drag||drag.pointer!==ev.pointerId)return;
  if(!drag.active){finish();return;}
  const p=preview(ev),id=drag.id;finish();suppressClick=true;setTimeout(()=>{suppressClick=false},350);
  if(ev.cancelable)ev.preventDefault();
  if(p?.legal&&!p.unchanged)onPlace(id,p.x,p.y);
 });
 const cancel=ev=>{if(drag?.pointer===ev.pointerId){if(drag.active){suppressClick=true;setTimeout(()=>{suppressClick=false},350)}finish()}};
 board.addEventListener('pointercancel',cancel);board.addEventListener('lostpointercapture',ev=>{if(ev.target===board)cancel(ev)});
 board.addEventListener('pointerleave',()=>{if(drag&&!drag.active)finish()});
 board.addEventListener('click',ev=>{if(suppressClick&&ev.detail!==0){ev.preventDefault();ev.stopImmediatePropagation();suppressClick=false}},true);
 board.addEventListener('dragstart',ev=>ev.preventDefault());
}
export function packTravelGridHtml(s,chosen=null){
 const options=packTravelOptions(s),ids=Array.isArray(chosen)?new Set(chosen):null,items=options.filter(x=>ids?ids.has(x.id):x.packed);
 if(equipmentMode(s))return '<div class="equipment-crossing">'+items.map(x=>'<span>'+icon(x)+e(gearStats(x).name)+'</span>').join('')+'</div>';
 const layout=fitPack(items,packLayout(s));
 return layout?packGridHtml(items,layout,{interactive:false}):'<p class="warning">These items do not fit together.</p>';
}
function enhancements(g){
 return (g.affix?'<small class="pack-affix">'+e(CHRONO_SOCKETS[g.affix].name)+' · '+e(CHRONO_SOCKETS[g.affix].detail)+'</small>':'')+(g.socket?'<small class="pack-affix socketed">◆ '+e(CHRONO_SOCKETS[g.socket].name)+' socketed</small>':'');
}
function comboHintsHtml(s,item,offer){
 const hints=packComboHints(s,item.id);if(!hints.length)return '';
 return '<div class="pack-combo-hints">'+hints.map(h=>'<small class="pack-combo '+(h.adjacent?'linked':'unlinked')+'"><strong>'+e(h.name)+(h.adjacent?' · linked':'')+'</strong> · '+e(h.adjacent?('Edge touches '+GEAR[h.partner].name+' · '+(h.using&&offer.combo?.type===h.type?offer.combo.preview:h.detail)):'Place an edge beside '+GEAR[h.partner].name+' to link.')+'</small>').join('')+'</div>';
}
function inspector(G,s,item,moving,context){
 const g=gearStats(item),offer=gearOffer(G,s,item,context),enhance=(!g.socket||context?.craftAllowed!==false)?socketPreviewOptions(s,item.id):[],active=!s.victory&&!moving,id=e(item.id);
 return '<section class="pack-inspector" aria-label="Selected gear">'+icon(item)+'<div><small class="pack-rarity '+e(g.rarity.toLowerCase())+'">'+e(g.rarity)+' · '+size(g.size)+'</small><h3>'+e(g.name)+'</h3><div class="pack-charge-line"><strong>'+item.charges+'/'+g.max+'</strong> charges <span class="pack-charge-pips" aria-hidden="true">'+Array.from({length:g.max},(_,i)=>'<i class="'+(i<item.charges?'full':'')+'"></i>').join('')+'</span></div></div><div class="pack-inspector-detail"><p>'+e(g.detail)+'</p>' +enhancements(g)+(offer.ready&&offer.preview?'<small class="pack-preview">'+e(offer.preview)+(item.type==='surgeon'?' '+e(offer.targets.map(t=>t.name+' +'+t.gain).join(' · ')):'')+'</small>':'')+comboHintsHtml(s,item,offer)+(g.socket&&canReforge(s)&&context?.craftAllowed===false?'<small class="pack-unready">Reforge in your latest jump.</small>':g.socket&&canReforge(s)&&chronoGems(s)&&socketOptions(s,item.id).length&&!enhance.length?'<small class="pack-unready">No alternative socket fits. Store another item first.</small>':'')+(!offer.ready?'<small class="pack-unready">'+e(offer.reason)+'</small>':'')+'</div><div class="pack-primary-actions"><button data-do="gear-choose" data-key="'+id+'" '+(!active||!offer.ready?'disabled':'')+'>Use item</button><button data-do="gear-leave" data-key="'+id+'" '+(!active?'disabled':'')+'>Store</button>'+(enhance.length?'<button class="socket-button" data-do="gear-enhance" data-key="'+id+'" '+(!active?'disabled':'')+'>◆ '+(g.socket?'Reforge':'Enhance')+'</button>':'')+'</div></section>';
}
// Layout controls belong with the physical board, so rotating or moving
// repeatedly never requires scrolling back down to a detached inspector.
function packPositionActions(s,item,moving,layout){
 if(!item)return '';
 const id=e(item.id),shape=gearFootprint(item),pos=layout[item.id],canRotate=!!pos&&shape.rotations>1&&packMoveOptions(s,item.id,(pos.rot+1)%shape.rotations).length>0;
 return '<button data-do="pack-move-mode" data-key="'+id+'" '+(s.victory?'disabled':'')+' aria-pressed="'+moving+'">'+(moving?'Cancel move':'Move')+'</button><button data-do="pack-rotate" data-key="'+id+'" '+(s.victory||!canRotate||moving?'disabled title="No room to rotate. Try Auto-pack."':'')+'>↻ Rotate</button>';
}
function lootRow(G,s,x,used){
 const g=gearStats(x),fits=canPack(s,x),compare=gearComparisons(s,x.id).length;
 return '<article class="pack-item pack-find">'+icon(x)+'<div><small class="pack-rarity '+e(g.rarity.toLowerCase())+'">'+e(g.rarity)+' · '+size(g.size)+' · '+charges(x.charges)+'</small><strong>'+e(g.name)+'</strong><small>'+e(g.detail)+'</small>'+enhancements(g)+'<small>'+e(x.source)+(x.gemAward?' · <b class="chrono-gem">◆ Chrono gem</b>':'')+'</small></div><div class="pack-actions"><button data-do="gear-take" data-key="'+e(x.id)+'" '+(!fits||s.victory?'disabled':'')+'>'+(fits?'Pack':'Full')+'</button>'+(compare&&!s.victory?'<button data-do="gear-compare" data-key="'+e(x.id)+'">Compare</button>':'')+'</div></article>';
}
export function backpackHtml(G,s,{selected='',moving=false,engine,map,craftAllowed=true}={}){
 if(equipmentMode(s))return equipmentHtml(G,s,{selected,engine,map,craftAllowed,icon});
 const items=packItems(s),loot=packLoot(s),used=slotsUsed(items),alive=s.units.some(u=>u.type==='traveler');
 if(!alive)return '<h2>Atlas’s backpack</h2><p>Atlas is not here to carry it.</p>';
 const item=items.find(x=>x.id===selected)||items[0],id=item?.id||'',placing=!!(moving&&id===selected&&!s.victory),layout=packLayout(s);
 return '<div class="pack-head">'+art('pack')+'<div><h2>Atlas’s backpack</h2><small>Six physical spaces</small></div><span class="badge gold">'+used+'/'+PACK_CAPACITY+'</span></div>'+
 packGridHtml(items,layout,{selected:id,moving:placing,draggable:!placing&&!s.victory,anchors:placing?packMoveOptions(s,id):[]})+
 '<div class="pack-board-controls"><small role="status">'+(placing?'Tap a highlighted square to place the item.':item?e(gearStats(item).name)+' selected · '+(s.victory?'Tap to inspect.':'Tap to inspect, slide sideways to move.'):'The pack is empty.')+'</small><div class="pack-position-actions">'+packPositionActions(s,item,placing,layout)+'<button data-do="pack-auto" '+(!items.length||s.victory?'disabled':'')+'>Auto-pack</button></div></div>'+
 (item?inspector(G,s,item,placing,{engine,map,craftAllowed}):'<p class="small-note">The pack is empty.</p>')+
 '<div class="chrono-gem-row">'+art('gem')+'<b>Chrono gems</b><strong>'+chronoGems(s)+'</strong><small>'+ (canReforge(s)&&craftAllowed?'Enhance or replace a packed item’s socket for one gem.':'Spend one to enhance a packed item once.') +'</small></div><p class="small-note">Charges never refill when you jump.</p><div class="pack-shortcuts"><button data-do="sanctuary">Sanctuary · '+stashItems(s).length+'</button><button data-do="traveler-kit">Relics</button></div>'+
 '<details class="pack-loot-settings"><summary>Loot settings</summary><button class="choice" data-do="gear-auto-sell" data-on="'+(!autoSellDuplicates(s))+'" '+(s.victory?'disabled':'')+'><span>Auto-sell ordinary duplicates<small>New finds only · never rare, gem or enhanced gear</small></span><span>'+(autoSellDuplicates(s)?'ON':'OFF')+'</span></button></details>'+
 (loot.length?'<h3>Found in this world</h3><p class="small-note">Packing automatically finds room; other finds go to the sanctuary at your next jump.</p>'+loot.map(x=>lootRow(G,s,x,used)).join(''):'<p class="small-note">Explore ruins or venture through an ancient gate to find rare gear.</p>');
}
export function pulseTargetHtml(G,s,key){
 const x=packItems(s).find(x=>x.id===key);if(x?.type!=='pulse')return '';
 const o=gearOffer(G,s,x);if(!o.ready)return '';
 return '<h2>Emergency pulse</h2><p>One of '+charges(x.charges)+' remaining. Spend all Atlas’s movement. Choose a hostile unit:</p>'+o.targets.map(t=>'<button class="choice" data-do="gear-target" data-key="'+e(key)+'" data-rival="'+t.rival+'" data-id="'+t.id+'"><span>'+e(t.name)+'<small>'+t.hp+' → '+Math.max(0,t.hp-gearStats(x).power)+' HP</small></span><span>Use ›</span></button>').join('')+'<button class="choice" data-do="atlas-pack">Back to gear</button>';
}
export function courierTargetHtml(G,s,key){
 const x=packItems(s).find(x=>x.id===key);if(x?.type!=='hourglass')return '';
 const o=gearOffer(G,s,x);if(!o.ready)return '';
 const {xy}=G.geometryOf(s);
 return '<h2>Courier’s hourglass</h2><p>One charge and one Atlas move. Choose an exhausted adjacent civilian:</p>'+o.targets.map(t=>{const tile=xy(t.tile);return '<button class="choice" data-do="courier-target" data-key="'+e(key)+'" data-id="'+t.id+'"><span>'+e(t.name)+'<small>'+t.before+' → '+(t.before+t.gain)+' / '+t.max+' moves · Hex '+(tile[0]+1)+', '+(tile[1]+1)+'</small></span><span>Use ›</span></button>'}).join('')+'<button class="choice" data-do="atlas-pack">Back to gear</button>';
}
export function travellingForgeHtml(G,s,key){
 const x=packItems(s).find(x=>x.id===key);if(!travellingForge(x))return '';
 const o=gearOffer(G,s,x);if(!o.ready)return '';
 return '<h2>Travelling forge</h2><p>One charge and one Atlas move. Choose an owned city for its work.</p>'+o.targets.map(t=>'<button class="choice forge-target" data-do="forge-target" data-key="'+e(key)+'" data-id="'+t.id+'"><span><strong>'+e(t.name)+'</strong><small>'+e(t.project?(G.projectTitle(s,t.project)||t.project):'No active project · production is stored')+'</small><small>Production '+t.before+' → '+t.after+'</small></span><span>+'+t.gain+' ›</span></button>').join('')+'<button class="choice" data-do="atlas-pack">Back to gear</button>';
}
export function socketMenuHtml(s,id,{craftAllowed=true}={}){
 const x=packItems(s).find(x=>x.id===id),options=socketPreviewOptions(s,id);if(!x||!options.length||gearStats(x).socket&&!craftAllowed)return '';
 if(equipmentMode(s)&&wearable(x))return '<h2>Enhance '+e(gearStats(x).name)+'</h2><p>'+e(gearStats(x).detail)+'</p>'+options.map(o=>'<button class="choice" data-do="gear-socket" data-key="'+e(id)+'" data-socket="'+e(o.key)+'"><span><strong>'+e(o.name)+'</strong><small>'+e(gearStats(x).detail)+' → '+e(o.stats.detail)+'</small></span><span>◆ 1</span></button>').join('')+'<button class="choice" data-do="atlas-pack">Back to gear</button>';
 const g=gearStats(x),gems=chronoGems(s),facts=gearComparisonFacts(x,x),currentEffect=facts.effect?[facts.effect.label+' '+facts.effect.values[0],facts.ward?'Ward '+facts.ward[0]:''].filter(Boolean).join(' · '):g.detail,arrow=(a,b)=>a===b?String(a):a+' → '+b;
 const option=o=>{
  const f=o.facts,charge=arrow(f.charges[0]+'/'+f.max[0],f.charges[1]+'/'+f.max[1]),pack=arrow(o.pack[0]+'/6',o.pack[1]+'/6'),spaces=arrow(...f.spaces);
  const effect=f.effect&&f.effect.values[0]!==f.effect.values[1]?f.effect.label+' '+arrow(...f.effect.values):'',ward=f.ward&&f.ward[0]!==f.ward[1]?'Ward '+arrow(...f.ward):'',changes=[effect,ward].filter(Boolean).join(' · ');
  const consequence=o.reforge?'<small class="socket-change">'+e('Charges '+charge+' · Item spaces '+spaces+' · Pack '+pack)+'</small><small>'+e(changes||'Effect unchanged')+'</small>':'<small class="socket-change">'+e(o.key==='charged'?'Charges '+charge:o.key==='compact'?'Item spaces '+spaces+' · Pack '+pack:changes)+'</small><small>'+e(o.key==='charged'?'Pack stays '+pack+' · Effect unchanged':o.key==='compact'?'Charges stay '+charge+' · Effect unchanged':'Charges stay '+charge+' · Pack stays '+pack)+'</small>';
  return '<button class="choice socket-choice" data-do="gear-socket" data-key="'+e(id)+'" data-socket="'+e(o.key)+'"><span><strong>'+e(o.name)+'</strong>'+consequence+
  (o.linked.length?'<small class="socket-link">Links '+e(o.linked.join(' · '))+'</small>':'')+(o.unlinked.length?'<small class="socket-unlink">Unlinks '+e(o.unlinked.join(' · '))+' · rearrange later</small>':'')+(o.retained.length?'<small class="socket-link">Keeps '+e(o.retained.join(' · '))+'</small>':'')+(o.rearranged?'<small>Pack layout adjusts to fit.</small>':'')+'</span><span>◆ 1</span></button>'
 };
 return '<h2>'+(g.socket?'Reforge ':'Enhance ')+e(g.name)+'</h2><div class="socket-current">'+icon(x)+'<div><strong>'+e(g.rarity+' · '+x.charges+'/'+g.max+' charges · '+size(g.size))+'</strong><small>'+e(currentEffect)+'</small><small>'+e(g.affix?'Native '+CHRONO_SOCKETS[g.affix].name+' retained.':'No native affix.')+'</small></div></div><p class="small-note">◆ '+gems+' gems · '+(gems-1)+' after spending · '+(g.socket?'Replace '+e(CHRONO_SOCKETS[g.socket].name)+' · no refund or charge refill.':canReforge(s)?'One socket; replace it later for one gem.':'one permanent socket.')+'</p>'+options.map(option).join('')+'<button class="choice" data-do="atlas-pack">Back to gear</button>';
}
// Render and enable exactly the same six-space physical choices as the
// crossing reducer. A player can compare the actual charges and enhanced
// effect here instead of reopening the Backpack and losing this decision.
export function crossingGearSelection(s,chosen=null){
 const options=packTravelOptions(s),selected=Array.isArray(chosen)?chosen:options.filter(x=>x.packed).map(x=>x.id),plan=packTravelPlan(s,selected),wanted=new Set(selected);
 const fits=new Set(selected),packed=options.filter(x=>wanted.has(x.id)),layout=packLayout(s);
 if(!plan.error)for(const x of options)if(!wanted.has(x.id)&&fitPack([...packed,x],layout))fits.add(x.id);
 return {used:equipmentMode(s)?packed.length:slotsUsed(packed),carrying:packed.length,stored:options.length-packed.length,fits,valid:!plan.error,error:plan.error||''}
}
export function packTravelHtml(s,{escaped=false}={}){
 if(equipmentMode(s)){const items=packItems(s),stored=stashItems(s).length+packLoot(s).length;
  return (!escaped&&s.units.some(u=>u.type==='traveler')&&sanctuaryOf(s).facilities.length<Object.keys(FACILITIES).length?'<details class="sanctuary-trophies sanctuary-travel"><summary>Sanctuary · '+chronoGems(s)+' Chrono gems</summary><div class="sanctuary-travel-facilities">'+sanctuaryFacilityHtml(s,{travel:true})+'</div></details>':'')+'<details class="saga-pack pack-crossing" open><summary>Equipment · <span id="pack-travel-spaces">'+items.length+'</span>/6 worn</summary><p>Worn gear travels. Everything else goes to Sanctuary. Relic charges never refill.</p><div id="pack-travel-layout">'+packTravelGridHtml(s)+'</div><p id="pack-travel-count" class="crossing-count">'+items.length+' travel · '+stored+' stay</p>'+items.map(x=>'<input hidden type="checkbox" name="gear" value="'+e(x.id)+'" checked>').join('')+'</details>'
 }
 const options=packTravelOptions(s),initial=crossingGearSelection(s),stored=new Set(stashItems(s).map(x=>x.id));
 const option=x=>{
  const g=gearStats(x),origin=x.packed?'Packed now':stored.has(x.id)?'Sanctuary':'New find',status=x.packed?'Travels':initial.fits.has(x.id)?'Stays':'Stays · no room';
  return '<label class="saga-option crossing-gear"><input type="checkbox" name="gear" value="'+e(x.id)+'" data-size="'+g.size+'" '+(x.packed?'checked':initial.fits.has(x.id)?'':'disabled')+'>'+icon(x)+'<span class="crossing-gear-copy"><strong>'+e(g.rarity+' '+g.name)+'</strong><small>'+e(x.charges+'/'+g.max+' charges · '+size(g.size))+(g.affix?' · '+e(CHRONO_SOCKETS[g.affix].name):'')+(g.socket?' · ◆ '+e(CHRONO_SOCKETS[g.socket].name):'')+(x.gemAward?' · ◆ Gem':'')+'</small><small class="crossing-gear-effect">'+e(g.detail)+'</small><small class="crossing-gear-origin">'+e(origin)+' · <b data-gear-status>'+e(status)+'</b></small></span></label>';
 };
 return (!escaped&&s.units.some(u=>u.type==='traveler')&&sanctuaryOf(s).facilities.length<Object.keys(FACILITIES).length?'<details class="sanctuary-trophies sanctuary-travel"><summary>Sanctuary · '+chronoGems(s)+' Chrono gems</summary><p class="small-note">Prepare for the next world before crossing.</p><div class="sanctuary-travel-facilities">'+sanctuaryFacilityHtml(s,{travel:true})+'</div></details>':'')+'<details open class="saga-pack pack-crossing"><summary>Backpack · <span id="pack-travel-spaces">'+initial.used+'</span>/'+PACK_CAPACITY+' spaces</summary><p>Only checked gear travels. Everything else stays safe in the sanctuary. '+(escaped?'Remaining Chrono gems are banked after the passage toll.':'Chrono gems are banked safely.')+'</p><div id="pack-travel-layout">'+packTravelGridHtml(s)+'</div><p id="pack-travel-count" class="crossing-count" aria-live="polite">'+initial.carrying+' travel · '+initial.stored+' stay</p>'+(options.length?'<p class="small-note">Uncheck an item to make room for another. Charges do not refill.</p>'+options.map(option).join(''):'<p>Nothing packed yet.</p>')+'</details>';
}

// A quiet home between worlds, backed by the actual persisted stash rather
// than a second progression screen. Pack selections happen at the gate.
export function sanctuaryFacilityHtml(s,{travel=false}={}){
 const home=sanctuaryOf(s),gems=chronoGems(s),alive=s.units.some(u=>u.type==='traveler');
 const facilities=Object.entries(FACILITIES).map(([key,f])=>{
  const built=home.facilities.includes(key),canBuild=alive&&!built&&gems>=f.cost;
  return '<article class="pack-item sanctuary-facility"><span class="facility-art" style="--facility-x:'+f.art*50+'%;background-image:url(art/sanctuary-facilities-v114.webp)" aria-hidden="true"></span><div><strong>'+e(f.name)+'</strong><small>'+e(f.benefit)+'</small></div><div class="pack-actions">'+(built?'<span class="badge gold">Built</span>':'<button data-do="sanctuary-build" '+(travel?'data-mode="travel" ':'')+'data-key="'+e(key)+'" '+(canBuild?'':'disabled')+'>Build · ◆ '+f.cost+'</button>')+'</div></article>';
 }).join('');
 return '<section class="sanctuary-facilities"><h3>Facilities · '+home.facilities.length+'/'+Object.keys(FACILITIES).length+'</h3>'+facilities+'</section>';
}
export function workshopHtml(s){
 const offers=Object.keys(CRAFT_RECIPES).map(key=>craftOffer(s,key)),restores=restorationOffers(s);
 return '<details class="sanctuary-workshop"><summary>Workshop · craft &amp; restore gear</summary><p class="small-note">One of each at a time. Rebuild a consumed item at full gem cost. Unworn gear stays safe in storage.</p>'+
 (restores.length?'<h3>Restore a charge</h3><p class="small-note">Spend one earned gem on one charge. Crossing never refills gear; consumed items cannot return.</p>'+restores.map(o=>{const g=gearStats(o.item);return '<article class="pack-item workshop-recipe">'+icon(o.item)+'<div><strong>'+e(g.name)+'</strong><small>'+e(o.stored?'Stored':'Packed')+' · '+o.before+' → '+o.after+' / '+o.max+' charges</small>'+(!o.ready?'<small>'+e(o.reason)+'</small>':'')+'</div><div class="pack-actions"><button data-do="sanctuary-restore" data-key="'+e(o.item.id)+'" '+(!o.ready?'disabled':'')+'>Restore · ◆ '+o.cost+'</button></div></article>'}).join(''):'')+
 '<h3>Craft gear</h3>'+offers.map(o=>{const g=gearStats(o.item);return '<article class="pack-item workshop-recipe">'+icon(o.item)+'<div><strong>'+e(g.name)+'</strong><small>'+size(g.size)+' · '+charges(o.item.charges)+'</small><small>'+e(g.detail)+'</small><small class="small-note">'+e(o.ready?(o.stored?'Craft to storage':equipmentMode(s)?'Craft and equip relic':'Craft to backpack'):o.reason)+'</small></div><div class="pack-actions"><button data-do="sanctuary-craft" data-key="'+e(o.key)+'" '+(!o.ready?'disabled':'')+'>Craft · ◆ '+o.recipe.cost+'</button></div></article>'}).join('')+'</details>';
}
// Read only verified sources. IDs distinguish physical items (including
// duplicates); an old imported label remains a label, never a guessed world.
export function sanctuaryCollection(s,history=[]){
 const packed=packItems(s),stash=stashItems(s),owned=[...packed,...stash],origins=new Map(),byId=new Map(owned.map(x=>[x.id,x]));
 const turn=n=>Number.isInteger(n)&&n>0?' · Turn '+n:'';
 const record=(item,label)=>{const actual=byId.get(item.id);if(actual&&actual.type===item.type&&actual.source===item.source&&!origins.has(item.id))origins.set(item.id,label)};
 for(const world of [s,...history]){
  if(!world)continue;
  for(const [q,r] of expeditionGearReceipts(world)){
   const title=DIMENSIONS.find(w=>w.id===q.world)?.name;if(title&&q.artifact&&r.item.source===q.artifact)record(r.item,title+' · '+q.artifact+turn(q.turn))
  }
  for(const q of world.fieldFinds||[]){
   if(q.resolved===undefined||!OPENING_FINDS[q.kind])continue;const item=fieldLoot(world,q);
   if(item)record(item,OPENING_FINDS[q.kind].title+(item.source!=='Field discovery'?' · '+item.source:'')+turn(q.resolved))
  }
 }
 const row=item=>({item,origin:origins.get(item.id)||(item.source&&item.source!=='Recovered gear'?item.source:'Origin not recorded')});
 const sorted=items=>[...items].sort((a,b)=>a.type.localeCompare(b.type)||a.id.localeCompare(b.id)).map(row);
 return {packed:sorted(packed),stored:sorted(stash),pending:packLoot(s).length,spaces:equipmentMode(s)?packed.length:slotsUsed(packed),equipment:equipmentMode(s),...(gearTreeMode(s)?{rogueGear:true}:{})};
}
export function sanctuaryCollectionHtml(collection,{current=true,interactive=false}={}){
 const {packed,stored,pending,spaces,equipment,rogueGear}=collection;
 const row=({item:x,origin})=>{const g=gearStats(x),tag=interactive?'button':'article',attrs=interactive?' type="button" data-do="throne-gear" data-key="'+e(x.id)+'"':'';
  return '<'+tag+' class="pack-item sanctuary-item"'+attrs+'><span>'+icon(x)+'</span><div><strong>'+e(g.rarity+' '+g.name)+'</strong><small>'+e(wearable(x)?g.detail:x.charges===g.max?charges(x.charges):x.charges+'/'+g.max+' charges')+(equipment?'':' · '+e(size(g.size)))+(g.affix?' · '+e(CHRONO_SOCKETS[g.affix].name):'')+(g.socket?' · ◆ '+e(CHRONO_SOCKETS[g.socket].name):'')+'</small>'+(!interactive?'<small class="sanctuary-origin">'+e(origin)+'</small>':'')+'</div>'+(interactive?'<span class="throne-gear-chevron" aria-hidden="true">›</span>':'')+'</'+tag+'>'};
 const contents='<p class="small-note">'+(current?(rogueGear?'Physical gear is stored safely. Learned blueprints are chosen between worlds.':equipment?'Worn gear travels; the rest stays here.':'Choose what travels at your next gate.'):'This world’s saved collection. Your latest jump holds live gear.')+(pending?' · '+pending+' '+(pending===1?'find':'finds')+(current?' still unclaimed.':' unclaimed in this saved timeline.'):'')+'</p>'+
 (rogueGear?'':'<h3>'+(equipment?'Equipped':'In backpack')+' <small>'+packed.length+(equipment?'/6 slots':' · '+spaces+'/6 spaces')+'</small></h3>'+(packed.length?packed.map(row).join(''):'<p class="small-note">Nothing packed.</p>'))+
 '<h3>Stored at sanctuary <small>'+stored.length+'</small></h3>'+(stored.length?stored.map(row).join(''):'<p class="small-note">Nothing stored yet.</p>');
 const title='Gear collection · '+(packed.length+stored.length);
 return interactive?'<section class="sanctuary-collection throne-vault" aria-label="Gear collection"><h2>'+title+'</h2>'+contents+'</section>':'<details class="sanctuary-stash sanctuary-collection" '+(packed.length+stored.length<=6?'open':'')+'><summary>'+title+'</summary>'+contents+'</details>';
}
export function throneGearDetailHtml(collection,id,{current=true,crossing=false}={}){
 const packed=collection.packed.find(q=>q.item.id===id),stored=collection.stored.find(q=>q.item.id===id),q=packed||stored;
 if(!q)return '';
 const x=q.item,g=gearStats(x);
 return '<h2>Gear collection</h2><section class="pack-inspector" aria-label="Selected gear">'+icon(x)+'<div><small class="pack-rarity '+e(g.rarity.toLowerCase())+'">'+e(g.rarity)+' · '+size(g.size)+'</small><h3>'+e(g.name)+'</h3><div class="pack-charge-line"><strong>'+x.charges+'/'+g.max+'</strong> charges</div></div><div class="pack-inspector-detail"><p>'+e(g.detail)+'</p>'+enhancements(g)+'<small class="sanctuary-origin">'+e(q.origin)+'</small><p class="small-note">'+(current?(packed?'In backpack.':'Stored at sanctuary. Choose it at your next crossing.'):'Saved in this timeline · live gear is in the latest jump.')+'</p></div></section>'+
 (current&&stored&&crossing?'<button class="choice primary" data-do="saga-travel"><span>Choose gear for crossing</span><span>›</span></button>':'')+
 (current?'<button class="choice" data-do="sanctuary"><span>Sanctuary workshop</span><span>›</span></button>':'');
}
export function sanctuaryHtml(s,{craftAllowed=true,history=[],worldsmithProgress=0,gearTreeHtml=""}={}){
 const collection=sanctuaryCollection(s,history),home=sanctuaryOf(s),gems=chronoGems(s),scene=sanctuaryScene(home);
 const star=starTrophyReceipt(s),starAvailable=s.sanctuaryStar===1||home.trophies.includes('star'),smithAvailable=s.worldsmith===1||home.trophies.includes('worldsmith'),total=Object.keys(TROPHIES).length-Number(!starAvailable)-Number(!smithAvailable);
 const trophies=home.trophies.map(k=>{const t=TROPHIES[k],picture=t.art?'<img src="art/'+e(t.art)+'" alt="" width="33" height="33" loading="lazy" decoding="async">':art({gate:'compass',cache:'folio',craft:'gem'}[k]);return '<div class="row"><i class="pack-icon '+(k==='star'?'legendary':'rare')+'" aria-hidden="true">'+picture+'</i><span class="copy"><strong>'+e(t.name)+'</strong><small>'+e(t.detail)+(k==='star'&&star?' · '+e(star.city)+' · Turn '+star.turn:'')+'</small></span><span class="badge gold">Earned</span></div>'}).join('');
 return (gearTreeMode(s)?gearTreeHtml:'')+'<div class="sanctuary-art" data-sanctuary-level="'+scene.level+'"><img src="art/'+e(scene.art)+'" alt="'+e(scene.title)+' · '+scene.level+' of 3 facilities built" loading="lazy" decoding="async"><h2>The Sanctuary</h2><span class="sanctuary-stage">'+e(scene.title)+'</span></div><div class="sanctuary-stats"><span><b>'+collection.stored.length+'</b> stored<small>'+collection.packed.length+(equipmentMode(s)?' equipped · ':' packed · ')+collection.spaces+'/6</small></span><span><b>'+gems+'</b> Chrono gems</span></div>'+
 (gearTreeMode(s)?'':gearTreeHtml)+sanctuaryCollectionHtml(collection,{current:craftAllowed})+
 sanctuaryFacilityHtml(s)+(gearTreeMode(s)?'':craftAllowed?workshopHtml(s):'<p class="small-note">The workshop is in your latest jump; gems from this world have already crossed.</p>')+
 '<details class="sanctuary-trophies"><summary>Trophies · '+home.trophies.length+'/'+total+'</summary>'+(trophies||'<p class="small-note">Complete a gate expedition, search a deeper ruin or enhance a piece of gear'+(starAvailable?', or complete the Celestial Atlas':'')+' to earn a trophy.</p>')+(smithAvailable&&craftAllowed&&!home.trophies.includes('worldsmith')?'<div class="row"><span class="copy"><strong>Worldsmith</strong><small>Finish two different worlds in this journey to unlock socket replacement.</small></span><span class="badge">'+Math.min(2,worldsmithProgress)+'/2</span></div>':'')+'</details>'+
 (gearTreeMode(s)?'':'<button class="choice" data-do="atlas-pack"><span>Back to gear</span><span>›</span></button>');
}
