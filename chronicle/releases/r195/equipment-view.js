import {EQUIPMENT_SLOTS,equipmentSlot,wearable,equippedGear,equipmentOffer,equipmentBonuses,packItems,stashItems,packLoot,gearStats,chronoGems,gearOffer,socketPreviewOptions} from './atlas-pack.js';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const artPos={'wayfinder-hat':[0,0],'trail-boots':[50,0],'warden-gloves':[100,0],'traveller-coat':[0,100],'scholar-brooch':[50,100]};
export function wearableArt(type){
 const p=artPos[type];return p?'<span class="pack-art wearable-art" style="--gear-x:'+p[0]+'%;--gear-y:'+p[1]+'%" aria-hidden="true"></span>':''
}
const equipLabels={movement:'Moves',sight:'Sight',defense:'Defence',science:'Science'};
function statsLine(G,s,stats,after=null){
 const h=s.units.find(u=>u.type==='traveler'),b=equipmentBonuses(s),base={movement:G.movement(h)-b.movement,sight:G.sightRadius(h)-b.sight,defense:G.combatStats(h).defense-b.defense,science:0};
 return Object.keys(equipLabels).map(k=>{const enabled=k!=='science'||s.cities.length;const a=enabled?base[k]+stats[k]:0,v=enabled&&after?base[k]+after[k]:a;return '<span><small'+(k==='science'?' title="Gear science per turn"':'')+'>'+equipLabels[k]+'</small><b>'+a+(v!==a?' → '+v:'')+'</b></span>'}).join('')
}
function equipmentRow(s,x,icon){
 const g=gearStats(x),q=equipmentOffer(s,x.id);
 return '<article class="equipment-candidate">'+icon(x)+'<div><strong>'+e(g.name)+'</strong><small>'+e(g.rarity)+' · '+e(wearable(x)?'Passive':x.charges+'/'+g.max+' charges')+'</small><small>'+e(g.detail)+'</small></div><button class="choice" data-do="gear-equip" data-key="'+e(x.id)+'" '+(s.victory?'disabled':'')+'>'+ (q.old?'Swap':'Equip')+'</button></article>'
}
export function equipmentHtml(G,s,{selected='',engine,map,craftAllowed=true,icon}={}){
 const hero=s.units.find(u=>u.type==='traveler');if(!hero)return '<h2>Atlas’s gear</h2><p>Atlas is absent.</p>';
 const worn=equippedGear(s),items=packItems(s),stored=stashItems(s),finds=packLoot(s),all=[...finds,...stored],slot=EQUIPMENT_SLOTS.find(q=>q.id===(selected.startsWith('slot:')?selected.slice(5):equipmentSlot(items.find(x=>x.id===selected)||items[0])))||EQUIPMENT_SLOTS[0],item=worn[slot.id],g=item&&gearStats(item),offer=item&&!wearable(item)?gearOffer(G,s,item,{engine,map}):null,stats=equipmentBonuses(s);
 const candidates=all.filter(x=>equipmentSlot(x)===slot.id).sort((a,b)=>gearStats(b).power-gearStats(a).power||a.id.localeCompare(b.id));
 const slotRow=q=>{const x=worn[q.id],n=x?gearStats(x):null,count=all.filter(y=>equipmentSlot(y)===q.id).length;return '<button class="equipment-slot'+(q.id===slot.id?' selected':'')+'" data-do="equipment-slot" data-key="'+q.id+'" aria-pressed="'+String(q.id===slot.id)+'"><span class="equipment-slot-art">'+(x?icon(x):'<span class="equipment-empty" aria-hidden="true">–</span>')+'</span><span><small>'+q.name+(count?' · '+count:'')+'</small><strong>'+e(n?.name||'Empty')+'</strong></span></button>'};
 const options=candidates.map(x=>{const q=equipmentOffer(s,x.id);return equipmentRow(s,x,icon)+(wearable(x)?'<div class="equipment-compare" aria-label="Stats after equipping">'+statsLine(G,s,q.before,q.after)+'</div>':'')}).join('');
 return '<header class="equipment-head"><h2>Atlas’s gear</h2><small>'+items.length+'/6 equipped · ◆ '+chronoGems(s)+'</small></header><div class="equipment-stats" aria-label="Atlas’s actual unit stats">'+statsLine(G,s,stats)+'</div><div class="equipment-slots" aria-label="Equipment slots">'+EQUIPMENT_SLOTS.map(slotRow).join('')+'</div>'+
 '<section class="equipment-inspect"><h3>'+e(slot.name)+'</h3>'+(item?'<article class="equipment-current">'+icon(item)+'<div><strong>'+e(g.name)+'</strong><small>'+e(g.rarity)+' · '+(wearable(item)?'Always active':item.charges+'/'+g.max+' charges')+'</small><small>'+e(g.detail)+'</small>'+(g.socket?'<small>◆ Enhanced</small>':'')+'</div></article><div class="equipment-actions">'+(offer?'<button data-do="gear-choose" data-key="'+e(item.id)+'" '+(!offer.ready||s.victory?'disabled':'')+'>Use relic</button>':'')+(socketPreviewOptions(s,item.id).length&&craftAllowed?'<button data-do="gear-enhance" data-key="'+e(item.id)+'">Enhance ◆</button>':'')+'<button data-do="gear-leave" data-key="'+e(item.id)+'" '+(s.victory?'disabled':'')+'>Store</button></div>'+(offer&&!offer.ready?'<small class="small-note">'+e(offer.reason)+'</small>':''):'<p class="small-note">No item equipped.</p>')+
 (options?'<h3>Available in this slot</h3>'+options:'<small class="small-note">Explore ruins and gates to find more.</small>')+'</section><button class="choice" data-do="sanctuary"><span>Sanctuary <small>'+stored.length+' stored</small></span><span>›</span></button>'
}
