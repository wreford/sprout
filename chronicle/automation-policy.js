import {pacedCost} from './pace.js?v=92-culture';
import {sizeOf} from './world-geometry.js?v=92-culture';
import {ARMS,ALL_ARM_KEYS,ARM_TECHS,EXPANDED_ARM_TECHS} from './military.js?v=92-culture';
import {ERA_TECHS,EXPANDED_WORK_TECHS,ALL_ERA_WORKS,eraCategories} from './era-works.js?v=99-harvest';
// Host enumerates legal orders; Sprout owns all strategy priorities. This
// single path is used for the player, advisors, governors and rivals.
export const FOCUS_LABELS={balanced:'Balanced',growth:'Population',industry:'Industry',science:'Science',expansion:'Expansion',commerce:'Trade',wonders:'Megaprojects',military:'Defense & warfare'}
export function rankOrders(engine,choices,focus='balanced'){
 return choices.map(c=>({c,score:engine.runPolicy('strategy-priority',[focus,c.category,c.priority])})).sort((a,b)=>b.score-a.score||String(a.c.key).localeCompare(String(b.c.key))).map(q=>q.c)
}
export const chooseOrder=(engine,choices,focus)=>rankOrders(engine,choices,focus)[0]||null
const techCategory={'paved-roads':'commerce',irrigation:'growth',masonry:'industry',sailing:'expansion',currency:'commerce',writing:'science',architecture:'wonders',navigation:'commerce',astronomy:'wonders',metallurgy:'industry',printing:'science',sanitation:'growth',steam:'industry',electricity:'industry',pottery:'growth',mathematics:'science',medicine:'growth',banking:'commerce',steel:'industry',radio:'science',...Object.fromEntries([...ARM_TECHS,...EXPANDED_ARM_TECHS].map(t=>[t.id,'military'])),...eraCategories([...ERA_TECHS,...EXPANDED_WORK_TECHS])}
const projectCategory={warrior:'military',archer:'military',cavalry:'military',scout:'expansion',settler:'expansion',builder:'industry',granary:'growth',workshop:'industry',market:'commerce',harbor:'commerce',lighthouse:'commerce',library:'science',foundry:'industry',press:'science',waterworks:'growth',archive:'wonders',storehouse:'growth',academy:'science',hospice:'growth',steelworks:'industry',mint:'commerce',broadcast:'science',monument:'expansion',gardens:'growth',pyramid:'industry',canal:'growth',greatlibrary:'science',aqueduct:'growth',railway:'industry',powergrid:'industry',observatory:'wonders',celestial:'wonders',...Object.fromEntries(ALL_ARM_KEYS.map(k=>[k,'military'])),...eraCategories(ALL_ERA_WORKS)}
export function researchChoices(engine,technologies){
 return technologies.map(t=>({key:t.id,category:techCategory[t.id]||'science',priority:engine.runPolicy('research-priority',[t.tier,t.id==='irrigation'||t.id==='masonry']),order:{type:'research',tech:t.id}}))
}
export function productionChoices(engine,s,city,projects,{train=false,trainMilitary=false,militaryAdvice=undefined,careNeed=null,passNeed=null}={}){
 const cityCount=s.cities.length,counts=new Map(),militaryTypes=['warrior','archer','cavalry',...ALL_ARM_KEYS];
 for(const k of [...s.cities.flatMap(c=>[c.project,...(c.queue||[])]),...s.units.map(u=>u.type)])if(k)counts.set(k,(counts.get(k)||0)+1);
 const planned=k=>counts.get(k)||0,war=s.rivals.some(r=>r.war),strength=militaryTypes.reduce((n,k)=>n+planned(k),0);
 return projects.flatMap(([key,p])=>{
   if(p.type==='program'||p.type==='unit'&&!train)return [];
   if(p.fieldCare){if(!careNeed||planned(key)>0)return [];const priority=engine.runPolicy('field-care-priority',[careNeed.count,careNeed.missing]);return [{key,category:'growth',priority,careValue:priority,order:{type:'project',city:city.id,project:key}}]}
   if(p.mountainPass){if(!passNeed?.links)return [];return [{key,category:'commerce',priority:engine.runPolicy('mountain-pass-priority',passNeed.links),order:{type:'project',city:city.id,project:key}}]}
   // The manual chooser may explicitly assess a particular city's coverage.
   // Existing CPU, Watch, governor and saved automation callers keep the same
   // empire-wide recruitment cap when this optional advice fact is absent.
   if(militaryTypes.includes(key)&&(!trainMilitary||(militaryAdvice===undefined?strength>=cityCount*Math.max(war?3:1,{drill:5,watch:2}[s.vows?.now?.kind]||0):!militaryAdvice)))return [];
   // Bigger worlds have room for more cities before a ruler settles down.
   if(key==='settler'&&(cityCount>=sizeOf(s).cityGoal||planned('settler')>0))return [];
   if(key==='builder'&&planned('builder')>=Math.max(2,cityCount))return [];
   if(key==='scout'&&planned('scout')>=2)return [];
   const a=ARMS[key],matching=a?ALL_ARM_KEYS.filter(k=>ARMS[k].role===a.role).reduce((n,k)=>n+planned(k),0):0;
   const priority=a?engine.runPolicy('military-plan',[key,war,a.attack,a.defense,a.range,pacedCost(engine,s,a.cost,'production'),matching]):engine.runPolicy('production-priority',[p.type,key,war,city.pop,cityCount,planned('settler'),planned('builder')]);
   return [{key,category:projectCategory[key]||'industry',priority,order:{type:'project',city:city.id,project:key}}]
 })
}
