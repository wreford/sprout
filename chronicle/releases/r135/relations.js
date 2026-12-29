// How the rivals of a wide world stand with each other. The judgement itself is
// Sprout policy (rival-mood, rival-stance); this file keeps the record and the
// calendar: at most one change a turn anywhere, and long gaps between new wars.
// Pairs are keyed by rival slot, lower first. Compact worlds have no record.
export const pairKey=(a,b)=>a<b?a+'-'+b:b+'-'+a;
export const relation=(s,a,b)=>s.relations?.pairs?.[pairKey(a,b)]||null;
export const rivalsAtWar=(s,a,b)=>!!relation(s,a,b)?.war;
export function rivalTies(s,j){
 const wars=[],pacts=[];
 if(s.relations)for(let k=0;k<s.rivals.length;k++){if(k===j||s.rivals[k].defeated)continue;const q=relation(s,j,k);if(q?.war)wars.push(k);else if(q?.pact)pacts.push(k)}
 return {wars,pacts}
}
export const WAR_REACH=14;
const clamp=v=>Math.max(-100,Math.min(100,v));
export function moveRelations(engine,s,{distance,season,seen,might,armed,nature,news}){
 const book=s.relations||={pairs:{}},live=s.rivals.map((r,i)=>i).filter(i=>!s.rivals[i].defeated&&s.rivals[i].cities.length&&Array.isArray(s.rivals[i].units));
 const alive=new Set(live),sights=new Map(),sight=i=>{if(!sights.has(i))sights.set(i,seen(s.rivals[i]));return sights.get(i)};
 for(const k of Object.keys(book.pairs)){const [a,b]=k.split('-').map(Number);if(!alive.has(a)||!alive.has(b))delete book.pairs[k]}
 const force=new Map(live.map(i=>[i,might(s.rivals[i])])),foes=new Map(live.map(i=>[i,new Set([...(s.rivals[i].war?['you']:[]),...rivalTies(s,i).wars])])),friends=new Map(live.map(i=>[i,rivalTies(s,i).pacts.length]));
 const tick=s.turn%season===0,choices=[];
 for(let x=0;x<live.length;x++)for(let y=x+1;y<live.length;y++){
  const a=live[x],b=live[y],A=s.rivals[a],B=s.rivals[b],key=a+'-'+b;let q=book.pairs[key];
  if(!q){if(!B.cities.some(c=>sight(a).has(c.tile))&&!A.cities.some(c=>sight(b).has(c.tile)))continue}
  else if(!tick&&!q.war)continue;
  let gap=Infinity;for(const c of A.cities)for(const d of B.cities)gap=Math.min(gap,distance(c.tile,d.tile));
  const shared=[...foes.get(a)].filter(f=>foes.get(b).has(f)).length,view=clamp(engine.runPolicy('rival-mood',[A.focus||'balanced',B.focus||'balanced',gap,shared,q?.wars||0,nature(a,b)]));
  if(!q){book.pairs[key]={met:s.turn,mood:Math.round(view/2)};continue}
  // Weariness slowly cools a war; otherwise the mood drifts toward the view.
  if(tick)q.mood=clamp(q.war?q.mood+1:q.mood+Math.sign(Math.round(view)-q.mood));
  const by=q.war?q.by:force.get(a)>=force.get(b)?a:b,to=by===a?b:a,strength=force.get(by)/force.get(to),standing=q.war?'war':q.pact?'pact':'peace';
  const next=engine.runPolicy('rival-stance',[standing,q.mood,strength,Math.floor((s.turn-(q.war||q.pact||q.met))/season),q.lost||0]);
  if(next===3)choices.push({order:0,weight:0,kind:'end',q,a,b});
  else if(next===1&&s.turn>=14*season&&s.turn>=(book.war||0)+5*season&&s.turn>=(q.truce||0)&&gap<=WAR_REACH&&armed(s.rivals[by])>=2&&foes.get(by).size<2&&foes.get(to).size<3)choices.push({order:1,weight:q.mood,kind:'war',q,a:by,b:to});
  else if(next===2&&s.turn>=8*season&&s.turn>=(book.pact||0)+3*season&&friends.get(a)<3&&friends.get(b)<3)choices.push({order:2,weight:-q.mood,kind:'pact',q,a,b})
 }
 const change=choices.sort((p,r)=>p.order-r.order||p.weight-r.weight||p.a-r.a||p.b-r.b)[0];
 if(change){
  const {q,a,b,kind}=change,A=s.rivals[a].name,B=s.rivals[b].name;
  if(kind==='war'){
   q.war=book.war=s.turn;q.by=a;q.lost=0;q.wars=(q.wars||0)+1;news(a,b,A+' declares war on '+B+'.');
   // Partners of the attacked remember who began it.
   for(const f of rivalTies(s,b).pacts){const w=relation(s,f,a);if(w&&!w.war)w.mood=clamp(w.mood-20)}
  }else if(kind==='pact'){q.pact=book.pact=s.turn;news(a,b,A+' and '+B+' sign a pact.')}
  else if(q.war){delete q.war;delete q.by;delete q.lost;q.truce=s.turn+15*season;q.mood=Math.max(q.mood,-12);news(a,b,A+' and '+B+' make peace.')}
  else{delete q.pact;news(a,b,'The pact between '+A+' and '+B+' ends.')}
 }
 for(const i of live){const n=rivalTies(s,i).pacts.length;if(n){const [gold,science]=engine.runPolicy('rival-pact-yield',n);s.rivals[i].gold=(s.rivals[i].gold||0)+gold;s.rivals[i].science=(s.rivals[i].science||0)+science}}
}
