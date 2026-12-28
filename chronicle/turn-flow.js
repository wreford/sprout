// One tap of Next turn, start to finish. Units and cities on Auto give their
// own orders as part of it: any still able to act in the old turn, then
// everyone who has something useful to do in the new one. Exactly one turn passes.
import * as G from './game-model.js?v=73-relations-20261228';
import {planAutomation} from './automation.js?v=73-relations-20261228';
export const ORDER_LIMIT=240;
// `auto` is null when automatic orders are off, else {settings,overrides,skip}.
// `skip` lists units the player has ordered or set aside for this turn only.
export function automaticOrders(engine,s,map,auto,skip=auto?.skip){
 if(!auto||s.landing||s.victory)return {state:s,steps:[],motions:[],battles:[]};
 return planAutomation(engine,s,map,auto.settings,new Set(skip||[]),auto.overrides||{},ORDER_LIMIT)
}
export function endTurn(engine,s,map,auto=null,{fresh=true}={}){
 const first=automaticOrders(engine,s,map,fresh?auto:null);
 // An automatic attack can end the era before the turn does.
 if(first.state!==s&&first.state.victory)return {error:'',closing:first.state,state:first.state,ended:true,steps:first.steps,motions:first.motions,battles:first.battles,rivalMotions:[]};
 const out=G.transition(engine,first.state,map,{type:'turn'});if(out.error)return {error:out.error};
 const next=automaticOrders(engine,out.state,map,auto,[]);
 return {error:'',closing:first.state,state:next.state,ended:false,steps:[...first.steps,...next.steps],motions:[...first.motions,...next.motions],battles:[...first.battles,...(out.battles||[]),...next.battles],rivalMotions:out.rivalMotions||[]}
}
