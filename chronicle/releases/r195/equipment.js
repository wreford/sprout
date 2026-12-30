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
 'scholar-brooch':Object.freeze({slot:'accessory',name:'Scholar brooch',rarity:'Common',size:1,max:1,power:1,icon:'▤',stat:'science'})
});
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
 const out=emptyEquipment();for(const x of items){const q=passiveStats(x);if(q)for(const k of Object.keys(out))out[k]+=q[k]}
 out.movement=Math.min(1,out.movement);out.sight=Math.min(1,out.sight);out.defense=Math.min(20,out.defense);out.science=Math.min(4,out.science);return out
}
export function passiveDescription(stats){
 return Object.entries(stats||{}).filter(([,n])=>n).map(([k,n])=>'+'+n+' '+({movement:'movement from next turn',sight:'sight radius',defense:'defence',science:'science per turn with a city'}[k])).join(' · ')
}
