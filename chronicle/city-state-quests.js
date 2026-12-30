// What an independent city asks of a civilization that has signed its friendship compact.
// Two quests per city, one after the other, each met once by ordinary play. Nothing expires,
// nothing has to be tapped, and the thanks arrive by themselves the moment a quest is met.
// The game model hands in the few facts it needs, so this file imports nothing.
//   s.cityStateQuests  {[city id]:[{type,key?,from,need,done?,paid?,helped?}]}, one record per civilization
// A type of city has two or three specialties. Later cities of the same type take the next one.
export const CITY_STATE_SPECIALTIES=Object.freeze({
 merchant:Object.freeze({name:'Caravan city',quests:[['pact'],['learn','currency'],['build','mint'],['learn','banking']]}),
 harbour:Object.freeze({name:'Harbour city',near:'water',quests:[['build','harbor'],['learn','navigation'],['explore'],['learn','sailing']]}),
 scholar:Object.freeze({name:'City of scholars',quests:[['learn','mathematics'],['explore'],['build','academy'],['learn','printing']]}),
 gate:Object.freeze({name:'Gatekeeper city',near:'site',quests:[['gate'],['learn','astronomy'],['explore'],['learn','architecture']]}),
 field:Object.freeze({name:'City of growers',quests:[['improve','farm',3],['grow',4],['learn','pottery'],['build','storehouse']]}),
 wild:Object.freeze({name:'City of naturalists',quests:[['explore'],['improve','timber',2],['learn','medicine'],['learn','irrigation']]}),
 artisan:Object.freeze({name:'City of artisans',quests:[['improve','mine',2],['learn','metallurgy'],['build','foundry'],['build','steelworks']]}),
 guard:Object.freeze({name:'Warden city',quests:[['train',2],['learn','bronze'],['explore'],['learn','iron']]}),
 stage:Object.freeze({name:'City of storytellers',quests:[['build','monument'],['grow',4],['wonder'],['learn','writing']]})
});
const OF_TYPE=Object.freeze({merchant:['merchant','harbour'],scholar:['scholar','gate'],agrarian:['field','wild'],artisan:['artisan','guard','stage']});
// For a late friend who has done all a city would ask: still two, and still things to do.
const ALWAYS=[['grow',5],['train',3],['improve','farm',3],['improve','mine',2],['explore']];
const NEARBY=5,CHART=15,LEAST=6,THANKS=8,LINES=3;
// Orders that can meet a quest at once. A finished turn looks at all of them.
const TOUCHES={'buy-buildings':['build'],improve:['improve'],trade:['pact'],'attune-gate':['gate','explore'],move:['explore'],settle:['explore','grow'],gadget:['explore'],expedition:['explore','train'],attack:['build','grow','wonder'],'opening-find':['train'],'city-state-pact':[],'city-state-favour':['pact','gate','explore','grow','train']};
const places=s=>Array.isArray(s.cityStates)?s.cityStates:[],signed=(s,id)=>(s.cityStatePacts||[]).includes(id);
export function cityStateQuestRules(G){
 const built=(s,key)=>s.cities.some(c=>c.buildings.includes(key)),wonders=s=>s.cities.reduce((n,c)=>n+c.buildings.filter(b=>G.PROJECTS[b]?.type==='megaproject').length,0);
 const measure={
  build:(s,map,c,q)=>+built(s,q.key),learn:(s,map,c,q)=>+s.techs.includes(q.key),
  improve:(s,map,c,q)=>{const own=G.owners(s);let n=0;for(const k in s.improvements)if(s.improvements[k]===q.key&&own[k]===0)n++;return n},
  explore:(s,map,c)=>{const seen=new Set(s.explored);return G.geometryOf(s).around(c.tile,NEARBY).filter(k=>seen.has(k)).length},
  pact:s=>s.rivals.filter(G.activeTreaty).length,gate:s=>(s.attunedGates||[]).length,grow:s=>s.cities.reduce((n,c)=>n+c.pop,0),
  train:s=>s.units.filter(u=>u.type!=='traveler'&&G.isMilitary(u)).length,wonder:wonders
 };
 // How much more of it this world still has to give. A quest nobody could meet is never asked,
 // and one that has become impossible is exchanged for another.
 const room=(s,map,c,q)=>q.type==='explore'?G.geometryOf(s).around(c.tile,NEARBY).length-measure.explore(s,map,c):
  q.type==='pact'?s.rivals.filter(r=>!r.defeated&&!r.unavailable&&!r.treaty).length:
  q.type==='gate'?s.factionName?0:map.filter(t=>t.site).length-measure.gate(s):
  q.type==='wonder'?Object.keys(G.PROJECTS).filter(k=>G.PROJECTS[k].type==='megaproject'&&!built(s,k)&&!(G.PROJECTS[k].worldWonder&&G.worldWonderHolder(s,k))).length:
  q.type==='build'&&G.PROJECTS[q.key].coastal?+s.cities.some(v=>G.coastalCity(s,v,map)):Infinity;
 const open=(s,map,c,q)=>q.done||room(s,map,c,q)>=q.need-(measure[q.type](s,map,c,q)-q.from);
 // A quest is only ever asked when it is still ahead and can be met.
 function start(s,map,c,[type,a,b]){
  const keyed=['build','learn','improve'].includes(type),q={type,...(keyed?{key:a}:{}),from:0,need:keyed?(b||1):(a||1)},now=measure[type](s,map,c,q);
  if(type==='learn')return now?null:q;
  if(type==='build')return now||!room(s,map,c,q)?null:q;
  if(type==='explore'){q.need=Math.min(CHART,G.geometryOf(s).around(c.tile,NEARBY).length-now);if(q.need<LEAST)return null}
  if(room(s,map,c,q)<q.need)return null;
  return {...q,from:now}
 }
 function cityStateSpecialty(s,map,c){
  const near=G.geometryOf(s).around(c.tile,3),fits=OF_TYPE[c.type].filter(k=>{const n=CITY_STATE_SPECIALTIES[k].near;return !n||near.some(t=>n==='site'?map[t].site:map[t].terrain==='water')});
  return fits[Math.floor((c.id-1)/Object.keys(OF_TYPE).length)%fits.length]
 }
 function nextQuest(s,map,c,asked){
  const list=CITY_STATE_SPECIALTIES[cityStateSpecialty(s,map,c)].quests,first=Math.floor(G.rnd(s.seed+c.tile*131+c.id*977)*2);
  for(const w of [list[first],list[1-first],...list.slice(2),...ALWAYS]){const q=start(s,map,c,w);if(q&&!asked.some(o=>o.type===q.type&&o.key===q.key))return q}
  return null
 }
 const progress=(s,map,c,q)=>q.done?q.need:Math.max(0,Math.min(q.need,measure[q.type](s,map,c,q)-q.from));
 function thanks(engine,s,id){
  const gift=G.cityStateOffer(s,id,engine)?.reward||[0,0,0,0],scale=G.gamePace(s).chapterScale;
  return engine?.source?.includes('city-state-thanks :')?engine.runPolicy('city-state-thanks',[...gift,scale]):gift.map(n=>n*THANKS*scale)
 }
 function text(q){
  const name=q.type==='learn'?G.TECHS.find(t=>t.id===q.key)?.name:G.PROJECTS[q.key]?.name;
  return {build:'Build '+(/^[AEIOU]/.test(name)?'an ':'a ')+name+' in any of your cities',learn:'Discover '+name,improve:'Build '+q.need+' more '+({farm:'farms',mine:'mines',timber:'timber camps'})[q.key],explore:'Chart '+q.need+' more hexes around the city',
   pact:'Sign a new trade agreement',gate:'Awaken another ancient gate',grow:'Grow your cities by '+q.need+' population',train:'Train '+q.need+' more soldiers',wonder:'Complete another megaproject'}[q.type]
 }
 // Everything a screen needs for one city, or null while it is unknown.
 function cityStateQuests(engine,s,map,id){
  const c=places(s).find(v=>v.id===id);if(!c||!s.explored.includes(c.tile))return null;
  const list=s.cityStateQuests?.[id]||[],specialty=cityStateSpecialty(s,map,c);
  return {specialty,name:CITY_STATE_SPECIALTIES[specialty].name,signed:signed(s,id),thanks:thanks(engine,s,id),more:list.length<2,
   quests:list.map(q=>({text:text(q),value:progress(s,map,c,q),need:q.need,done:!!q.done,...(q.done?{turn:q.done}:{}),...(q.paid?{paid:q.paid}:{}),...(q.helped?{helped:true}:{})}))}
 }
 // A city's own favour never earns its thanks as well. Take the counts first, then settle: what
 // the favour added is left out, and a quest it leaves nothing to do for is closed.
 function helpQuests(s,map,c){
  const list=s.cityStateQuests?.[c.id]||[],was=list.map(q=>q.done?0:measure[q.type](s,map,c,q));
  return ()=>{
   const next=list.map((q,i)=>{
    const now=q.done?0:measure[q.type](s,map,c,q),more=now-was[i];if(!more)return q;
    const left=q.need-(was[i]-q.from);
    return room(s,map,c,q)>=left?{...q,from:q.from+more}:{...q,done:s.turn,helped:true}
   });
   if(next.some((q,i)=>q!==list[i]))s.cityStateQuests={...s.cityStateQuests,[c.id]:next}
  }
 }
 // Called on a draft after a real order, or once in a rival's turn. Only this civilization's
 // own record and stores change.
 function advanceCityStateQuests(engine,s,map,type,log=()=>{}){
  if(!s.cityStatePacts?.length||!s.cities.length)return;
  const turn=type==='turn',touched=TOUCHES[type];if(!turn&&!touched)return;
  const all={...(s.cityStateQuests||{})},wait=THANKS*G.gamePace(s).chapterScale,parts=['food','production','gold','science'];let changed=false;const news=[],asks=[];
  for(const c of places(s)){
   if(!signed(s,c.id))continue;
   let list=all[c.id]||[];const before=list;
   list=list.map(q=>{
    if(q.done||!turn&&!touched.includes(q.type)||progress(s,map,c,q)<q.need)return q;
    const v=thanks(engine,s,c.id),capital=s.cities[0];capital.food+=v[0];capital.production+=v[1];s.gold+=v[2];s.science+=v[3];
    news.push(c.name+' thanks you: '+text(q).toLowerCase()+' · '+v.map((n,i)=>n?'+'+n+' '+parts[i]:'').filter(Boolean).join(', ')+'.');return {...q,done:s.turn,paid:[...v]}
   });
   if(turn)list=list.map((q,i)=>{if(open(s,map,c,q))return q;const other=nextQuest(s,map,c,list);if(!other)return q;asks.push(c.name+' asks for something else: '+text(other).toLowerCase()+'.');return other});
   const last=list.at(-1);
   if(list.length<2&&(!last||turn&&last.done&&s.turn>=last.done+wait)){const q=nextQuest(s,map,c,list);if(q){list=[...list,q];asks.push(c.name+' asks: '+text(q).toLowerCase()+'.')}}
   if(list.length!==before.length||list.some((q,i)=>q!==before[i])){all[c.id]=list;changed=true}
  }
  if(changed)s.cityStateQuests=all;
  // The history gets three lines at most, thanks before new requests. The rest is on the cities' cards.
  const lines=[...news,...asks];if(lines.length>LINES)log('And '+(lines.length-LINES)+' more from the independent cities.');for(const l of lines.slice(0,LINES).reverse())log(l)
 }
 return {cityStateSpecialty,cityStateQuests,advanceCityStateQuests,helpQuests}
}
