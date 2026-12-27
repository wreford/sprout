import {availableProject,availableTech,TECHS} from './game-model.js?v=14-strategy-20261227'
export const DEFAULT_REMINDERS=Object.freeze({units:true,cities:true,research:true})
export function pendingOrders(state,settings=DEFAULT_REMINDERS,waiting=new Set()){
  if(!state||state.victory)return {units:[],cities:[],research:false,count:0}
  const units=settings.units?state.units.filter(u=>u.mp>0&&!waiting.has(u.id)):[]
  const cities=settings.cities?state.cities.filter(c=>!c.project||!availableProject(state,c,c.project)):[]
  const research=!!(settings.research&&!state.research&&TECHS.some(t=>availableTech(state,t)))
  return {units,cities,research,count:units.length+cities.length+Number(research)}
}

// A single ordered queue guides the player without silently spending movement,
// choosing a project, or ending a turn. An unresolved order remains in the queue.
export function nextOrder(pending,current=null){
 const orders=[...pending.units.map(u=>({kind:'unit',id:u.id})),...pending.cities.map(c=>({kind:'city',id:c.id})),...(pending.research?[{kind:'research'}]:[])]
 if(!orders.length)return {kind:'turn'}
 const i=orders.findIndex(o=>o.kind===current?.kind&&o.id===current?.id)
 return orders[(i+1)%orders.length]
}

// The map's automatic move mode never spends movement on an unhighlighted
// inspection tap, the current tile, or a unit with no movement left.
export function canDirectMove(active,unit,tile,reachable){
 return !!(active&&unit?.mp>0&&unit.tile!==tile&&reachable.has(tile))
}
