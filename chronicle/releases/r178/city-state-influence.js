// How much each civilization means to an independent city, and which one is its closest friend.
// Influence is worked out from what a civilization has done, never stored: its compact, the
// quests it has met and the buildings of that city's own craft. So there is nothing to click.
// Once a turn, after everyone has moved, each city settles on a closest friend.
// The game model hands in the facts, so this file imports nothing.
//   s.cityStateClosest  [city ids], one list per civilization, only its own
export const CITY_STATE_CRAFTS=Object.freeze({
 merchant:Object.freeze({name:'trade buildings',buildings:['market','mint','harbor','lighthouse']}),
 scholar:Object.freeze({name:'places of learning',buildings:['library','academy','press']}),
 agrarian:Object.freeze({name:'stores and waterworks',buildings:['granary','storehouse','hospice','waterworks']}),
 artisan:Object.freeze({name:'workshops and foundries',buildings:['workshop','foundry','steelworks']})
});
export const CLOSEST_FROM=50;
const LINES=2;
export function cityStateInfluenceRules(G){
 const signed=(r,id)=>(r.cityStatePacts||[]).includes(id),close=(r,id)=>(r.cityStateClosest||[]).includes(id);
 const craft=(r,type)=>r.cities.reduce((n,v)=>n+v.buildings.filter(b=>CITY_STATE_CRAFTS[type].buildings.includes(b)).length,0);
 const facts=(r,c,known=null)=>({quests:(r.cityStateQuests?.[c.id]||[]).filter(q=>q.done&&!q.helped).length,craft:known?known[c.type]??=craft(r,c.type):craft(r,c.type)});
 // For one civilization: the player's own state or one of its rivals. There is no ceiling, so a
 // friend can always be overtaken by building more of what the city cares about.
 function influence(engine,r,c,known=null){
  if(!signed(r,c.id)||!r.cities.length)return 0;const f=facts(r,c,known);
  return engine?.source?.includes('city-state-influence :')?engine.runPolicy('city-state-influence',[f.quests,f.craft]):20+f.quests*30+f.craft*4
 }
 const courts=s=>[s,...s.rivals.filter(r=>!r.defeated&&Array.isArray(r.units))];
 // The one that means most, from 50 on. A tie leaves things as they are; a new tie waits for a clear lead.
 function leader(engine,s,c,crafts){
  const all=[...crafts].map(([r,known])=>({r,n:influence(engine,r,c,known)})),top=Math.max(...all.map(v=>v.n)),best=all.filter(v=>v.n===top);
  if(top<CLOSEST_FROM)return null;return (best.find(v=>close(v.r,c.id))||(best.length===1?best[0]:null))?.r||null
 }
 function settleCityStateFriends(engine,s,log=()=>{}){
  if(!s.cityStates?.length||s.factionName)return;
  const before=new Map(courts(s).map(r=>[r,r.cityStateClosest||[]])),after=new Map(courts(s).map(r=>[r,[]])),seen=new Set(s.explored),crafts=new Map(courts(s).map(r=>[r,{}])),news=[];
  for(const c of s.cityStates){
   const now=leader(engine,s,c,crafts),was=[...before].find(([,ids])=>ids.includes(c.id))?.[0]||null;if(now)after.get(now).push(c.id);
   if(now===was||!seen.has(c.tile))continue;
   if(now===s)news.push(c.name+' now counts you its closest friend. Its gift grows by half.');
   else if(was===s)news.push(c.name+(now?' is now closer to '+(G.known(s,s.rivals.indexOf(now))?now.name:'an empire you have not met')+'.':' no longer has a closest friend.'))
  }
  if(news.length>LINES)log('And '+(news.length-LINES)+' more independent cities changed their closest friend.');for(const l of news.slice(0,LINES).reverse())log(l);
  for(const r of s.rivals)if(!after.has(r)&&r.cityStateClosest)delete r.cityStateClosest;
  for(const [r,ids] of after)if(ids.length||r.cityStateClosest)r.cityStateClosest=ids
 }
 // Everything a screen needs, or null while the city is unknown. A rival the player has not met stays unnamed.
 function cityStateFriendship(engine,s,id){
  const c=(s.cityStates||[]).find(v=>v.id===id);if(!c||!s.explored.includes(c.tile))return null;
  const f=facts(s,c),own=influence(engine,s,c),friend=courts(s).find(r=>close(r,id)),j=friend&&friend!==s?s.rivals.indexOf(friend):-1,met=j>=0&&G.known(s,j),lead=met?influence(engine,friend,c):null;
  // What the city sends each turn to its closest friend, and how much of that is for the friendship.
  const gift=G.gift(engine,s,c,true),plain=G.gift(engine,s,c,false);
  return {influence:own,from:CLOSEST_FROM,gift,extra:gift.map((v,i)=>v-plain[i]),quests:f.quests,craft:f.craft,craftName:CITY_STATE_CRAFTS[c.type].name,closest:friend===s?'you':j<0?null:met?friend.name:'unknown',...(met?{rival:j,lead,behind:Math.max(0,lead-own+1)}:{})}
 }
 return {cityStateFriendship,settleCityStateFriends}
}
