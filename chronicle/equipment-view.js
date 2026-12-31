import {wearableVariantArt} from './equipment-variant-art.js';
import * as equipmentRules from './equipment.js';
import {atlasOutfitPortrait} from './atlas-equipment-art.js';
import {EQUIPMENT_SLOTS,equipmentSlot,wearable,equippedGear,equipmentOffer,equipmentBonuses,packItems,stashItems,packLoot,gearStats,chronoGems,gearOffer,socketPreviewOptions} from './atlas-pack.js';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const artPos={'wayfinder-hat':[0,0],'trail-boots':[50,0],'warden-gloves':[100,0],'traveller-coat':[0,100],'scholar-brooch':[50,100]};
export function wearableArt(type){
 const p=artPos[type];return p?'<span class="pack-art wearable-art" style="--gear-x:'+p[0]+'%;--gear-y:'+p[1]+'%" aria-hidden="true"></span>':wearableVariantArt(type)
}
const equipLabels={movement:'Moves',sight:'Sight',defense:'Defence',science:'Science'};
// Original compact adventure stat marks: boot, eye, shield, star/flask.
const equipStatPaths={movement:'M9 3h7v11l5 3v4H3v-5l6-3z M7 17h7',sight:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',defense:'M12 2 21 6v6c0 5-5 9-9 10-4-1-9-5-9-10V6z M12 5v14',science:'M9 3h6M10 3v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 16h8'};
const statMark=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+equipStatPaths[k]+'"/></svg>';
const emptyGear={head:'wayfinder-hat',boots:'trail-boots',gloves:'warden-gloves',body:'traveller-coat',accessory:'scholar-brooch'};
const emptySlot=q=>'<span class="equipment-empty" aria-hidden="true">'+(emptyGear[q]?wearableArt(emptyGear[q]):'<span class="pack-art wearable-art" style="--gear-x:100%;--gear-y:100%"></span>')+'</span>';

function statsLine(G,s,stats,after=null){
 const h=s.units.find(u=>u.type==='traveler'),b=equipmentBonuses(s),base={movement:G.movement(h)-b.movement,sight:G.sightRadius(h)-b.sight,defense:G.combatStats(h).defense-b.defense,science:0};
 return Object.keys(equipLabels).map(k=>{const enabled=k!=='science'||s.cities.length;const a=enabled?base[k]+stats[k]:0,v=enabled&&after?base[k]+after[k]:a;return '<span class="equipment-stat equipment-stat-'+k+'"><small'+(k==='science'?' title="Gear science per turn"':'')+'>'+equipLabels[k]+'</small><b>'+statMark(k)+a+(v!==a?' → '+v:'')+'</b></span>'}).join('')
}
function equipmentRow(s,x,icon){
 const g=gearStats(x),q=equipmentOffer(s,x.id);
 return '<article class="equipment-candidate">'+icon(x)+'<div><strong>'+e(g.name)+'</strong><small>'+e(g.rarity)+' · '+e(wearable(x)?'Passive':x.charges+'/'+g.max+' charges')+'</small><small>'+e(g.detail)+'</small></div><button class="choice" data-do="gear-equip" data-key="'+e(x.id)+'" '+(s.victory?'disabled':'')+'>'+ (q.old?'Swap':'Equip')+'</button></article>'
}
export function equipmentHtml(G,s,{selected='',engine,map,craftAllowed=true,icon}={}){
 const hero=s.units.find(u=>u.type==='traveler');if(!hero)return '<h2>Atlas’s gear</h2><p>Atlas is absent.</p>';
 const worn=equippedGear(s),items=packItems(s),stored=stashItems(s),finds=packLoot(s),all=[...finds,...stored],slot=EQUIPMENT_SLOTS.find(q=>q.id===(selected.startsWith('slot:')?selected.slice(5):equipmentSlot(items.find(x=>x.id===selected)||items[0])))||EQUIPMENT_SLOTS[0],item=worn[slot.id],g=item&&gearStats(item),offer=item&&!wearable(item)?gearOffer(G,s,item,{engine,map}):null,stats=equipmentBonuses(s);
 const candidates=all.filter(x=>equipmentSlot(x)===slot.id).sort((a,b)=>gearStats(b).power-gearStats(a).power||a.id.localeCompare(b.id));
 const slotRow=q=>{const x=worn[q.id],n=x?gearStats(x):null,count=all.filter(y=>equipmentSlot(y)===q.id).length;return '<button class="equipment-slot equipment-slot-'+q.id+(q.id===slot.id?' selected':'')+(x?' worn':' vacant')+'" data-do="equipment-slot" data-key="'+q.id+'" aria-pressed="'+String(q.id===slot.id)+'"><span class="equipment-slot-art">'+(x?icon(x):emptySlot(q.id))+(count?'<span class="equipment-slot-count" aria-label="'+count+' alternatives">'+count+'</span>':'')+'</span><span><small>'+q.name+'</small><strong>'+e(n?.name||'Empty')+'</strong></span></button>'};
 const healingText=(before,after)=>Number(after?.healing||0)!==Number(before?.healing||0)?'<p class="equipment-bonus">HP per turn on friendly land: '+Number(before?.healing||0)+' → '+Number(after?.healing||0)+'</p>':'';
 const pairs=equipmentRules.equipmentSynergies?.(items)||[];
 const pairPreview=q=>{const before=q.synergiesBefore||[],after=q.synergiesAfter||[];return after.filter(p=>!before.some(b=>b.id===p.id)).map(p=>'<p class="equipment-bonus">Unlock '+e(p.name)+' · '+e(p.detail)+'</p>').join('')+before.filter(p=>!after.some(a=>a.id===p.id)).map(p=>'<p class="equipment-bonus caution">Break '+e(p.name)+'</p>').join('')};
 const options=candidates.map(x=>{const q=equipmentOffer(s,x.id);return equipmentRow(s,x,icon)+(wearable(x)?'<div class="equipment-compare" aria-label="Stats after equipping">'+statsLine(G,s,q.before,q.after)+'</div>'+healingText(q.before,q.after)+pairPreview(q):'')}).join('');
 return '<header class="equipment-head"><div><small class="equipment-kicker">The expedition</small><h2>Atlas’s gear</h2></div><small>'+items.length+'/6 worn · ◆ '+chronoGems(s)+'</small></header><div class="equipment-slots equipment-doll" aria-label="Equipment slots"><figure class="equipment-portrait"><img src="art/'+e(atlasOutfitPortrait(hero,s))+'" alt="Atlas Jackson wearing her current outfit" decoding="async"></figure>'+EQUIPMENT_SLOTS.map(slotRow).join('')+'</div><div class="equipment-stats" aria-label="Atlas’s actual unit stats">'+statsLine(G,s,stats)+'</div>'+(stats.healing?'<p class="equipment-bonus">Up to '+Number(stats.healing)+' HP each turn on friendly land</p>':'')+pairs.map(p=>'<p class="equipment-bonus"><b>'+e(p.name)+'</b> · '+e(p.detail)+'</p>').join('')+
 '<section class="equipment-inspect"><h3>'+e(slot.name)+'</h3>'+(item?'<article class="equipment-current">'+icon(item)+'<div><strong>'+e(g.name)+'</strong><small>'+e(g.rarity)+' · '+(wearable(item)?'Always active':item.charges+'/'+g.max+' charges')+'</small><small>'+e(g.detail)+'</small>'+(g.socket?'<small>◆ Enhanced</small>':'')+'</div></article><div class="equipment-actions">'+(offer?'<button data-do="gear-choose" data-key="'+e(item.id)+'" '+(!offer.ready||s.victory?'disabled':'')+'>Use relic</button>':'')+(socketPreviewOptions(s,item.id).length&&craftAllowed?'<button data-do="gear-enhance" data-key="'+e(item.id)+'">Enhance ◆</button>':'')+'<button data-do="gear-leave" data-key="'+e(item.id)+'" '+(s.victory?'disabled':'')+'>Store</button></div>'+(offer&&!offer.ready?'<small class="small-note">'+e(offer.reason)+'</small>':''):'<p class="small-note">No item equipped.</p>')+
 (options?'<h3>Available in this slot</h3>'+options:'<small class="small-note">Explore ruins and gates to find more.</small>')+'</section><button class="choice equipment-sanctuary" data-do="sanctuary"><span>Sanctuary <small>'+stored.length+' stored</small></span><span>›</span></button>'
}
