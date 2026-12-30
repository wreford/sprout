// What an independent city does for a civilization that has met its quests: one favour after
// the first, and one more, usually bigger, after the second. Each says exactly what it will do
// before it is asked for. Nothing repeats, expires or costs anything.
// The game model hands in the facts and the few hands-on helpers, so this file imports nothing.
//   s.cityStateFavours  {[city id]:[{turn,said,choice?}]}, one record per civilization
// Sizes: discoveries inspired, percent of the work left, cohesion, population, the defender's
// experience, or hexes charted. Editable as city-state-favour in game.sp; these are the same.
const SIZES={merchant:[1,1],harbour:[12,20],scholar:[1,2],gate:[1,1],field:[2,3],wild:[10,14],artisan:[35,60],guard:[6,10],stage:[20,30]};
const many=(n,one,more=one+'s')=>n+' '+(n===1?one:more),no=why=>({ready:false,detail:why});
export function cityStateFavourRules(G){
 const fresh=(s,tiles)=>{const seen=new Set(s.explored);return tiles.filter(k=>!seen.has(k))};
 // The water a ship from this city reaches, with its shores.
 function waters(s,map,c,reach){
  const {adjacent,around}=G.geometryOf(s),far=new Map(),queue=[];for(const k of around(c.tile,3))if(map[k].terrain==='water'){far.set(k,0);queue.push(k)}
  for(let i=0;i<queue.length;i++)if(far.get(queue[i])<reach)for(const n of adjacent(queue[i]))if(map[n].terrain==='water'&&!far.has(n)){far.set(n,far.get(queue[i])+1);queue.push(n)}
  return [...new Set(queue.flatMap(k=>[k,...adjacent(k)]))]
 }
 // Land or sea as good as known: the city sends stores instead, so the favour is never empty.
 const charts=(s,c,size,tiles,label,sent,part)=>{
  const open=fresh(s,tiles),home=s.cities[0];
  if(open.length<size)return [{label:'Ask for part of their stores',ready:true,detail:'+'+size*2+' food in '+home.name+' and +'+size+' '+part+' · you know these parts already',run:d=>{d.cities[0].food+=size*2;d[part]+=size;return 'opens its stores: +'+size*2+' food, +'+size+' '+part}}];
  return [{label,ready:true,detail:'Charts '+many(open.length,'new hex','new hexes'),run:d=>{G.chart(d,open);return sent+': '+many(open.length,'new hex','new hexes')+' charted'}}]
 };
 // Each gives the ways to ask: {choice?,label,detail,ready,run(draft)}. run returns the words for the log.
 const FAVOURS={
  scholar(engine,s,map,c,size){
   const open=(G.techCatalog?.(s)||G.TECHS).filter(t=>G.availableTech(s,t)&&!s.researchInsights?.[t.id]).sort((a,b)=>(b.id===s.research)-(a.id===s.research)||a.tier-b.tier),trial={...s},taught=[];
   for(const t of open){if(taught.length>=size)break;if(G.teach(engine,trial,t.id,c))taught.push(t)}
   return [{label:'Ask them to teach you',...(taught.length?{ready:true,detail:'Inspires '+taught.map(t=>t.name+' ('+(trial.researchInsights[t.id].quotedSaving??trial.researchInsights[t.id].saving)+' science saved)').join(' and '),run:d=>{for(const t of taught)G.teach(engine,d,t.id,c);return 'teaches you '+taught.map(t=>t.name).join(' and ')}}:no('Nothing you can study next is new to them'))}]
  },
  merchant(engine,s){
   const seen=new Set(s.explored),kind=G.treatyChoice(s.focus),name=G.TREATY_TYPES[kind].name,pick=s.rivals.map((r,i)=>({r,i})).filter(({r})=>!r.unavailable&&!r.treaty&&!r.war&&!r.defeated&&r.cities.some(v=>seen.has(v.tile))).sort((a,b)=>b.r.cities.length-a.r.cities.length||a.i-b.i)[0];
   return [{label:'Ask them to arrange a treaty',...(pick&&!s.factionName?{ready:true,detail:name+' with '+pick.r.name+' · no gold',run:d=>{G.sign(d,pick.i,kind);return 'brings '+pick.r.name+' to the table: '+name.toLowerCase()+' signed'}}:no('No empire you have found is free to sign'))}]
  },
  harbour:(engine,s,map,c,size)=>charts(s,c,size,waters(s,map,c,size),'Ask for their sea charts','shares its sea charts','gold'),
  wild:(engine,s,map,c,size)=>charts(s,c,size,G.geometryOf(s).around(c.tile,size),'Ask for guides','sends guides','science'),
  artisan(engine,s,map,c,size){
   const work=s.cities.filter(v=>v.project&&G.PROJECTS[v.project]).map(v=>({v,left:Math.max(0,G.projectCost(engine,s,v.project)-v.production)})).filter(w=>w.left>0).sort((a,b)=>b.left-a.left||a.v.id-b.v.id)[0],gift=work?Math.max(1,Math.ceil(work.left*size/100)):0;
   return [{label:'Ask for their masters',...(work?{ready:true,detail:'+'+gift+' production on '+G.PROJECTS[work.v.project].name+' in '+work.v.name+', of '+work.left+' still to do',run:d=>{d.cities.find(v=>v.id===work.v.id).production+=gift;return 'sends masters to '+work.v.name+': +'+gift+' production'}}:no('Your cities have no work under way'))}]
  },
  stage(engine,s,map,c,size){
   const now=G.society(s).cohesion,next=Math.min(100,now+size);
   return [{label:'Ask for a festival',...(next>now?{ready:true,detail:'Unity rises from '+now+' to '+next+(now<85&&next>=85?(s.unityRules===1?' · +1 food, +1 production'+(s.culture?', +1 culture':'')+' per city':' · +1 production in every city from 85'):now<=35&&next>35?' · food penalty removed':''),run:d=>{d.society={...G.society(d),cohesion:next};return 'holds a festival in your cities: cohesion '+next}}:no('Your people could not be closer'))}]
  },
  field(engine,s,map,c,size){
   const v=[...s.cities].sort((a,b)=>a.pop-b.pop||a.id-b.id)[0];return [{label:'Invite their families to settle',ready:true,detail:'+'+size+' population in '+v.name,run:d=>{d.cities.find(x=>x.id===v.id).pop+=size;return 'sends families to '+v.name+': +'+size+' population'}}]
  },
  guard(engine,s,map,c,size){
   const home=s.cities[0],type=Object.keys(G.MILITARY).filter(k=>G.PROJECTS[k]?.type==='unit'&&G.availableProject(s,home,k,map)).sort((a,b)=>G.MILITARY[b].defense-G.MILITARY[a].defense||G.PROJECTS[a].cost-G.PROJECTS[b].cost)[0],rank=G.veteranName({type,xp:size}),name=G.PROJECTS[type].name.toLowerCase();
   return [{label:'Ask for a defender',ready:true,detail:rank+' '+name+' joins you in '+home.name,run:d=>{G.recruit(d,type).xp=size;return 'sends '+(/^[AEIOU]/.test(rank)?'an ':'a ')+rank.toLowerCase()+' '+name+' to '+home.name}}]
  },
  // The one favour that is a choice. Neither spends a relic charge, and the second favour may be the other.
  gate(engine,s,map,c){
   const {around,distance}=G.geometryOf(s),hero=s.units.some(u=>u.type==='traveler'),woken=new Set(s.attunedGates||[]),door=around(c.tile,3).filter(k=>map[k].site&&!woken.has(k)).sort((a,b)=>distance(a,c.tile)-distance(b,c.tile)||a-b)[0],asked=new Set((s.cityStateFavours?.[c.id]||[]).map(f=>f.choice));
   return [
    {choice:'open',label:'Ask them to open their doorway',...(asked.has('open')?no('They have opened it'):door===undefined?no('The doorway near them is already awake'):{ready:true,detail:'It awakens without Atlas and without a relic charge',run:d=>{G.awaken(d,door);return 'opens the doorway it was built to guard'}})},
    {choice:'keep',label:'Ask what they are guarding',...(asked.has('keep')?no('They have told you'):!hero?no('Only Atlas would understand the answer'):{ready:true,detail:(door!==undefined?'The doorway stays theirs · a page':'A page')+' for Atlas’s notes, and her relics are full again',run:d=>{G.refillRelics(d);return 'shows Atlas what it has been guarding'}})}
   ]
  }
 };
 const known=(s,id)=>(s.cityStates||[]).find(c=>c.id===id&&s.explored.includes(c.tile));
 function read(engine,s,map,id){
  const c=known(s,id);if(!c||!s.cities.length||!(s.cityStatePacts||[]).includes(id))return null;
  const used=(s.cityStateFavours?.[id]||[]).length,met=(s.cityStateQuests?.[id]||[]).filter(q=>q.done).length,left=Math.max(0,Math.min(2,met)-used),kind=G.cityStateSpecialty(s,map,c);if(used>=2)return {c,left:0,used,options:[]};
  const size=engine?.source?.includes('city-state-favour :')?engine.runPolicy('city-state-favour',[kind,used+1]):SIZES[kind][used];
  return {c,left,used,options:FAVOURS[kind](engine,s,map,c,size).map(o=>({...o,ready:o.ready&&left>0}))}
 }
 // Everything a screen needs: how many favours are owed and the ways to ask. Null before the compact.
 function cityStateFavour(engine,s,map,id){const v=read(engine,s,map,id);return v&&{owed:v.left,used:v.used,given:(s.cityStateFavours?.[id]||[]).map(f=>({turn:f.turn,...(f.said?{said:f.said}:{}),...(f.choice?{choice:f.choice}:{})})),options:v.options.map(({choice,label,detail,ready})=>({...(choice?{choice}:{}),label,detail,ready}))}}
 // The order, on a draft. Returns an error, or nothing.
 function askCityStateFavour(engine,s,map,action,log){
  const v=read(engine,s,map,action.id);if(!v)return 'Sign a compact with this city first';
  if(!v.left)return v.used>1?v.c.name+' has done all it can for you':'Meet '+(v.used?'their second request':'a request of theirs')+' first';
  const pick=v.options.find(o=>o.choice===action.choice);if(!pick)return 'Choose what to ask of '+v.c.name;if(!pick.ready)return pick.detail;
  const settle=G.helpQuests(s,map,v.c),words=pick.run(s);settle();
  s.cityStateFavours={...(s.cityStateFavours||{}),[v.c.id]:[...(s.cityStateFavours?.[v.c.id]||[]),{turn:s.turn,said:words,...(pick.choice?{choice:pick.choice}:{})}]};
  log(v.c.name+' '+words+'.');return ''
 }
 // For standing delegation and Watch: the first favour that is owed and useful now. The
 // gatekeepers' choice belongs to the story, so it always waits for a person.
 function cityStateFavourOrder(engine,s,map){
  if(!s.cityStateQuests||s.victory)return null;
  for(const c of s.cityStates||[]){
   const met=(s.cityStateQuests[c.id]||[]).filter(q=>q.done).length;if(met<=(s.cityStateFavours?.[c.id]||[]).length)continue;
   const o=read(engine,s,map,c.id)?.options.find(o=>o.ready&&!o.choice);if(o)return {type:'city-state-favour',id:c.id}
  }
  return null
 }
 // What Atlas has asked of the gatekeepers in this world, for the saga: 'open', 'keep', 'both' or null.
 function gatekeepersWord(s){const said=new Set(Object.values(s.cityStateFavours||{}).flat().map(f=>f.choice).filter(Boolean));return said.size>1?'both':[...said][0]||null}
 return {cityStateFavour,askCityStateFavour,cityStateFavourOrder,gatekeepersWord}
}
