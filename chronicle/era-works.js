// What era works add, and when they may be built. Pure: every fact is read from the
// snapshot it is given, so players, rivals, Watch and forecasts all agree.
import {ERA_TECHS,ERA_WORKS,EXPANDED_WORK_TECHS,EXPANDED_WORKS,ALL_ERA_WORKS} from './era-content.js?v=99-harvest';
export {ERA_TECHS,ERA_WORKS,EXPANDED_WORK_TECHS,EXPANDED_WORKS,ALL_ERA_WORKS};
const YIELDS=['food','prod','gold','science'],SCHOOLS=['library','academy','press','lenshouse'];
const NATIONAL=Object.keys(ERA_WORKS).filter(k=>ERA_WORKS[k].nation),wet=t=>t.terrain==='water'||t.terrain==='mountain';
export const eraCategories=list=>Object.fromEntries((Array.isArray(list)?list.map(t=>[t.id,t]):Object.entries(list)).map(([k,v])=>[k,v.category]));
export const ERA_INSIGHTS=Object.freeze(Object.fromEntries([...ERA_TECHS,...EXPANDED_WORK_TECHS].map(t=>[t.id,t.spark[2]])));
export const ERA_EVIDENCE=Object.freeze(Object.fromEntries([...ERA_TECHS,...EXPANDED_WORK_TECHS].map(t=>[t.id,t.spark[3]])));
// The counts a work or a spark can be measured by, for one city.
// `at` holds what the caller already knows: near, own, links, military.
export const ERA_COUNTS=Object.freeze({
 open:(s,map,c,at)=>at.near.filter(k=>at.own[k]===0&&!wet(map[k])&&!s.improvements[k]).length,
 lands:(s,map,c,at)=>new Set(at.near.map(k=>map[k].terrain)).size,
 heights:(s,map,c,at)=>at.near.filter(k=>map[k].terrain==='hill'||map[k].terrain==='mountain').length,
 larder:(s,map,c,at)=>at.near.filter(k=>at.own[k]===0&&(map[k].resource==='grain'||map[k].resource==='fish')).length,
 shops:s=>s.cities.filter(q=>q.buildings.includes('workshop')).length,
 farms:(s,map,c,at)=>at.near.filter(k=>at.own[k]===0&&s.improvements[k]==='farm').length,
 shore:(s,map,c,at)=>at.near.filter(k=>map[k].terrain==='water').length,
 links:(s,map,c,at)=>at.links,
 remote:(s,map,c,at)=>at.links?0:1,
 peace:s=>s.rivals.some(r=>r.war&&!r.defeated)?0:1,
 treaties:s=>s.rivals.filter(r=>r.treaty&&!r.war&&!r.defeated&&!r.unavailable).length,
 worlds:s=>new Set((s.expeditions||[]).map(e=>e.world)).size,
 learning:(s,map,c)=>SCHOOLS.filter(k=>c.buildings.includes(k)).length,
 guard:(s,map,c,at)=>s.units.some(u=>u.tile===c.tile&&u.type!=='traveler'&&at.military(u))?1:0,
 people:(s,map,c)=>c.pop,
 tables:(s,map,c)=>Math.floor(c.pop/3),
 cities:s=>s.cities.length,
 groves:(s,map,c,at)=>at.near.filter(k=>at.own[k]===0&&['grass','forest'].includes(map[k].terrain)&&!s.improvements[k]).length,
 claylands:(s,map,c,at)=>at.near.filter(k=>at.own[k]===0&&['hill','desert'].includes(map[k].terrain)).length,
 developed:(s,map,c,at)=>at.near.filter(k=>at.own[k]===0&&!!s.improvements[k]).length,
 households:(s,map,c)=>Math.floor(c.pop/2),
 worksites:(s,map,c)=>['workshop','foundry','steelworks'].filter(k=>c.buildings.includes(k)).length,
 wilds:(s,map,c,at)=>at.near.filter(k=>at.own[k]===0&&['forest','hill','mountain'].includes(map[k].terrain)&&!s.improvements[k]).length
});
export function eraWorksYield(engine,s,map,c,at){
 const add=[0,0,0,0];
 const give=k=>{for(const [y,base,each,count,most] of ALL_ERA_WORKS[k].gives)add[YIELDS.indexOf(y)]+=engine.runPolicy('works-yield',[base,each,ERA_COUNTS[count](s,map,c,at),most])};
 for(const k of c.buildings)if(Object.hasOwn(ALL_ERA_WORKS,k)&&!ALL_ERA_WORKS[k].nation&&(!ALL_ERA_WORKS[k].expandedWorks||s.expandedWorks===1))give(k);
 for(const k of NATIONAL)if(s.cities.some(q=>q.buildings.includes(k)))give(k);
 return add
}
export const hasEraWorks=(s,c)=>c.buildings.some(k=>Object.hasOwn(ALL_ERA_WORKS,k)&&(!ALL_ERA_WORKS[k].expandedWorks||s.expandedWorks===1))||NATIONAL.some(k=>s.cities.some(q=>q.buildings.includes(k)));
// What a remembered yield must also know: whether the works that watch for a soldier have one.
export const eraWorksKey=(s,c,military)=>c.buildings.some(k=>ERA_WORKS[k]?.gives.some(q=>q[3]==='guard'))?ERA_COUNTS.guard(s,null,c,{military}):0;
// Would the work add anything here today? Rulers don't build one that wouldn't.
export const eraWorkPays=(s,map,c,key,at)=>!Object.hasOwn(ALL_ERA_WORKS,key)||(!ALL_ERA_WORKS[key].expandedWorks||s.expandedWorks===1)&&(!!ALL_ERA_WORKS[key].once||ALL_ERA_WORKS[key].gives.some(([,base,each,count])=>base>0||each>0&&ERA_COUNTS[count](s,map,c,at)>0));
// Why a work can't be started here, or '' when its own terms are met. `planned` counts
// what the city has already lined up as if it stood.
export function eraWorkBlock(s,c,key,planned=false){
 const p=Object.hasOwn(ALL_ERA_WORKS,key)?ALL_ERA_WORKS[key]:null;if(!p)return '';
 if(p.expandedWorks&&s.expandedWorks!==1)return 'Available on your next jump';
 const lined=q=>[q.project,...(Array.isArray(q.queue)?q.queue:[])];
 if(p.people&&c.pop<p.people)return 'Requires population '+p.people;
 if(p.group){
  const conflicts=k=>k!==key&&ERA_WORKS[k]?.group===p.group,built=c.buildings.find(conflicts);
  if(built)return 'This city is already a '+ERA_WORKS[built].name;
  if(planned){
   if(conflicts(c.project))return ERA_WORKS[c.project].name+' under construction';
   const queued=(Array.isArray(c.queue)?c.queue:[]).find(conflicts);if(queued)return ERA_WORKS[queued].name+' queued';
  }
 }
 if((p.nation||p.single)&&s.cities.some(q=>q.buildings.includes(key)||q.id!==c.id&&lined(q).includes(key)))return 'Your nation has one already';
 return ''
}
// Discoveries this turn's facts inspire: [tech, city tile] pairs.
export function eraSparks(s,map,known,at){
 const out=[];
 for(const t of s.expandedWorks===1?[...ERA_TECHS,...EXPANDED_WORK_TECHS]:ERA_TECHS){
  if(t.expandedWorks&&[t.req,t.also].filter(Boolean).some(id=>!s.techs.includes(id)))continue;
  const [count,need]=t.spark;if(known(t.id))continue;
  const c=s.cities.find(q=>ERA_COUNTS[count](s,map,q,at(q))>=need);if(c)out.push([t.id,c.tile])
 }
 return out
}
