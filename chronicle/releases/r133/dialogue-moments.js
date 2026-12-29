// What happened between two states of one timeline, as moments for pickLine,
// the ones that matter most first. It reads the states themselves, so play,
// Watch and the journal can all use it, and it misses nothing that a limit on
// scenes or notices leaves out. It changes nothing.
const TECH_WORDS=['writing','astronomy','electricity'];
// The first of each of these in any of our cities is worth a word.
export const WORKS=Object.freeze(['foundry','press','waterworks','archive','greatlibrary','gardens','pyramid','railway','observatory','mint','broadcast','canal','aqueduct','powergrid','celestial']);
const STAGES=['gate-discovery','gate-network','gate-restoration'];
const HARVEST={reserve:'harvestReserve',trade:'harvestTrade'};
const fresh=(now,old,key=x=>x)=>{const had=new Set((old||[]).map(key));return (now||[]).filter(x=>!had.has(key(x)))};
export function momentsBetween(before,after){
 if(!after)return [];
 const turn=after.turn,out=[],add=(rank,trigger,about={})=>out.push({rank,m:{trigger,turn,...about}}),b=before||{},cities=after.cities||[];
 if(!before){if(after.harvestCrisis)add(1,'harvest');if(after.arrival)add(2,'arrival')}
 if((after.victory||after.campaign?.achieved)&&!b.victory&&!b.campaign?.achieved)add(0,'legacy');
 const theirs=new Set((b.rivals||[]).flatMap(r=>(r.cities||[]).map(c=>c.id)));
 for(const c of b.cities||[])if(!cities.some(n=>n.id===c.id))add(1,'loss',{city:c.id});
 for(const c of fresh(cities,b.cities,c=>c.id))if(!theirs.has(c.id))add(2,cities.length>1?'expansion':'foundation');
 (after.rivals||[]).forEach((r,rival)=>{const old=b.rivals?.[rival];if(!old||r.defeated)return;
  if(r.war&&!old.war)add(1,'war',{rival});
  if(!r.war&&old.war)add(1,'peace',{rival});
  if(r.treaty&&(!old.treaty||r.tradeType!==old.tradeType))add(3,'trade',{rival})
 });
 for(const e of fresh(after.expeditions,b.expeditions,e=>e.world))add(2,e.world,{world:e.world});
 for(let i=b.campaign?.stages?.length||0;i<(after.campaign?.stages?.length||0);i++)add(1,'wonder',{stage:STAGES[i]});
 const hero=after.units?.find(u=>u.type==='traveler'),was=b.units?.find(u=>u.id===hero?.id);if(hero&&(hero.hp??100)<=35&&was&&(was.hp??100)>35)add(2,'survival');
 for(const q of fresh(after.commandMoments,b.commandMoments,q=>q.mode))add(3,'command',{order:q.mode});
 for(const q of fresh(after.companionMoments,b.companionMoments,q=>q.unit))add(2,'companion',{companion:q.companion});
 if(after.attunedGates?.length>(b.attunedGates?.length||0))add(3,'gate');
 const v=after.vows?.last;if(v&&v.turn!==b.vows?.last?.turn)add(3,'vow',{vow:v.kind});
 const had=new Set((b.cities||[]).flatMap(c=>c.buildings||[])),kept=new Set(cities.filter(c=>!theirs.has(c.id)).flatMap(c=>c.buildings||[]));
 for(const work of WORKS)if(kept.has(work)&&!had.has(work))add(3,'wonder',{work});
 for(const q of after.fieldFinds||[])if(q.resolved!==undefined&&!(b.fieldFinds||[]).some(p=>p.key===q.key&&p.resolved!==undefined))add(3,'opening',{find:q.kind+'/'+q.choice});
 const h=after.harvestCrisis,o=b.harvestCrisis;if(h&&before){if(h.choice&&!o?.choice)add(2,HARVEST[h.choice]);if(turn>h.ends&&b.turn<=h.ends)add(2,'harvestEnd')}
 // Watch's own word for the council of 476.
 if(before&&after.romanCrisis?.choice&&!b.romanCrisis?.choice)add(2,'rome');
 for(const tech of fresh(after.techs,b.techs))if(!after.landing)add(4,TECH_WORDS.includes(tech)?tech:'research',{tech});
 if((after.log||[]).some(l=>l.turn===turn&&l.text.startsWith('Temporal echo:'))&&!(b.log||[]).some(l=>l.turn===turn&&l.text.startsWith('Temporal echo:')))add(3,'echo');
 for(const civic of fresh(after.culture?.completed,b.culture?.completed))add(4,'civic',{civic});
 if(after.maritimeTrade&&!b.maritimeTrade)add(3,'trade',{route:'sea'});
 if(after.domesticTrade&&after.domesticTrade.kind!==b.domesticTrade?.kind)add(3,'trade',{route:after.domesticTrade.kind==='rail'?'rail':'domestic'});
 return out.sort((p,q)=>p.rank-q.rank).map(q=>q.m)
}
