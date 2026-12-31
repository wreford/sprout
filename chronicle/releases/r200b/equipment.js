// Physical wearables replace spatial packing in new journeys. One item per
// slot; no stackable passive and no turn actions restored by changing clothes.
export const EQUIPMENT_SLOTS=Object.freeze([
 {id:'head',name:'Head'},{id:'boots',name:'Boots'},{id:'gloves',name:'Gloves'},
 {id:'body',name:'Body'},{id:'accessory',name:'Accessory'},{id:'relic',name:'Relic'}
]);
export const WEARABLES=Object.freeze({
 'wayfinder-hat':Object.freeze({slot:'head',name:'Wayfinder hat',rarity:'Common',size:1,max:1,power:1,icon:'◉',stat:'sight'}),
 'trail-boots':Object.freeze({slot:'boots',name:'Trail boots',rarity:'Common',size:1,max:1,power:1,icon:'✥',stat:'movement'}),
 'warden-gloves':Object.freeze({slot:'gloves',name:'Warden gloves',rarity:'Common',size:1,max:1,power:4,icon:'◇',stat:'defense'}),
 'traveller-coat':Object.freeze({slot:'body',name:'Traveller coat',rarity:'Uncommon',size:1,max:1,power:6,icon:'◇',stat:'defense'}),
 'scholar-brooch':Object.freeze({slot:'accessory',name:'Scholar brooch',rarity:'Common',size:1,max:1,power:1,icon:'▤',stat:'science'}),
 'archivist-hood':Object.freeze({slot:'head',name:'Archivist hood',rarity:'Uncommon',size:1,max:1,power:2,icon:'▤',stat:'science'}),
 'ironbound-boots':Object.freeze({slot:'boots',name:'Ironbound boots',rarity:'Uncommon',size:1,max:1,power:6,icon:'◇',stat:'defense'}),
 'survey-gloves':Object.freeze({slot:'gloves',name:'Survey gloves',rarity:'Common',size:1,max:1,power:1,icon:'◉',stat:'sight'}),
 'pilgrim-mantle':Object.freeze({slot:'body',name:'Pilgrim mantle',rarity:'Uncommon',size:1,max:1,power:6,icon:'✚',stat:'healing'}),
 'wanderer-charm':Object.freeze({slot:'accessory',name:'Wanderer charm',rarity:'Rare',size:1,max:1,power:1,icon:'✥',stat:'movement'})
});
export const WEARABLE_ALTERNATIVES=Object.freeze({
 'wayfinder-hat':'archivist-hood','trail-boots':'ironbound-boots','warden-gloves':'survey-gloves','traveller-coat':'pilgrim-mantle','scholar-brooch':'wanderer-charm'
});
const PAIRS=Object.freeze([
 Object.freeze({id:'survey-pair',name:'Survey pair',items:['wayfinder-hat','survey-gloves'],stat:'movement',bonus:1,detail:'+1 movement from next turn (total gear maximum +1)'}),
 Object.freeze({id:'scholar-pair',name:'Scholar pair',items:['archivist-hood','scholar-brooch'],stat:'science',bonus:1,detail:'+1 science per turn with a city (total gear maximum +4)'})
]);
export function equipmentSynergies(items){
 const types=new Set(items.map(x=>x.type));return PAIRS.filter(p=>p.items.every(t=>types.has(t)))
}
export const equipmentSlot=x=>WEARABLES[x?.type]?.slot||'relic';
export const wearable=x=>!!WEARABLES[x?.type];
export const equipmentMode=s=>s?.equipmentMode===1;
export const equipmentFits=items=>new Set(items.map(equipmentSlot)).size===items.length&&items.length<=EQUIPMENT_SLOTS.length;
export const emptyEquipment=()=>({movement:0,sight:0,defense:0,science:0});
export function passiveStats(x){
 const g=WEARABLES[x.type];if(!g)return null;
 const rank=['Common','Uncommon','Rare','Legendary'].indexOf(x.rarity);
 const quality=rank>=3?2:rank>=2?1:0,echo=x.affix==='potent'||x.socket==='potent';
 const out=emptyEquipment();out[g.stat]=g.power;
 // Movement and sight are never amplified; high-quality versions instead
 // acquire modest defense. A native or socketed Echo adds one bounded point.
 if(g.stat==='movement'||g.stat==='sight')out.defense=quality+Number(echo);
 else out[g.stat]+=quality+Number(echo);
 return out
}
export function sumEquipment(items){
 const out=emptyEquipment();for(const x of items){const q=passiveStats(x);if(q)for(const [k,n] of Object.entries(q))out[k]=(out[k]||0)+n}
 for(const p of equipmentSynergies(items))out[p.stat]+=p.bonus;
 out.movement=Math.min(1,out.movement);out.sight=Math.min(1,out.sight);out.defense=Math.min(20,out.defense);out.science=Math.min(4,out.science);if(out.healing)out.healing=Math.min(9,out.healing);return out
}
export function passiveDescription(stats){
 return Object.entries(stats||{}).filter(([,n])=>n).map(([k,n])=>'+'+n+' '+({movement:'movement from next turn',sight:'sight radius',defense:'defence',science:'science per turn with a city',healing:'HP each turn on friendly land'}[k])).join(' · ')
}
