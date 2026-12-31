// A tall-city location contract. The sole landing settler is normal. The
// shared rules disallow more cities, settlers and offensive city sieges;
// rivals retain their ordinary rules. No special currency, pace or bonuses.
export const SINGLE_CITY_RULE='one-city-v1',SINGLE_CITY_POP=5;
export const SINGLE_CITY_BUILDINGS=Object.freeze(['granary','market','library']);
export const SINGLE_CITY_BRIEF='One-City Republic: one city only; no extra Settlers or city conquests. Grow to 5 population, build Granary, Market and Library, sign peaceful treaties.';
export const singleCityEnabled=s=>s?.singleCity===1&&!s.factionName;
export const singleCityRoute=(route,rivals=2)=>({...route,special:SINGLE_CITY_RULE,goals:{cities:1,population:SINGLE_CITY_POP,core:SINGLE_CITY_BUILDINGS.length,pacts:Math.max(1,Math.min(2,rivals))}});
export const singleCityRecruitType=(s,type)=>singleCityEnabled(s)&&type==='settler'?'builder':type;
export function singleCityFindChoice(s,choice){
 if(!singleCityEnabled(s)||choice?.recruit!=='settler')return choice;
 return {...choice,name:'Welcome the builders',text:'In this one-city world, a Builder joins the capital instead of a Settler. Supplies stay the same.',recruit:'builder'}
}
const integer=n=>Number.isSafeInteger(n)&&n>=1;
const turnValid=(s,q,r)=>integer(q.started)&&integer(r?.turn)&&r.turn>=q.started&&r.turn<=s.turn;
const activeTreaties=s=>(s.rivals||[]).filter(r=>r.treaty&&!r.war&&!r.defeated);
const partnerId=r=>r.leaderId||r.name;
const pactTarget=s=>Math.max(1,Math.min(2,s.rivals?.length||1));
function trial(s){const q=s?.singleCityTrial;return singleCityEnabled(s)&&q?.version===1&&integer(q.home)&&Number.isSafeInteger(q.tile)&&integer(q.started)&&[1,2].includes(q.pacts)?q:null}
function actualCore(s,q){
 const c=q&&s.cities?.length===1&&s.cities[0].id===q.home&&s.cities[0].tile===q.tile?s.cities[0]:null;
 const buildings=c?SINGLE_CITY_BUILDINGS.filter(k=>c.buildings.includes(k)):[];
 return {city:c||null,pop:c?.pop||0,buildings,core:!!c&&c.pop>=SINGLE_CITY_POP&&buildings.length===SINGLE_CITY_BUILDINGS.length};
}
export function initializeSingleCity(s,city){
 if(!singleCityEnabled(s)||s.singleCityTrial||!city)return false;
 s.singleCityTrial={version:1,home:city.id,tile:city.tile,started:s.turn,pacts:pactTarget(s)};return true
}
export function singleCityCoreReceipt(s){
 const q=trial(s),r=q?.core;return q&&r?.home===q.home&&turnValid(s,q,r)&&integer(r.population)&&r.population>=SINGLE_CITY_POP&&Array.isArray(r.buildings)&&SINGLE_CITY_BUILDINGS.every(k=>r.buildings.includes(k))?r:null
}
export function singleCityCompletionReceipt(s){
 const q=trial(s),core=singleCityCoreReceipt(s),r=q?.completed;return core&&r?.home===q.home&&turnValid(s,q,r)&&r.turn>=core.turn&&Array.isArray(r.partners)&&new Set(r.partners.filter(x=>typeof x==='string'&&x)).size>=q.pacts?r:null
}
export function updateSingleCity(s,log){
 const q=trial(s);if(!q)return;
 const f=actualCore(s,q),alive=s.units?.some(u=>u.type==='traveler'&&(u.hp??100)>0);
 if(!f.city||!alive||s.victory?.startsWith('Defeat'))return;
 if(f.core&&!singleCityCoreReceipt(s)){q.core={turn:s.turn,home:q.home,population:f.pop,buildings:[...f.buildings]};log('One-City Republic · civic core completed · +1 travel mark earned.')}
 const partners=[...new Set(activeTreaties(s).map(partnerId).filter(Boolean))];
 if(f.core&&partners.length>=q.pacts&&!singleCityCompletionReceipt(s)){q.completed={turn:s.turn,home:q.home,partners};log('One-City Republic complete · +1 further travel mark earned. Travel onward to bank your legacy.')}
}
export function singleCityMarks(s){
 return [...(singleCityCoreReceipt(s)?['project:single-city-core']:[]),...(singleCityCompletionReceipt(s)?['project:single-city-republic']:[])]
}
export function singleCityStatus(s){
 if(!singleCityEnabled(s))return null;
 const q=trial(s),f=actualCore(s,q),pacts=activeTreaties(s).length,need=q?.pacts??pactTarget(s),city=!!f.city,alive=s.units?.some(u=>u.type==='traveler'&&(u.hp??100)>0),complete=!!(city&&alive&&f.core&&pacts>=need&&singleCityCompletionReceipt(s));
 const titles={granary:'Granary',market:'Market',library:'Library'},missing=SINGLE_CITY_BUILDINGS.filter(k=>!f.buildings.includes(k)).map(k=>titles[k]);
 const goals=[{key:'cities',label:'Keep your original city',value:Number(city),target:1,done:city,note:'No extra Settlers or city conquests.'},
  {key:'population',label:'Grow the capital',value:Math.min(f.pop,SINGLE_CITY_POP),target:SINGLE_CITY_POP,done:f.pop>=SINGLE_CITY_POP},
  {key:'core',label:'Build the civic core',value:f.buildings.length,target:SINGLE_CITY_BUILDINGS.length,done:f.buildings.length===SINGLE_CITY_BUILDINGS.length,note:missing.length?'Still needs '+missing.join(', ')+'.':'Granary, Market and Library ready.'},
  {key:'pacts',label:'Active peaceful treaties',value:Math.min(pacts,need),target:need,done:pacts>=need}];
 const hint=s.landing?'One city only · Found a city':complete?'One-City Republic complete':!city?'Original city lost':missing.length?'One city · '+f.buildings.length+'/3 core buildings':f.pop<SINGLE_CITY_POP?'One city · '+f.pop+'/'+SINGLE_CITY_POP+' population':pacts<need?'One city · '+pacts+'/'+need+' treaties':'One-City Republic';
 return {goals,complete,hint,marks:singleCityMarks(s).length,city:f.city?.id??null,pacts:need}
}
