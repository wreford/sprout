import {availableProject,urbanBlockedProject,queuedProjects,availableTech,techCatalog,geometryOf,isMilitary,standingFortified,enemyNear,quietJourney,quietSettlementRoute,journeying,PROJECTS,upgradeOffer,relicRechargeQuote,economy,projectEstimate,projectCost,rushPrice,growthEstimate,owners,combatTargets,health,movement,companionOf,unitVariant,veteranXP,projectTitle,unitTitle,combatStats} from './game-model.js?v=99-harvest'
export const DEFAULT_REMINDERS=Object.freeze({units:true,cities:true,research:true,threats:true,gold:true})
export function cityThreats(state){
 const {distance}=geometryOf(state),seen=new Set(state.explored),enemies=state.rivals.flatMap(r=>r.war?(r.units||[]).filter(u=>seen.has(u.tile)&&isMilitary(u)):[])
 return state.cities.flatMap(c=>{const nearby=enemies.filter(u=>distance(c.tile,u.tile)<=2);return nearby.length?[{id:c.id,name:c.name,tile:c.tile,enemies:nearby}]:[]})
}
// The round map seal has room for two short lines. Keep complete labels in
// its title/accessibility name and on the wider journal control. These are
// display-only abbreviations, never new action kinds or altered queue order.
export function compactPrimaryLabel(kind,label){
 if(label==='Atlas: Auto explore')return 'Atlas auto explore';
 if(label==='Atlas: Enter gate')return 'Enter gate';
 if(label==='Atlas: Awaken gate')return 'Awaken gate';
 if(kind==='city'&&label==='Choose production')return 'City build';
 if(kind==='research'&&label==='Choose research')return 'Research';
 if(kind==='unit'&&label.startsWith('Order ')){
  const unit=label.slice(6);if(unit.length>8||unit.includes(' '))return 'Unit orders';
 }
 return label;
}
// Standing orders are deliberate. Danger is presented separately (city warnings
// and the newAlarms headline), never as an instruction to wake a resting unit.
export function unitNeedsOrder(state,u,waiting=new Set()){
 return u.type!=='field-physician'&&(u.mp>0||u.settlementArrived===true)&&!u.held&&!standingFortified(u)&&!waiting.has(u.id)&&!quietJourney(state,u)&&!quietSettlementRoute(state,u)
}
export function pendingOrders(state,settings=DEFAULT_REMINDERS,waiting=new Set(),map=null){
  if(!state||state.victory)return {units:[],cities:[],research:false,threats:[],count:0}
  const units=settings.units?state.units.filter(u=>unitNeedsOrder(state,u,waiting)):[]
  const cities=settings.cities?state.cities.filter(c=>!waiting.has('city:'+c.id)&&!urbanBlockedProject(state,c,c.project||queuedProjects(c)[0],map)&&(!c.project||!availableProject(state,c,c.project,map))):[]
  const research=!!(!state.cityless&&!state.landing&&settings.research&&!waiting.has('research')&&!state.research&&techCatalog(state).some(t=>availableTech(state,t)))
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
// Each quote uses the actual reducer's price and qualification. The reserve
// is the already saved bulk reserve: advisory for manual buys, strict for
// reminder recommendations. Different kinds keep their own value measures.
export function goldOptions(engine,state,map,reserve=0){
 if(!state||state.landing||state.victory)return [];
 reserve=Number.isSafeInteger(reserve)&&reserve>=0?reserve:0;
 const options=[],threats=new Set(state.rivals.some(r=>r.war)?cityThreats(state).map(c=>c.id):[]);
 const add=q=>options.push({...q,remaining:state.gold-q.cost,keepsReserve:state.gold-q.cost>=reserve,reserve});
 for(const c of state.cities){
  const p=PROJECTS[c.project];if(!p||!availableProject(state,c,c.project,map))continue;
  const target=projectCost(engine,state,c.project),cost=rushPrice(engine,state,c);if(!Number.isFinite(cost)||cost<=0||cost>state.gold)continue;
  const rate=economy(engine,state,map,c).prod,eta=projectEstimate(engine,c.production,rate,target);
  if(eta.turns===1)continue;
  const saved=eta.turns?eta.turns-1:eta.beyond??null,urgent=threats.has(c.id)&&isMilitary({type:c.project});
  const detail=eta.stalled?'Stalled at current production · finish next turn':eta.beyond?'Save at least '+eta.beyond+' turns at current production':'Save '+saved+' '+(saved===1?'turn':'turns')+' at current production';
  add({kind:'rush',id:c.id,target:c.project,cost,title:'Rush '+projectTitle(state,c.project)+' in '+c.name,detail,recommendable:true,priority:urgent?0:eta.stalled?1:2,value:(saved??0)/cost,turnsSaved:saved,stalled:eta.stalled});
 }
 for(const u of state.units){
  const offer=upgradeOffer(engine,state,u);if(!offer?.ready||!Number.isFinite(offer.cost)||offer.cost<=0||offer.cost>state.gold)continue;
  const before=combatStats(u,engine),nextUnit={...u,type:offer.type,variant:undefined},after=combatStats(nextUnit,engine);
  const changes=[['Attack',before.attack,after.attack],['Defence',before.defense,after.defense],['Range',before.range,after.range],['Moves next turn',movement(u),movement(nextUnit)]];
  const changed=changes.filter(([,a,b])=>a!==b),loss=changed.some(([,a,b])=>b<a),gain=changed.reduce((n,[,a,b])=>n+Math.max(0,b-a),0);
  const attackReady=combatTargets(state,u).length>0,caution=standingFortified(u)||u.held||!!unitVariant(u)||loss||!gain||attackReady,city=state.cities.find(c=>c.tile===u.tile);
  const detail=(changed.map(([label,a,b])=>label+' '+a+' → '+b).join(' · ')||'No stat increase')+(unitVariant(u)?' · Signature unit replaced':'')+(standingFortified(u)?' · Ends standing guard':'')+(u.held?' · Waiting order remains':'')+(attackReady?' · Gives up available attack':'')+' · Uses remaining moves';
  add({kind:'upgrade',id:u.id,target:offer.type,cost:offer.cost,title:unitTitle(u)+' → '+offer.name,detail,recommendable:!caution,priority:threats.has(city?.id)?0:3,value:gain/offer.cost,changes});
 }
 const charge=relicRechargeQuote(state),{gain,cost}=charge;
 if(charge.ready)add({kind:'recharge',id:0,target:'relics',cost,title:'Recharge relics',detail:'Restore '+gain+' '+(gain===1?'charge':'charges')+' · '+charge.charge+' → '+(charge.charge+gain)+' / '+charge.max+' · Next paid recharge turn '+(state.turn+5),recommendable:true,priority:charge.charge===0?0:4,value:gain/cost,gain});
 // Protect the reserve first; visible defence or empty relics are urgent.
 // Otherwise rescue stalled production, then compare similar purchase kinds.
 return options.sort((a,b)=>Number(b.keepsReserve)-Number(a.keepsReserve)||Number(b.recommendable)-Number(a.recommendable)||a.priority-b.priority||a.kind.localeCompare(b.kind)||b.value-a.value||a.cost-b.cost||a.id-b.id)
}
export const treasuryQuote=q=>q?JSON.stringify([q.kind,q.id,q.target,q.cost,q.remaining,q.reserve,q.detail]):null
// A row is itself the exact quote for ordinary, reversible purchases. Never
// turn a stale/tampered row or a cautionary upgrade into an immediate spend.
export const treasuryAction=q=>q?.kind==='rush'?{type:'buy',city:q.id}:q?.kind==='upgrade'?{type:'upgrade-unit',unit:q.id}:q?.kind==='recharge'?{type:'recharge',policy:1}:null;
export function treasuryPurchaseMode(q,visibleQuote){
 if(!q||!treasuryAction(q))return 'unavailable';
 if(typeof visibleQuote!=='string'||visibleQuote!==treasuryQuote(q))return 'changed';
 return q.keepsReserve&&q.recommendable?'direct':'review';
}
export function goldMilestone(engine,gold){return engine.runPolicy('gold-reminder-level',Math.max(0,Math.floor(gold)))}
export function goldReminder(engine,s,map,seen=0,enabled=true,reserve=0){
 if(!enabled||!s||s.landing||s.victory)return null;
 const level=goldMilestone(engine,s.gold);if(!level||level<=seen)return null;
 const options=goldOptions(engine,s,map,reserve).filter(q=>q.keepsReserve&&q.recommendable);return options.length?{level,options}:null
}
