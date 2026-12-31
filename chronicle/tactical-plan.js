// Tactical planning is shared by governors, Watch and rivals through unitOrder.
// It estimates the known board, never simulates hidden opponents or grants orders.
// Actual attacks still use the game's Sprout damage, cover and formation rules.
import * as G from './game-model.js?v=99-harvest'
const dry=t=>t!=='water'&&t!=='mountain'
const attackOrder=(u,t)=>({type:'attack',unit:u.id,rival:t.rival,target:t.id,kind:t.kind})
const moveOrder=(u,tile)=>({type:'move',unit:u.id,tile,knownOnly:true})
const fortify=u=>({type:'fortify',unit:u.id,standing:false})
export function tacticalPlan(engine,s,map,u,reachable,own,seen,settings){
 const geo=G.geometryOf(s),distance=geo.distance,hp=G.health(u),range=G.MILITARY[u.type].range;
 const war=s.rivals.some(r=>r.war&&!r.defeated);
 if(!war||(!settings.attack&&!settings.heal))return {handled:false,order:null};
 // Restrict the intelligence model to explored pieces, even when a rival's
 // full simulation data is present in the snapshot.
 const rivals=s.rivals.map(r=>({...r,units:(r.units||[]).filter(v=>seen.has(v.tile)),cities:r.cities.filter(c=>seen.has(c.tile))}));
 const targets=rivals.flatMap((r,j)=>r.war&&!r.defeated?[...r.units.map(v=>({...v,rival:j,kind:'unit'})),...r.cities.map(v=>({...v,rival:j,kind:'city'}))]:[]);
 if(!targets.length)return {handled:false,order:null};
 const threats=targets.filter(t=>t.kind==='unit'&&G.isMilitary(t)&&G.health(t)>0&&distance(u.tile,t.tile)<=u.mp+G.MILITARY[t.type].range+1);
 // A distant army still uses the strategic route planner. Only switch to
 // local tactics when one of the actual visible objectives is close enough.
 const near=targets.filter(t=>distance(u.tile,t.tile)<=u.mp+range+2),allies=s.units.filter(v=>v.id!==u.id&&G.isMilitary(v)&&G.health(v)>0);
 if(!near.length&&!threats.length)return {handled:false,order:null};
 const threatenedCity=t=>s.cities.some(c=>distance(t.tile,c.tile)<=2);
 const priority=t=>t.kind==='city'?12:threatenedCity(t)?12:G.isMilitary(t)?6:0;
 const occupied=new Set(targets.map(t=>t.tile));
 const attackView={...s,rivals};
 function localFor(tile,mp,hpAfter=hp,fortified=false){const p={...u,tile,mp,hp:hpAfter,fortified};return {p,view:{...attackView,units:s.units.map(v=>v.id===u.id?p:v)}}}
 // Incoming damage is an estimate, not a promise about the enemy's orders.
 // An already-in-range attacker is counted fully; an enemy one hex beyond
 // range is counted at half weight if a visible affordable step opens a shot.
 // Actual cover, troop strength, health and comrades are used in both cases.
 function danger(p,view,hit=null){
  let direct=0,approach=0;
  for(const original of threats){
   const hitThis=hit&&hit.t.kind==='unit'&&hit.t.rival===original.rival&&hit.t.id===original.id;
   if(hitThis&&hit.v.targetHP<=0)continue;
   const foe=hitThis?{...original,hp:hit.v.targetHP,fortified:false}:original;
   const d=distance(foe.tile,p.tile),r=G.MILITARY[foe.type].range;
   if(d>r+1)continue;
   const rival=rivals[foe.rival],theirArmy=rival.units.filter(v=>!hit||hit.t.kind!=='unit'||hit.t.rival!==foe.rival||hit.t.id!==v.id||hit.v.targetHP>0).map(v=>hit&&hit.t.kind==='unit'&&hit.t.rival===foe.rival&&hit.t.id===v.id?{...v,hp:hit.v.targetHP}:v);
   const modern=G.tacticalRules(s)===2,mirror={...s,leaderId:rival.leaderId,cities:rival.cities,units:theirArmy,...(modern?{techs:rival.techs||[],explored:[...seen]}:{}),rivals:[{units:view.units,cities:s.cities,...(modern?{war:true}:{} )}],factionOrder:undefined};
   const target={...p,rival:0,kind:'unit'};
   if(d<=r){direct+=G.attackPreview(mirror,map,foe,target,engine).damage;continue}
   let worst=0;const travel=modern?G.travelCostReader(engine,mirror,map):null;
   for(const step of geo.adjacent(foe.tile)){
    if(!seen.has(step)||!dry(map[step].terrain)||occupied.has(step)||s.cities.some(c=>c.tile===step)||s.units.some(v=>v.tile===step)||step===p.tile||distance(step,p.tile)>r)continue;
    const cost=travel?travel(foe.tile,step):engine.run('travel',[map[step].terrain,s.improvements[step]==='trade',false]);
    if(cost>=G.movement(foe))continue;
    const moved={...foe,tile:step,fortified:false};
    worst=Math.max(worst,G.attackPreview(mirror,map,moved,target,engine).damage);
   }
   approach+=worst*.5;
  }
  return {direct,approach,total:direct+approach};
 }
 const facts=new Map();
 function position(tile,cost){
  if(facts.has(tile))return facts.get(tile);
  const {p,view}=localFor(tile,u.mp-cost,hp,tile===u.tile&&!!u.fortified);
  const risk=danger(p,view),formation=G.formation(view.units,p,engine,geo),cover=G.tileCover(view,map,p,engine);
  const stack=allies.filter(v=>v.tile===tile).length;
  const closest=Math.min(...near.map(t=>Math.max(0,distance(t.tile,tile)-range)));
  const f={tile,cost,p,view,risk,formation,cover,stack,closest};facts.set(tile,f);return f;
 }
 const here=position(u.tile,0);
 const candidates=[here,...[...reachable].filter(([k])=>dry(map[k].terrain)&&seen.has(k)).map(([k,cost])=>position(k,cost))];
 function shots(pos){
  if(pos.p.mp<1||!settings.attack)return [];
  return G.combatTargets(pos.view,pos.p).map(t=>({t,v:G.attackPreview(pos.view,map,pos.p,t,engine)})).filter(({v})=>v.remainingHP>0&&v.damage>=v.counter*.8).map(hit=>{
   const {t,v}=hit,closes=t.kind==='city'&&v.targetHP===0&&range===1;
   const p={...pos.p,tile:closes?t.tile:pos.tile,hp:v.remainingHP,fortified:false,mp:0},view={...pos.view,units:pos.view.units.map(q=>q.id===p.id?p:q)};
   const risk=danger(p,view,hit),fatal=risk.direct>=v.remainingHP;
   // A captured city wins a clear strategic bonus. A merely speculative
   // movement threat never vetoes a legal shot; direct lethal exposure does.
   const base=engine.runPolicy('attack-priority',[v.damage,v.counter,v.targetHP===0]);
   const breachValue=v.breach?(allies.some(a=>a.mp>0&&!G.resting(a)&&distance(a.tile,t.tile)<=G.MILITARY[a.type].range)?9:3):0;
   return {t,v,risk,fatal,closes,score:base+breachValue+priority(t)+(closes?35:0)+pos.cover*.25+pos.formation.strength*.5-risk.total*(hp<65?1.5:.7)-pos.cost*3};
  }).sort((a,b)=>b.score-a.score||a.t.rival-b.t.rival||a.t.id-b.t.id);
 }
 // A wounded troop can recover only while fortified on owned land. Do not
 // sit still merely because it is home if a safer friendly hex is reachable.
 // Under attack, a safe killing shot can be the best retreat.
 const direct=shots(here),safeShot=direct.find(q=>!q.fatal&&(q.v.targetHP===0||hp>=65)&&q.score>=0);
 if(settings.heal&&hp<65){
  if(safeShot&&safeShot.v.targetHP===0&&safeShot.risk.total<here.risk.total)return {handled:true,order:attackOrder(u,safeShot.t)};
  const owned=candidates.filter(p=>own[p.tile]===0);
  if(owned.length){
   const recovery=p=>{
    const canFortify=p.p.mp>0,{p:q,view}=localFor(p.tile,p.p.mp,hp,canFortify),risk=danger(q,view);
    return {p,risk,score:(canFortify?20:0)+G.tileCover(view,map,q,engine)*.4+p.formation.strength-risk.total*2-p.cost*2-(risk.direct>=hp?100:0)};
   };
   const ranked=owned.map(recovery).sort((a,b)=>b.score-a.score||a.p.cost-b.p.cost||a.p.tile-b.p.tile),best=ranked[0];
   if(best&&best.risk.direct<hp&&best.p.p.mp>0)return {handled:true,order:best.p.tile===u.tile?fortify(u):moveOrder(u,best.p.tile)};
   // No safe fortified tile this turn. Choose a visible escape with less
   // immediate danger rather than an attractive but lethal healing site.
  }
  const escape=candidates.filter(p=>p.tile!==u.tile&&p.risk.total+3<here.risk.total).sort((a,b)=>a.risk.total-b.risk.total||Number(own[b.tile]===0)-Number(own[a.tile]===0)||b.formation.strength-a.formation.strength||a.cost-b.cost||a.tile-b.tile)[0];
  if(escape)return {handled:true,order:moveOrder(u,escape.tile)};
  if(own[u.tile]===0)return {handled:true,order:fortify(u)};
  // Strategic retreat towards a more distant friendly border remains in the
  // caller; it has the complete known legal path search.
  if(!owned.length)return {handled:false,retreatOnly:true,order:null};
 }
 if(!settings.attack)return {handled:false,order:null};
 // Reposition before firing when doing so preserves movement and improves
 // the actual quoted attack (e.g. a two-hex bow shot instead of melee).
 const opportunities=candidates.flatMap(p=>(p===here?direct:shots(p)).filter(q=>!q.fatal&&q.score>=0).slice(0,1).map(q=>({p,q}))).sort((a,b)=>b.q.score-a.q.score||a.p.cost-b.p.cost||a.p.tile-b.p.tile||a.q.t.id-b.q.t.id);
 if(opportunities.length){
  const {p,q}=opportunities[0];return {handled:true,order:p.tile===u.tile?attackOrder(u,q.t):moveOrder(u,p.tile)};
 }
 if(here.risk.direct>=hp){
  const escape=candidates.filter(p=>p.tile!==u.tile&&p.risk.direct<hp&&p.risk.total<here.risk.total).sort((a,b)=>a.risk.total-b.risk.total||Number(own[b.tile]===0)-Number(own[a.tile]===0)||b.formation.strength-a.formation.strength||a.cost-b.cost||a.tile-b.tile)[0];
  if(escape)return {handled:true,order:moveOrder(u,escape.tile)};
 }
 // No good attack this turn: approach in formation, reserve rearward positions
 // for ranged units, and avoid squares exposed to known lethal response.
 // Require a real closer approach or a measurable safety/support improvement;
 // a geometrical tie is not a reason to wander back and forth.
 if(!near.length)return {handled:false,order:null};
 const positionScore=p=>-p.closest*12-p.risk.total+Math.min(16,p.cover)*.6+p.formation.strength*2-p.stack*3-p.cost*2;
 const baseline=positionScore(here),steps=candidates.filter(p=>p.tile!==u.tile&&p.risk.direct<hp&&p.closest<=here.closest&&(p.closest<here.closest||p.risk.total+5<here.risk.total||p.formation.strength>here.formation.strength&&p.risk.total<=here.risk.total)).map(p=>({p,score:positionScore(p)})).filter(x=>x.score>baseline+2).sort((a,b)=>b.score-a.score||a.p.cost-b.p.cost||a.p.tile-b.p.tile);
 if(steps.length)return {handled:true,order:moveOrder(u,steps[0].p.tile)};
 // If terrain requires a detour and there is no nearby danger, let the
 // strategic pathfinder approach the objective instead of freezing in place.
 if(here.closest>0&&here.risk.total===0)return {handled:false,order:null};
 // Fortification here is a one-turn tactical order, not a standing sleep.
 return {handled:true,order:settings.patrol||settings.heal?fortify(u):null};
}
