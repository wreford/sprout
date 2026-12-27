import {availableProject,availableTech,TECHS,distance,isMilitary} from './game-model.js?v=42-council-and-replays-20261227'
export const DEFAULT_REMINDERS=Object.freeze({units:true,cities:true,research:true,threats:true})
export function cityThreats(state){
 const seen=new Set(state.explored),enemies=state.rivals.flatMap(r=>r.war?(r.units||[]).filter(u=>seen.has(u.tile)&&isMilitary(u)):[])
 return state.cities.flatMap(c=>{const nearby=enemies.filter(u=>distance(c.tile,u.tile)<=2);return nearby.length?[{id:c.id,name:c.name,tile:c.tile,enemies:nearby}]:[]})
}
export function pendingOrders(state,settings=DEFAULT_REMINDERS,waiting=new Set()){
  if(!state||state.victory)return {units:[],cities:[],research:false,threats:[],count:0}
  const units=settings.units?state.units.filter(u=>u.mp>0&&!waiting.has(u.id)):[]
  const cities=settings.cities?state.cities.filter(c=>!c.project||!availableProject(state,c,c.project)):[]
  const research=!!(!state.landing&&settings.research&&!state.research&&TECHS.some(t=>availableTech(state,t)))
  const threats=settings.threats?cityThreats(state).filter(c=>!waiting.has('threat:'+c.id)):[];return {units,cities,research,threats,count:units.length+cities.length+Number(research)+threats.length}
}

// A single ordered queue guides the player without silently spending movement,
// choosing a project, or ending a turn. An unresolved order remains in the queue.
export function nextOrder(pending,current=null){
 const orders=[...(pending.threats||[]).map(c=>({kind:'threat',id:c.id})),...pending.units.map(u=>({kind:'unit',id:u.id})),...pending.cities.map(c=>({kind:'city',id:c.id})),...(pending.research?[{kind:'research'}]:[])]
 if(!orders.length)return {kind:'turn'}
 const i=orders.findIndex(o=>o.kind===current?.kind&&o.id===current?.id)
 return orders[(i+1)%orders.length]
}

// The map's automatic move mode never spends movement on an unhighlighted
// inspection tap, the current tile, or a unit with no movement left.
export function canDirectMove(active,unit,tile,reachable){
 return !!(active&&unit?.mp>0&&unit.tile!==tile&&reachable.has(tile))
}
