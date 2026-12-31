// Player-facing tactical options over the same known board and combat rules.
// No orders are executed here, no hypothetical reveal is consulted, and old
// tactical-law snapshots retain their ordinary immediate-attack interface.
import * as G from './game-model.js?v=99-harvest'
export const MAX_SETUP_MOVEMENT=6,MAX_SETUP_OPTIONS=2;
const key=t=>t.rival+':'+t.kind+':'+t.id;
const dry=t=>t!=='water'&&t!=='mountain';
function direction(geo,from,to){
 const [a,b]=geo.xy(from),[x,y]=geo.xy(to),dx=x+(y&1)*.5-a-(b&1)*.5,dy=(y-b)*.7;
 return ['East','Southeast','South','Southwest','West','Northwest','North','Northeast'][(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8]
}
const qStr=(u,tile,cost,t,v)=>[u.id,tile,cost,t.rival,t.kind,t.id,v.damage,v.counter,v.remainingHP,v.targetHP].join(':');
export function attackSetups(engine,s,map,u,targetTile=null){
 if(!u||!G.isMilitary(u)||!Number.isInteger(u.mp)||u.mp<2||s.victory||G.tacticalRules(s)!==2||!s.rivals.some(r=>r.war&&!r.defeated)&&!G.frontierVisible(s).length)return [];
 const maxCost=Math.min(MAX_SETUP_MOVEMENT,u.mp-1),geo=G.geometryOf(s),seen=G.knownTiles(s),range=G.MILITARY[u.type].range;
 // A cheap local gate means ordinary map inspection doesn't forecast every
 // quiet unit. Only actual charted hostile pieces qualify; never scout ahead.
 const near=s.rivals.some(r=>r.war&&!r.defeated&&[...(r.units||[]),...(r.cities||[])].some(v=>seen.has(v.tile)&&(targetTile===null||targetTile===v.tile)&&geo.distance(u.tile,v.tile)<=maxCost+range));
 if(!near&&!G.frontierVisible(s,seen).some(v=>(targetTile===null||targetTile===v.tile)&&geo.distance(u.tile,v.tile)<=maxCost+range))return [];
 const direct=new Map(G.combatTargets(s,u).filter(t=>targetTile===null||t.tile===targetTile).map(t=>[key(t),G.attackPreview(s,map,u,t,engine)]));
 const plan=G.travelPlan(engine,s,map,u.tile,{knownOnly:true,maxCost}),rows=[];
 for(const [tile,cost] of plan.dist){
  if(tile===u.tile||cost<=0||cost>=u.mp||!seen.has(tile)||!dry(map[tile].terrain))continue;
  const route=plan.route(tile);
  // A newly visited ruin could grant an unexpected relic. Don't predict
  // combat from a hypothetical reward or freshly revealed opponents.
  if(!route?.length||route.some(k=>!seen.has(k)||map[k].site&&!(s.sites||[]).includes(k)))continue;
  const moved={...u,tile,mp:u.mp-cost,fortified:false};delete moved.standingFortify;
  const projected={...s,units:s.units.map(q=>q.id===u.id?moved:q)};
  for(const t of G.combatTargets(projected,moved)){
   if(targetTile!==null&&targetTile!==t.tile)continue;
   const v=G.attackPreview(projected,map,moved,t,engine),before=direct.get(key(t));
   if(!v||v.damage<=0||v.remainingHP<=0)continue;
   const damageGain=before?v.damage-before.damage:0,hpGain=before?v.remainingHP-before.remainingHP:0;
   // Repositioning should be a meaningful actual trade-off or reach a
   // different known target; never suggest a gratuitous extra tap.
   if(before&&before.remainingHP>0&&!(damageGain>=2&&hpGain>=-2||hpGain>=2&&damageGain>=-2))continue;
   const factors=[];
   if(before){
    if(v.bondAssist&&!before.bondAssist)factors.push('Tandem strike');
    if(v.counter===0&&before.counter>0)factors.push('Avoid counter');
    else if((before.counterRiverExposure||0)>(v.counterRiverExposure||0))factors.push('Leave the ford');
    else if((v.counterTerrain||0)>(before.counterTerrain||0))factors.push('More cover');
    else if((v.highGround||0)>(before.highGround||0))factors.push('Better elevation');
    else if((v.pincer||0)>(before.pincer||0))factors.push('Flanking attack');
    else if(v.support>before.support)factors.push('More support');
    if(hpGain>0)factors.push(hpGain+' HP preserved');
    if(damageGain>0)factors.push('+'+damageGain+' damage');
    if(hpGain<0)factors.push((-hpGain)+' more HP spent');
    if(damageGain<0)factors.push((-damageGain)+' less damage');
   }else {if(v.highGround>0)factors.push('High ground');if(v.pincer)factors.push('Flanking attack');factors.push(v.counter?'Counter '+v.counter+' HP':'Attack without counter')}
   const score=(before?damageGain+hpGain*1.3+(before.remainingHP===0?50:0):v.damage-v.counter)+(v.targetHP===0?12:0)-(v.remainingHP<=25?12:0)-cost;
   rows.push({tile,cost,left:moved.mp,terrain:map[tile].terrain,direction:direction(geo,u.tile,tile),target:t,preview:v,before,factors,score,quote:qStr(u,tile,cost,t,v)})
  }
 }
 rows.sort((a,b)=>b.score-a.score||a.cost-b.cost||a.tile-b.tile||a.target.rival-b.target.rival||a.target.id-b.target.id);
 const distinct=new Set(),offers=[];
 for(const q of rows){
  const k=[key(q.target),q.preview.damage,q.preview.counter].join(':');if(distinct.has(k))continue;
  distinct.add(k);offers.push(q);if(offers.length===MAX_SETUP_OPTIONS)break
 }
 return offers
}
