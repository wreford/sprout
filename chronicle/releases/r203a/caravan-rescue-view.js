import {caravanRescueOffer} from './caravan-rescue.js';
export function caravanRescueHtml(s,id){
 const active=s.caravanContract;
 if(active?.stage==='active'&&active.target===id)return '<small class="action-note"><b>Caravan rescue · Turn '+active.deadline+'</b> · '+(active.atlasStrike?'Atlas led the attack; clear the camp':'Atlas must attack; then clear the camp')+'</small>';
 const q=caravanRescueOffer(s,id);if(!q)return '';
 return '<details class="ruin-encounter-offer"><summary><span><strong>Rescue the caravan · +1 mark</strong><small>'+q.cost+' gold · by Turn '+q.deadline+'</small></span></summary><p class="small-note">Atlas must land an attack; defeat the camp by Turn '+q.deadline+'. Failure, parley or leaving loses the 10 gold. One mark banks on departure.</p><button class="choice" data-do="caravan-rescue" data-id="'+id+'" '+(q.ready?'':'disabled')+'>Commit 10 gold ›</button></details>';
}
