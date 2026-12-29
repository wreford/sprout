// A fictional response to the real 1816 crop failures. All factions use the
// exact same pure Sprout adjustment, whether human, CPU, forecast or Watch.
export const HARVEST_ART='summer-failed-v99.webp';
export const HARVEST_FACT='Mount Tambora erupted in 1815. The following year, unusual cold and wet weather caused harvest failures and shortages in parts of Europe and North America.';
export const HARVEST_FICTION='Here, Atlas arrives as the towns must choose how to share scarce food. The councils, rules and outcome are fictional, not a reconstruction of real history.';
export const HARVEST_SOURCES=Object.freeze([['NOAA · 1815 eruption and 1816 climate', 'https://www.nesdis.noaa.gov/news/day-history-mount-tambora-explosively-erupts-1815'],['British Library · Mary Shelley’s 1818 Frankenstein','https://www.bl.uk/stories/blogs/posts/spine-tingling-stories-in-the-blood-curdling-british-library']]);
export const HARVEST_CHOICES=Object.freeze({reserve:Object.freeze({id:'reserve',name:'Shared reserves',cost:12,description:'Granaries cancel the entire harvest penalty. Other cities recover 1 food per turn.'}),trade:Object.freeze({id:'trade',name:'Grain exchange',cost:6,description:'Markets recover 1 food; an active Grain compact recovers another 3 food per city. Both can work together.'})});
export const newHarvest=()=>({version:1,ends:13,choice:null,chosenTurn:null});
export function harvestActive(s,turn=s.turn+1){return !!(s.harvestCrisis?.version===1&&turn<=s.harvestCrisis.ends&&!s.landing&&!s.victory)}
const provisions=s=>+!!s.rivals?.some(r=>r.treaty&&!r.war&&!r.defeated&&!r.unavailable&&r.tradeType==='provision');
export function harvestFood(engine,s,c,food,turn=s.turn+1,choice=s.harvestCrisis?.choice){
 if(!harvestActive(s,turn))return food;
 return engine.runPolicy('harvest-food',[food,choice||'none',+c.buildings.includes('granary'),+c.buildings.includes('market'),provisions(s)]);
}
export function harvestStatus(engine,s){
 if(!s.harvestCrisis)return null;
 const active=harvestActive(s),left=active?Math.max(0,s.harvestCrisis.ends-s.turn):0,choice=Object.hasOwn(HARVEST_CHOICES,s.harvestCrisis.choice)?HARVEST_CHOICES[s.harvestCrisis.choice]:null,canChoose=active&&!choice&&!!s.cities.length;
 const recover=(c,k)=>harvestFood(engine,s,c,10,s.turn+1,k)-harvestFood(engine,s,c,10,s.turn+1,'none');
 const options=Object.values(HARVEST_CHOICES).map(q=>({...q,relief:active?s.cities.reduce((n,c)=>n+recover(c,q.id),0):0,affordable:s.gold>=q.cost,ready:canChoose&&s.gold>=q.cost}));
 return {active,left,choice,canChoose,options,provision:!!provisions(s),baseLoss:active?3:0};
}
export function chooseHarvest(engine,s){
 const q=harvestStatus(engine,s);if(!q?.canChoose)return null;
 const ranked=q.options.filter(x=>x.ready).map(x=>({...x,value:engine.runPolicy('harvest-choice-value',[x.relief,q.left,x.cost])})).sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id));
 return ranked[0]?.value>0?{type:'harvest-choice',key:ranked[0].id}:null;
}
export function applyHarvestChoice(engine,s,key){
 const q=harvestStatus(engine,s),choice=q?.options.find(x=>x.id===key);
 if(!choice?.ready)return 'This harvest choice is unavailable.';
 s.gold-=choice.cost;s.harvestCrisis={...s.harvestCrisis,choice:key,chosenTurn:s.turn};return '';
}
