// One tap of Next turn, start to finish. Units and cities on Auto give their
// own orders as part of it: any still able to act in the old turn, then
// everyone who has something useful to do in the new one. Exactly one turn passes.
import * as G from './game-model.js?v=99-harvest';
import {planAutomation} from './automation.js?v=99-harvest';
import {atlasJourneyStatus} from './atlas-journey.js?v=99-harvest';
export const ORDER_LIMIT=240;
// Atlas's standing journey: as far along the known way as this turn allows. She
// waits quietly for a gate to settle, holds still while an enemy is near, and
// stops with a reason when the next step is the player's.
export function travelToGate(engine,s,map){
 const motions=[];let state=s;
 for(let n=0;n<4&&!state.victory;n++){
  const u=state.units.find(u=>u.type==='traveler');if(!G.quietJourney(state,u))break;
  const g=atlasJourneyStatus(engine,state,map,u.journey.gate).gates.find(g=>g.tile===u.journey.gate);let action=null;
  if(!g||g.visited)action={type:'journey-stop',unit:u.id,why:'gone'};
  else if(g.adjacent){if(!g.cooldown&&u.mp)action={type:'journey-stop',unit:u.id,why:g.restore?'restore':!g.attuned?'awaken':g.status==='Ready to enter'?'enter':'charge'}}
  else if(!Number.isFinite(g.cost))action={type:'journey-stop',unit:u.id,why:'blocked'};
  else if(g.attuned&&!g.restore&&G.travelerStatus(state).charge<1)action={type:'journey-stop',unit:u.id,why:'charge'};
  else action=g.action;
  if(!action)break;const out=G.transition(engine,state,map,action);if(out.error)break;state=out.state;if(out.motion)motions.push(out.motion)
 }
 return {state,motions}
}
// `auto` is null when automatic orders are off, else {settings,overrides,skip}.
// `skip` lists units the player has ordered or set aside for this turn only.
// Explicit assignments travel even with global automation disabled. No
// treasury action is taken on arrival; the player signs any paid treaty.
export function travelEnvoys(engine,s,map){
 const motions=[];let state=s;
 for(const original of s.units.filter(u=>u.envoyMission)){
  for(let i=0;i<4&&!state.victory;i++){
   const u=state.units.find(q=>q.id===original.id);if(!u?.envoyMission)break;
   const order=G.envoyStandingOrder(engine,state,map,u);if(!order)break;
   const out=G.transition(engine,state,map,order);if(out.error||out.state===state)break;
   state=out.state;if(out.motion)motions.push(out.motion);
  }
 }
 return {state,motions};
}
export function automaticOrders(engine,s,map,auto,skip=auto?.skip){
 if(!auto||s.landing||s.victory)return {state:s,steps:[],motions:[],battles:[]};
 return planAutomation(engine,s,map,auto.settings,new Set(skip||[]),auto.overrides||{},ORDER_LIMIT)
}
export function endTurn(engine,s,map,auto=null,{fresh=true}={}){
 const setOff=travelToGate(engine,s,map),departures=travelEnvoys(engine,setOff.state,map),first=automaticOrders(engine,departures.state,map,fresh?auto:null);
 // An automatic attack can end the era before the turn does.
 if(first.state!==s&&first.state.victory)return {error:'',closing:first.state,state:first.state,ended:true,steps:first.steps,motions:[...setOff.motions,...departures.motions,...first.motions],battles:first.battles,rivalMotions:[]};
 const out=G.transition(engine,first.state,map,{type:'turn'});if(out.error)return {error:out.error};
 const onward=travelToGate(engine,out.state,map),arrivals=travelEnvoys(engine,onward.state,map),next=automaticOrders(engine,arrivals.state,map,auto,[]);
 return {error:'',closing:first.state,state:next.state,ended:false,steps:[...first.steps,...next.steps],motions:[...setOff.motions,...departures.motions,...first.motions,...onward.motions,...arrivals.motions,...next.motions],battles:[...first.battles,...(out.battles||[]),...next.battles],rivalMotions:out.rivalMotions||[]}
}
