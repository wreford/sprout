// The Gateway path of a new campaign: three stages, opened by what the player
// does and never by the date. Sprout decides how much each world size asks for
// (gateway-plan) and what a restoration costs (gateway-restore-cost); this file
// names the stages and counts. A finished stage stays finished. Campaigns that
// began before stages, and The Twelve Doorways, keep their own shorter goal.
import {pacedCost} from './pace.js?v=99-settlers-arrive-20261229';
export const GATE_STAGES=Object.freeze([
 Object.freeze({key:'gate-discovery',name:'Discovery',text:'Find the old circle: awaken gates near and far, and cross them.'}),
 Object.freeze({key:'gate-network',name:'Network',text:'Give the circle a civilization to stand on: linked cities, printed knowledge and an observatory.'}),
 Object.freeze({key:'gate-restoration',name:'Restoration',text:'Bring power to the stone, and restore the gates one by one.'})
]);
export const staged=s=>s.campaign?.gate===1;
export const stagesDone=s=>s.campaign?.stages?.length||0;
export const restoredGates=s=>s.restoredGates||[];
const rank=s=>({large:1,grand:2,huge:3})[s.world?.size||s.scenario?.size]||0;
export function gatewayPlan(engine,s,sites,distance,home){
 const [gates,far,reach,worlds,cities,linked,restored]=engine.runPolicy('gateway-plan',rank(s)),afar=sites.filter(k=>distance(k,home)>=reach).length;
 return {gates:Math.min(gates,sites.length),far:Math.min(far,afar),reach,worlds:Math.min(worlds,sites.length),cities,linked,restored:Math.min(restored,sites.length)}
}
export const restoreCost=(engine,s)=>pacedCost(engine,s,engine.runPolicy('gateway-restore-cost',restoredGates(s).length),'research');
// What the stages count, from the state alone. `facts` brings what needs the map.
export function stageGoals(engine,s,facts){
 const {plan,distance,home,linked}=facts,built=k=>s.cities.some(c=>c.buildings.includes(k)),knows=k=>s.techs.includes(k),goal=(label,value,target)=>({label,value,target,done:value>=target}),gates=s.attunedGates||[];
 return [
  [goal('Gates awakened',gates.length,plan.gates),...(plan.far?[goal('Of those, '+plan.reach+' or more hexes from home',gates.filter(k=>distance(k,home)>=plan.reach).length,plan.far)]:[]),goal('Other worlds explored',new Set((s.expeditions||[]).map(e=>e.world)).size,plan.worlds),goal('Writing',Number(knows('writing')),1)],
  [goal('Cities',s.cities.length,plan.cities),goal('Cities joined by trade routes',linked,plan.linked),goal('Navigation',Number(knows('navigation')),1),goal('Printing',Number(knows('printing')),1),goal('Great Observatory',Number(built('observatory')),1)],
  [goal('Electricity',Number(knows('electricity')),1),goal('Radio',Number(knows('radio')),1),goal('National Power Grid',Number(built('powergrid')),1),goal('Gates restored',restoredGates(s).length,plan.restored)]
 ]
}
export function advanceStage(s,goals){
 const n=stagesDone(s);if(n>=GATE_STAGES.length||!goals[n].every(g=>g.done))return '';
 s.campaign.stages=[...(s.campaign.stages||[]),s.turn];const next=GATE_STAGES[n+1];
 return 'Gateway stage '+(n+1)+' of 3 complete · '+GATE_STAGES[n].name+'.'+(next?' Next: '+next.name+'.':' The circle is whole.')
}
