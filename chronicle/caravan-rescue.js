// One optional tactical pledge per Earth. The receipt follows the real camp,
// not a generated quest enemy. Paying, waiting or peaceful parley never earns it.
import {frontierType,frontierVisible} from './frontier-encounters.js';
export const RESCUE_COST=10,RESCUE_TURNS=6;
export function caravanRescueOffer(s,id){
 if(s.caravanRescue!==1||s.factionName||s.landing||s.victory||s.caravanContract||!s.cities?.length)return null;
 const target=frontierVisible(s).find(q=>q.id===id&&q.type==='frontier-raider');
 if(!target||target.closingGateGuardian===1||target.hp!==frontierType(target).maxHP||!s.units.some(u=>u.type==='traveler'))return null;
 return {target:id,cost:RESCUE_COST,deadline:s.turn+RESCUE_TURNS,ready:s.gold>=RESCUE_COST};
}
export function startCaravanRescue(s,id,log){
 const q=caravanRescueOffer(s,id);if(!q?.ready)return 'This rescue is unavailable or you lack 10 gold.';
 s.gold-=q.cost;s.caravanContract={version:1,target:id,started:s.turn,deadline:q.deadline,cost:q.cost,stage:'active'};
 log('Caravan rescue pledged · 10 gold committed · clear the camp by Turn '+q.deadline+'.');return '';
}
export function recordCaravanStrike(s,u,target,damage){
 const q=s.caravanContract;
 if(s.caravanRescue===1&&!s.factionName&&q?.stage==='active'&&q.target===target?.id&&u?.type==='traveler'&&u.hp>0&&damage>0&&s.turn<=q.deadline&&!q.atlasStrike)q.atlasStrike={turn:s.turn,unit:u.id};
}
export function updateCaravanRescue(s,log){
 const q=s.caravanContract;if(s.caravanRescue!==1||s.factionName||q?.stage!=='active')return;
 const site=(s.frontierSites||[]).find(t=>t.id===q.target&&t.type==='frontier-raider'),hero=s.units.some(u=>u.type==='traveler'&&(u.hp??100)>0);
 let reason='';
 if(!hero||s.victory?.startsWith('Defeat'))reason='Atlas or the settlement was lost';
 else if(!site)reason='The camp is unavailable';
 else if(site.cleared){
  if(site.cleared.by==='player'&&site.cleared.method!=='parley'&&site.cleared.turn<=q.deadline&&q.atlasStrike){
   q.stage='complete';q.finished=s.turn;log('Caravan rescued · +1 expedition mark (bank on departure).');return;
  }
  reason=site.cleared.method==='parley'?'The camp stood down without a rescue battle':site.cleared.by!=='player'?'A rival reached the camp first':'Atlas did not lead the attack';
 }else if(s.turn>q.deadline)reason='The rescue deadline passed';
 if(reason){q.stage='failed';q.finished=s.turn;q.reason=reason;log('Caravan rescue failed · '+reason+'. Supplies spent; no mark.')}
}
export function caravanRescueReceipt(s){
 const q=s?.caravanContract;if(s?.caravanRescue!==1||q?.version!==1||q.stage!=='complete'||q.cost!==RESCUE_COST||!Number.isSafeInteger(q.started)||q.deadline!==q.started+RESCUE_TURNS||!Number.isSafeInteger(q.finished)||q.finished<q.started||q.finished>q.deadline||q.finished>s.turn||!Number.isSafeInteger(q.atlasStrike?.turn)||q.atlasStrike.turn<q.started||q.atlasStrike.turn>q.finished||!Number.isSafeInteger(q.atlasStrike.unit))return null;
 const t=(s.frontierSites||[]).find(t=>t.id===q.target&&t.type==='frontier-raider');return t?.hp===0&&t.cleared?.by==='player'&&t.cleared?.method!=='parley'&&t.cleared?.turn===q.finished?q:null;
}
export function caravanRescueNews(before,after){
 const a=before?.caravanContract,b=after?.caravanContract;if(a?.stage!=='active'||b?.target!==a.target||b.stage===a.stage)return '';
 if(b.stage==='complete'&&caravanRescueReceipt(after))return 'Caravan rescued · +1 expedition mark (bank on departure).';
 if(b.stage==='failed')return 'Caravan rescue failed · supplies spent, no mark.';
 return '';
}
