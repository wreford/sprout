// Transient presentation follows actual state changes; never a repeated
// particle loop, guessed achievement, turn lock, or mutation.
export const EVENT_DURATION=Object.freeze({awaken:860,return:760,construction:640,growth:580})
export function mapEventEffects(before,after,action){
 if(!before||!after)return []
 const effects=[]
 if(action==='attune-gate'){
  const known=new Set(before.attunedGates??[])
  for(const tile of after.attunedGates??[])if(!known.has(tile))effects.push({kind:'awaken',tile})
 }
 if(action==='expedition'){
  const known=new Set((before.expeditions??[]).map(e=>e.world))
  for(const e of after.expeditions??[])if(!known.has(e.world)&&Number.isInteger(e.tile))effects.push({kind:'return',tile:e.tile})
 }
 if(action==='turn'){
  const prior=new Map((before.cities??[]).map(c=>[c.id,c]))
  for(const c of after.cities??[]){
   const old=prior.get(c.id);if(!old)continue
   if((c.buildings??[]).some(k=>!(old.buildings??[]).includes(k)))effects.push({kind:'construction',tile:c.tile})
   else if(c.pop>old.pop)effects.push({kind:'growth',tile:c.tile})
  }
 }
 return effects.filter(e=>Number.isInteger(e.tile)&&e.tile>=0).slice(0,3)
}
export function mapEventFrame(kind,elapsed){
 const duration=EVENT_DURATION[kind];if(!duration||elapsed<0||elapsed>=duration)return null
 const t=elapsed/duration,fade=Math.sin(Math.PI*t),ease=1-(1-t)**2
 return {t,fade,ease,duration}
}
