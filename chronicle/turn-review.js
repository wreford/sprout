import {availableProject,availableTech,techCatalog,geometryOf,isMilitary,standingFortified,enemyNear,quietJourney,quietSettlementRoute,journeying,PROJECTS,upgradeOffer,travelerStatus,economy,projectEstimate,projectCost,rushPrice,growthEstimate,owners,combatTargets,health,movement,companionOf,unitVariant,veteranXP} from './game-model.js?v=99-harvest'
export const DEFAULT_REMINDERS=Object.freeze({units:true,cities:true,research:true,threats:true,gold:true})
export function cityThreats(state){
 const {distance}=geometryOf(state),seen=new Set(state.explored),enemies=state.rivals.flatMap(r=>r.war?(r.units||[]).filter(u=>seen.has(u.tile)&&isMilitary(u)):[])
 return state.cities.flatMap(c=>{const nearby=enemies.filter(u=>distance(c.tile,u.tile)<=2);return nearby.length?[{id:c.id,name:c.name,tile:c.tile,enemies:nearby}]:[]})
}
// Standing orders are deliberate. Danger is presented separately (city warnings
// and the newAlarms headline), never as an instruction to wake a resting unit.
export function unitNeedsOrder(state,u,waiting=new Set()){
 return u.type!=='field-physician'&&(u.mp>0||u.settlementArrived===true)&&!u.held&&!standingFortified(u)&&!waiting.has(u.id)&&!quietJourney(state,u)&&!quietSettlementRoute(state,u)
}
export function pendingOrders(state,settings=DEFAULT_REMINDERS,waiting=new Set(),map=null){
  if(!state||state.victory)return {units:[],cities:[],research:false,threats:[],count:0}
  const units=settings.units?state.units.filter(u=>unitNeedsOrder(state,u,waiting)):[]
  const cities=settings.cities?state.cities.filter(c=>!waiting.has('city:'+c.id)&&(!c.project||!availableProject(state,c,c.project,map))):[]
  const research=!!(!state.landing&&settings.research&&!waiting.has('research')&&!state.research&&techCatalog(state).some(t=>availableTech(state,t)))
  const threats=settings.threats?cityThreats(state).filter(c=>!waiting.has('threat:'+c.id)):[];return {units,cities,research,threats,count:units.length+cities.length+Number(research)+threats.length}
}

// A waiting unit stays quiet, but the turn an enemy first comes near it is news.
export function newAlarms(before,after){
 const was=new Map(before.units.map(u=>[u.id,u]));
 return after.units.filter(u=>(u.held||standingFortified(u)||journeying(u))&&enemyNear(after,u)&&!(was.has(u.id)&&enemyNear(before,was.get(u.id))))
}

// Show a cautious estimate at the present food yield, not a promise about
// future terrain, policy, or temporary bonuses. No additional simulation.
export function cityGrowthLabel(engine,s,c,food,max=32){
 const q=growthEstimate(engine,c,food,max,s);
 if(q.capped)return 'Max population';
 if(q.stalled)return 'Growth stalled';
 if(q.turns===1)return 'Growth next turn';
 if(q.turns)return 'Growth ~'+q.turns+' turns';
 return 'Growth '+q.beyond+'+ turns'
}

// A single ordered queue guides the player without silently spending movement,
// choosing a project, or ending a turn. An unresolved order remains in the queue.
export function nextOrder(pending,current=null){
 const orders=[...(pending.threats||[]).map(c=>({kind:'threat',id:c.id})),...pending.units.map(u=>({kind:'unit',id:u.id})),...pending.cities.map(c=>({kind:'city',id:c.id})),...(pending.research?[{kind:'research'}]:[])]
 if(!orders.length)return {kind:'turn'}
 const i=orders.findIndex(o=>o.kind===current?.kind&&o.id===current?.id)
 return orders[(i+1)%orders.length]
}

// Once the same idle infantry is the last order, give the player one clear
// defensive choice instead of selecting it indefinitely. The recommendation
// never moves a unit, spends a turn or changes the standing order itself.
export function guardRecommendation(state,map,pending,current,next){
 if(!state||state.landing||state.victory||pending.threats?.length||next?.kind!=='unit'||current?.kind!=='unit'||next.id!==current.id)return null;
 const u=pending.units.find(v=>v.id===next.id);
 if(!u||u.type!=='warrior'||companionOf(u)||unitVariant(u)||veteranXP(u)||u.autoOrder===true||u.held||u.fortified||standingFortified(u)||u.mp!==movement(u)||health(u)!==100||u.journey?.on||u.settlementTarget!=null)return null;
 if(!map?.[u.tile]||owners(state)[u.tile]!==0||enemyNear(state,u)||combatTargets(state,u).length)return null;
 // Peace only: never shortcut a tactical decision even on the far side of a war.
 if(state.rivals.some(r=>r.war&&!r.defeated))return null;
 const {distance}=geometryOf(state),city=state.cities.find(c=>distance(c.tile,u.tile)<=1);
 return city?{kind:'guard',id:u.id,city:city.id}:null
}

// The map's automatic move mode never spends movement on an unhighlighted
// inspection tap, the current tile, or a unit with no movement left.
export function canDirectMove(active,unit,tile,reachable){
 return !!(active&&unit?.mp>0&&unit.tile!==tile&&reachable.has(tile))
}


// Power-of-two treasury milestones are Sprout policy. No forced purchase,
// no repeating a dismissed threshold, and no alert without a useful option.
export function goldOptions(engine,state,map){
 if(!state||state.landing||state.victory)return [];
 const options=[];
 for(const c of state.cities){
  const p=PROJECTS[c.project];if(!p||!availableProject(state,c,c.project,map))continue;
  const target=projectCost(engine,state,c.project),cost=rushPrice(engine,state,c);if(!cost||cost>state.gold)continue;
  const rate=economy(engine,state,map,c).prod,eta=projectEstimate(engine,c.production,rate,target);
  if(eta.turns===1)continue;
  options.push({kind:'rush',id:c.id,cost,title:'Rush '+p.name+' in '+c.name,detail:eta.turns?'Save '+Math.max(1,eta.turns-1)+' turns':'Finish next turn'});
 }
 for(const u of state.units){const offer=upgradeOffer(engine,state,u);if(offer?.ready&&offer.cost<=state.gold)options.push({kind:'upgrade',id:u.id,cost:offer.cost,title:'Upgrade to '+offer.name,detail:'Keep health and veteran experience'});}
 const traveler=travelerStatus(state);if(state.techs.includes('electricity')&&state.gold>=20&&traveler.charge<traveler.max)options.push({kind:'recharge',id:0,cost:20,title:'Recharge relics',detail:'Restore up to 2 charges'});
 return options.sort((a,b)=>a.cost-b.cost||a.kind.localeCompare(b.kind)||a.id-b.id)
}
export function goldMilestone(engine,gold){return engine.runPolicy('gold-reminder-level',Math.max(0,Math.floor(gold)))}
export function goldReminder(engine,s,map,seen=0,enabled=true){
 if(!enabled||!s||s.landing||s.victory)return null;
 const level=goldMilestone(engine,s.gold);if(!level||level<=seen)return null;
 const options=goldOptions(engine,s,map);return options.length?{level,options}:null
}
