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
  if(state.frontierPressure===1&&u.frontierWarned?.turn===state.turn){
   const q=G.frontierWithdrawal(engine,state,map,u);if(!q)break;
   const out=G.transition(engine,state,map,{...q,gate:u.journey.gate,expeditionMode:true});if(out.error)break;state=out.state;if(out.motion)motions.push(out.motion);break
  }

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
// Explicitly chosen settlement travel is independent of Auto governors.
// Travel stops at the site: only the player may found this city.
export function travelSettlers(engine,s,map){
 const motions=[];let state=s;
 for(const id of s.units.filter(u=>u.type==='settler'&&Number.isInteger(u.settlementTarget)).map(u=>u.id)){
  const u=state.units.find(q=>q.id===id);if(!u||G.resting(u)||state.victory)continue;
  const tile=u.settlementTarget;let reason='',route=null;
  if(u.tile===tile)reason='arrived';
  else if(!G.knownTiles(state).has(tile)||G.settlementReason(state,map,tile))reason='blocked';
  else if(G.enemyNear(state,u))reason='danger';
  else {route=G.travelPlan(engine,state,map,u.tile,{to:tile,knownOnly:true,maxEdge:G.movement(u)}).route(tile);if(!route?.length)reason='blocked';else if(G.settlementDanger(state,[u.tile,...route]))reason='danger'}
  if(reason){const out=G.transition(engine,state,map,{type:'settlement-stop',unit:id,reason});if(!out.error)state=out.state;continue}
  if(!u.mp||G.travelCostReader(engine,state,map)(u.tile,route[0])>u.mp)continue;
  const out=G.transition(engine,state,map,{type:'move',unit:id,tile,knownOnly:true,settlementRoute:true});if(!out.error){state=out.state;if(out.motion)motions.push(out.motion)}
 }
 return {state,motions}
}
// `auto` is null when automatic orders are off, else {settings,overrides,skip}.
// `skip` lists units the player has ordered or set aside for this turn only.
export function automaticOrders(engine,s,map,auto,skip=auto?.skip){
 if(!auto||s.landing||s.victory||s.cityless)return {state:s,steps:[],motions:[],battles:[]};
 return planAutomation(engine,s,map,auto.settings,new Set(skip||[]),auto.overrides||{},ORDER_LIMIT)
}
export function endTurn(engine,s,map,auto=null,{fresh=true}={}){
 s=G.directDiplomacyState(s);const setOff=travelToGate(engine,s,map),settlers=travelSettlers(engine,setOff.state,map),first=automaticOrders(engine,settlers.state,map,fresh?auto:null);
 // An automatic attack can end the era before the turn does.
 if(first.state!==s&&first.state.victory)return {error:'',closing:first.state,state:first.state,ended:true,steps:first.steps,motions:[...setOff.motions,...settlers.motions,...first.motions],battles:first.battles,rivalMotions:[]};
 const out=G.transition(engine,first.state,map,{type:'turn'});if(out.error)return {error:out.error};
 const onward=travelToGate(engine,out.state,map),settlersNext=travelSettlers(engine,onward.state,map),next=automaticOrders(engine,settlersNext.state,map,auto,[]);
 // Automatic orders may already have escaped during the new turn.
 // Preserve actual strikes, but do not announce a danger already resolved.
 const pressure=(out.frontierPressureEvents||[]).flatMap(event=>{
  if(event.kind==='strike')return [event];
  const u=next.state.units.find(q=>q.id===event.unitId),q=G.frontierPressureRisk(engine,next.state,map,u);
  return q?.armed&&q.id===event.siteId?[{...event,tile:u.tile,damage:q.damage,...(event.volley||q.volley?{volley:!!q.volley}:{})}]:[]
 });
 return {error:'',closing:first.state,state:next.state,ended:false,steps:[...first.steps,...next.steps],motions:[...setOff.motions,...settlers.motions,...first.motions,...onward.motions,...settlersNext.motions,...next.motions],battles:[...first.battles,...(out.battles||[]),...next.battles],rivalMotions:out.rivalMotions||[],...(pressure.length?{frontierPressureEvents:pressure}:{})}
}
