// An optional combat route at one real abandoned workshop. The ordinary
// ruin reward remains independent; only the actual personal kill earns the
// same once-per-world expedition mark as the paid archaeological route.
import {riverChannel} from './rivers.js';
import {frontierType} from './frontier-encounters.js';
export const VAULT_GUARDIAN_NAME='The boar in the vault';
export function vaultOffer(s,map,q,{geo,known,own,urban}){
 if(s.vaultGuardians!==1||s.gearTreeMode!==1||s.frontierEncounters!==1||s.factionName||s.landing||s.victory||s.vaultGuardian||q?.kind!=='workshop'||q.key!=='ruin:'+q.tile||q.resolved!==undefined||!s.sites?.includes(q.tile)||!known.has(q.tile))return null;
 const h=s.units.find(u=>u.type==='traveler'&&u.hp>0);
 if(!h||geo.distance(h.tile,q.tile)>1||h.held||h.standingFortify)return null;
 const occupied=new Set([...s.units,...s.cities,...s.rivals.flatMap(r=>[...(r.units||[]),...r.cities]),...(s.cityStates||[]),...(s.frontierSites||[])].map(u=>u.tile));
 // The monster must emerge onto visible, physically empty ground. Do not
 // erase deposits, gates, districts, settled territory or another encounter.
 const tiles=geo.adjacent(h.tile).filter(k=>geo.distance(k,q.tile)<=1&&known.has(k)&&!occupied.has(k)&&!urban.has(k)&&own[k]===-1&&['grass','forest','hill','desert','tundra'].includes(map[k]?.terrain)&&!map[k].site&&!map[k].ruin&&!map[k].resource&&!riverChannel(map[k])&&!s.improvements[k]);
 tiles.sort((a,b)=>geo.distance(q.tile,a)-geo.distance(q.tile,b)||a-b);
 const tile=tiles[0];if(tile===undefined)return null;
 const target={type:'frontier-boar',vaultGuardian:1},hp=frontierType(target).maxHP;
 return {key:q.key,tile,hero:h.id,hp,cost:1,ready:h.mp>=2,quote:[s.turn,q.key,h.id,h.tile,h.hp,h.mp,tile,hp].join(':')};
}
export function beginVaultGuardian(s,q,log){
 const h=s.units.find(u=>u.id===q.hero);if(!h||!q.ready)return 'Atlas needs two or more moves to challenge the vault guardian.';
 const target={id:s.nextId++,type:'frontier-boar',vaultGuardian:1,tile:q.tile,hp:q.hp};
 s.frontierSites=[...(s.frontierSites||[]),target];h.mp-=q.cost;h.fortified=false;delete h.standingFortify;if(h.journey?.on)h.journey={gate:h.journey.gate,on:false};
 s.vaultGuardian={version:1,key:q.key,target:target.id,tile:q.tile,hero:h.id,started:s.turn,stage:'active'};
 log('The boar in the vault · Atlas lures the guardian outside. Finish it personally for one expedition mark.');
 return '';
}
export function updateVaultGuardian(s,log){
 const g=s.vaultGuardian;if(s.vaultGuardians!==1||s.factionName||g?.stage!=='active')return;
 const t=(s.frontierSites||[]).find(u=>u.id===g.target&&u.vaultGuardian===1);
 let reason='';
 if(!s.units.some(u=>u.id===g.hero&&u.type==='traveler'&&u.hp>0)||s.victory?.startsWith('Defeat'))reason='Atlas was lost';
 else if(!t)reason='The guardian vanished';
 else if(t.cleared){
  if(t.cleared.by==='player'&&t.cleared.unit===g.hero&&t.hp===0){g.stage='complete';g.finished=s.turn;log('Vault guardian slain by Atlas · +1 expedition mark (bank on departure).');return}
  reason=t.cleared.by==='player'?'Another unit finished the hunt':'A rival claimed the hunt';
 }
 if(reason){g.stage='failed';g.finished=s.turn;g.reason=reason;log('Vault challenge failed · '+reason+'. No expedition mark.')}
}
export function vaultGuardianReceipt(s){
 const g=s?.vaultGuardian;if(s?.vaultGuardians!==1||s?.gearTreeMode!==1||g?.version!==1||g.stage!=='complete'||!Number.isSafeInteger(g.started)||!Number.isSafeInteger(g.finished)||g.finished<g.started||g.finished>s.turn||!Number.isSafeInteger(g.hero)||!Number.isSafeInteger(g.target))return null;
 const q=(s.fieldFinds||[]).find(q=>q.key===g.key&&q.kind==='workshop'&&q.key==='ruin:'+q.tile&&q.turn<=g.started&&s.sites?.includes(q.tile)&&s.explored?.includes(q.tile));
 const t=(s.frontierSites||[]).find(t=>t.id===g.target&&t.type==='frontier-boar'&&t.vaultGuardian===1&&t.tile===g.tile&&t.hp===0&&t.cleared?.by==='player'&&t.cleared.unit===g.hero&&t.cleared.turn===g.finished);
 return q&&t?q:null;
}
export function vaultGuardianText(s,id){
 const g=s?.vaultGuardian;
 return g?.stage==='active'&&g.target===id?'Vault challenge · Atlas must land the finishing blow for +1 expedition mark.':'';
}

export function vaultGuardianNews(before,after){
 const a=before?.vaultGuardian,b=after?.vaultGuardian;
 if(a?.stage!=='active'||b?.target!==a.target||b.stage===a.stage)return '';
 if(vaultGuardianReceipt(after))return 'Vault guardian slain by Atlas · +1 expedition mark (bank on departure).';
 if(b.stage==='failed')return 'Vault challenge failed · '+b.reason+'. No mark.';
 return '';
}
