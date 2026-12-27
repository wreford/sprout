// Shared strategy ranking for human automation, simulation and rival rulers.
// Candidate legality belongs to the actual model. The strategy only ranks it.
export const FOCUS=Object.freeze({
 military:{military:18,growth:2,industry:9,science:3,expansion:1,commerce:0,wonders:1},
 balanced:{growth:3,industry:3,science:3,expansion:3,commerce:3,wonders:3},
 growth:{growth:12,industry:3,science:1,expansion:4,commerce:1,wonders:2},
 industry:{growth:2,industry:14,science:4,expansion:2,commerce:4,wonders:6},
 science:{growth:2,industry:2,science:14,expansion:1,commerce:1,wonders:7},
 expansion:{growth:4,industry:3,science:2,expansion:15,commerce:1,wonders:2},
 commerce:{growth:8,industry:4,science:2,expansion:1,commerce:14,wonders:2},
 wonders:{growth:1,industry:7,science:7,expansion:2,commerce:1,wonders:15}
})
export const FOCUS_LABELS={balanced:'Balanced',growth:'Population',industry:'Industry',science:'Science',expansion:'Expansion',commerce:'Trade',wonders:'Megaprojects',military:'Defense & warfare'}
export function rankOrders(choices,focus='balanced'){
 const weights=FOCUS[focus]||FOCUS.balanced
 return [...choices].sort((a,b)=>(b.priority+(weights[b.category]||0))-(a.priority+(weights[a.category]||0))||String(a.key).localeCompare(String(b.key)))
}
export const chooseOrder=(choices,focus)=>rankOrders(choices,focus)[0]||null
const techCategory={irrigation:'growth',masonry:'industry',sailing:'expansion',currency:'commerce',writing:'science',architecture:'wonders',navigation:'commerce',astronomy:'wonders',steam:'industry',electricity:'industry'}
const projectCategory={warrior:'military',archer:'military',cavalry:'military',scout:'expansion',settler:'expansion',builder:'industry',envoy:'commerce',granary:'growth',workshop:'industry',market:'commerce',library:'science',monument:'expansion',canal:'growth',greatlibrary:'science',aqueduct:'growth',railway:'industry',powergrid:'industry',observatory:'wonders',celestial:'wonders'}
export function researchChoices(technologies){
 return technologies.map(t=>({key:t.id,category:techCategory[t.id]||'science',priority:20-t.tier*2+(t.id==='irrigation'||t.id==='masonry'?3:0),order:{type:'research',tech:t.id}}))
}
export function productionChoices(s,city,projects,{train=false,trainMilitary=false}={}){
 const units=s.units,cityCount=s.cities.length,planned=key=>s.cities.filter(c=>c.project===key).length+units.filter(u=>u.type===key).length;
 return projects.flatMap(([key,p])=>{
   if(p.type==='unit'&&!train)return []
   const military=['warrior','archer','cavalry'].includes(key),war=s.rivals.some(r=>r.war),strength=['warrior','archer','cavalry'].reduce((n,k)=>n+planned(k),0)
   if(military&&(!trainMilitary||strength>=cityCount*(war?3:1)))return [];
   let priority=p.type==='megaproject'?22:p.type==='building'?20:7;
   if(military)priority+=war?28:13;
   if(key==='granary'&&city.pop<5)priority+=6;
   if(key==='workshop')priority+=3;
   if(key==='settler'){if(cityCount+planned('settler')>=5)return [];priority+=cityCount+planned('settler')<3?16:6}
   if(key==='builder'){if(planned('builder')>=Math.max(2,cityCount))return [];priority+=planned('builder')===0?12:4}
   if(key==='scout'&&planned('scout')>=2)return [];
   if(key==='envoy'&&(planned('envoy')>=1||s.rivals.every(r=>r.treaty||r.unavailable)))return [];
   return [{key,category:projectCategory[key]||'industry',priority,order:{type:'project',city:city.id,project:key}}]
 })
}
