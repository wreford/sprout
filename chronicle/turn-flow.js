// One tap of Next turn, start to finish. Units and cities on Auto give their
// own orders as part of it: any still able to act in the old turn, then
// everyone who has something useful to do in the new one. Exactly one turn passes.
import * as G from './game-model.js?v=99-harvest';
import {planAutomation} from './automation.js?v=99-harvest';
import {atlasJourneyStatus,atlasExploring,atlasExpeditionOrder} from './atlas-journey.js?v=99-harvest';
export const ORDER_LIMIT=240;
// Atlas's standing journey: as far along the known way as this turn allows. She
// waits quietly for a gate to settle, holds still while an enemy is near, and
// stops with a reason when the next step is the player's.
export function travelToGate(engine,s,map){
 const motions=[];let state=s;
 for(let n=0;n<4&&!state.victory;n++){
  const u=state.units.find(u=>u.type==='traveler');if(!G.quietJourney(state,u))break;
  if(atlasExploring(u)){
   const order=atlasExpeditionOrder(engine,state,map,u);if(!order)break;
   const out=G.transition(engine,state,map,order);if(out.error)break;state=out.state;if(out.motion)motions.push(out.motion);continue
  }
  const g=atlasJourneyStatus(engine,state,map,u.journey.gate).gates.find(g=>g.tile===u.journey.gate);let action=null;
  if(!g||g.visited)action={type:'journey-stop',unit:u.id,why:'gone'};
  else if(g.adjacent){if(!g.cooldown&&u.mp)action={type:'journey-stop',unit:u.id,why:g.restore?(g.action?.type==='restore-gate'?'restore':'science'):!g.attuned?'awaken':g.status==='Ready to enter'?'enter':'charge'}}
  else if(!Number.isFinite(g.cost))action={type:'journey-stop',unit:u.id,why:'blocked'};
  else if(g.attuned&&!g.restore&&G.travelerStatus(state).charge<1)action={type:'journey-stop',unit:u.id,why:'charge'};
  else action=g.action;
  if(!action)break;const out=G.transition(engine,state,map,action);if(out.error)break;state=out.state;if(out.motion)motions.push(out.motion)
 }
 return {state,motions}
}
// `auto` is null when automatic orders are off, else {settings,overrides,skip}.
// `skip` lists units the player has ordered or set aside for this turn only.
export function automaticOrders(engine,s,map,auto,skip=auto?.skip){
 if(!auto||s.landing||s.victory)return {state:s,steps:[],motions:[],battles:[]};
 return planAutomation(engine,s,map,auto.settings,new Set(skip||[]),auto.overrides||{},ORDER_LIMIT)
}
export function endTurn(engine,s,map,auto=null,{fresh=true}={}){
 s=G.directDiplomacyState(s);const setOff=travelToGate(engine,s,map),first=automaticOrders(engine,setOff.state,map,fresh?auto:null);
 // An automatic attack can end the era before the turn does.
 if(first.state!==s&&first.state.victory)return {error:'',closing:first.state,state:first.state,ended:true,steps:first.steps,motions:[...setOff.motions,...first.motions],battles:first.battles,rivalMotions:[]};
 const out=G.transition(engine,first.state,map,{type:'turn'});if(out.error)return {error:out.error};
 const onward=travelToGate(engine,out.state,map),next=automaticOrders(engine,onward.state,map,auto,[]);
 return {error:'',closing:first.state,state:next.state,ended:false,steps:[...first.steps,...next.steps],motions:[...setOff.motions,...first.motions,...onward.motions,...next.motions],battles:[...first.battles,...(out.battles||[]),...next.battles],rivalMotions:out.rivalMotions||[]}
}
