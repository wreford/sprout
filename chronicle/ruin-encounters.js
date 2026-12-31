import {vaultGuardianReceipt} from './vault-guardian.js';
// Authored, optional field encounters. Versioned route IDs identify immutable
// reward rules: the same ruin receipt can never roll a second item.
const route=(id,index,title,text,cost,turns,type,affix,bonus,artLabel)=>Object.freeze({id,index,title,text,cost:Object.freeze(cost),turns,type,affix,bonus:Object.freeze(bonus),artLabel});
export const RUIN_ENCOUNTERS=Object.freeze({
 caravan:route('caravan-v1',0,'Sponsor the crossing','Help the stranded caravan find a safer way through the ruins. Their guides will share a remarkable compass.',{gold:12},1,'compass','charged',{food:8},'Atlas guides a lantern-lit caravan at dusk'),
 archive:route('archive-v1',1,'Read the sealed tablets','Use a relic charge to illuminate the deepest inscriptions. The ancient scholars left a method for preserving knowledge.',{charge:1},2,'folio','potent',{science:12},'Atlas studies illuminated tablets in a buried archive'),
 workshop:route('workshop-v1',2,'Brace the hidden stair','The cracked stair leads to the forge’s sealed vault. The unstable masonry costs Atlas 18 HP; she will not enter unless she can survive.',{hp:18},1,'ward','compact',{},'Atlas descends a cracked stair into an ancient bronze forge'),
 observatory:route('observatory-v1',3,'Align the ancient ring','Synchronize the great ring with two relic charges. It maps the nearby land and reveals a remarkable star lens.',{charge:2},2,'lens','potent',{radius:2},'Atlas aligns a colossal astronomical ring at dawn')
});
export const RUIN_ENCOUNTER_ART=Object.freeze({file:'ruin-encounters-v114.webp',cols:2,rows:2});
export function ruinEncounterReceipt(q){
 const d=Object.hasOwn(RUIN_ENCOUNTERS,q?.kind)?RUIN_ENCOUNTERS[q.kind]:null,r=q?.encounter;
 return d&&r&&typeof q.key==='string'&&q.key.startsWith('ruin:')&&r.route===d.id&&Number.isSafeInteger(r.started)&&r.started>=q.turn&&r.ready===r.started+d.turns?r:null;
}
export function encounterCostText(d){
 const {gold,charge,hp}=d.cost;
 return [gold&&gold+' gold',charge&&charge+' relic '+(charge===1?'charge':'charges'),hp&&hp+' HP (Atlas)'].filter(Boolean).join(' · ');
}
export function encounterBonusText(d){
 const {food,science,radius}=d.bonus;
 return [food&&'+'+food+' capital food',science&&'+'+science+' science',radius&&'Chart land within '+radius+' hexes of the ruin'].filter(Boolean).join(' · ');
}

// Derived from the actual paid route and explicit claim, not from visiting,
// starting, waiting, repeating a route or merely showing the offer.
export function ruinExpeditionReceipt(s){
 if(s?.gearTreeMode!==1)return null;
 return (s.fieldFinds||[]).find(q=>{const r=ruinEncounterReceipt(q);return r&&Number.isSafeInteger(q.tile)&&q.key==='ruin:'+q.tile&&s.sites?.includes(q.tile)&&s.explored?.includes(q.tile)&&Number.isSafeInteger(q.resolved)&&q.resolved>=r.ready&&q.resolved<=s.turn&&Number.isSafeInteger(q.choice)&&q.choice>=0&&q.choice<3;})||vaultGuardianReceipt(s)||null;
}
