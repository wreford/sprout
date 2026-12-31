import {fieldFeedback} from './field-feedback.js';
// Transient presentation follows actual state changes; never a repeated
// particle loop, guessed achievement, turn lock, or mutation.
export const EVENT_DURATION=Object.freeze({awaken:860,return:760,restore:880,loot:740,research:680,construction:640,growth:580,promotion:680,'field-relic':820,'field-home':860})
export function mapEventEffects(before,after,action){
 if(!before||!after)return []
 const effects=['move','turn','attack'].includes(action)?fieldFeedback(before,after).map(({cue,...e})=>e):[]
 if(action==='attune-gate'||action==='turn'){
  const known=new Set(before.attunedGates??[])
  for(const tile of after.attunedGates??[])if(!known.has(tile))effects.push({kind:'awaken',tile})
 }
 if(action==='expedition'){
  const receipt=e=>[e.world,e.tile,e.turn,e.choice,e.artifact].join(':');
  const known=new Set((before.expeditions??[]).map(receipt))
  for(const e of after.expeditions??[])if(!known.has(receipt(e))&&Number.isInteger(e.tile))effects.push({kind:'return',tile:e.tile})
 }
 if(action==='restore-gate'||action==='turn'){
  const known=new Set(before.restoredGates??[])
  for(const tile of after.restoredGates??[])if(!known.has(tile))effects.push({kind:'restore',tile})
 }
 if(action==='opening-find'){
  const old=new Map((before.fieldFinds??[]).map(q=>[q.key,q]))
  for(const q of after.fieldFinds??[])if(q.key?.startsWith('ruin:')&&q.resolved!==undefined&&old.has(q.key)&&old.get(q.key).resolved===undefined)effects.push({kind:'loot',tile:q.tile})
 }
 // A specialty is earned only when an existing friendly unit receives its
 // first committed assignment; a menu choice, re-render or old save is not one.
 if(action==='specialize'||action==='turn'){
  const prior=new Map((before.units??[]).map(u=>[u.id,u]));
  for(const u of after.units??[]){const old=prior.get(u.id);if(old&&!old.specialty&&u.specialty&&Number.isInteger(u.id))effects.push({kind:'promotion',tile:u.tile,unit:u.id})}
 }
 if((after.techs??[]).some(id=>!(before.techs??[]).includes(id))&&after.cities?.length)effects.push({kind:'research',tile:after.cities[0].tile})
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

// Original, short aperture cues. Awaken expands; returning closes inward.
// Reduced motion uses a fixed, softly outlined gate, not particles or a fade.
export const GATE_EVENT_KINDS=Object.freeze(['awaken','return','restore']);
export function gateEventFrame(kind,elapsed,still=false){
 const q=mapEventFrame(kind,elapsed);if(!q||!GATE_EVENT_KINDS.includes(kind))return null;
 const color=kind==='return'?'255,213,137':kind==='restore'?'177,220,255':'147,252,234';
 const t=still ? .5 : q.t,ease=still ? .75 : q.ease,fade=still ? .82 : q.fade;
 return {...q,t,ease,fade,color,still,ring:kind==='return'?1.02-.64*ease:.36+.65*ease,aperture:kind==='return'?1-.36*ease:.55+.45*ease};
}

// The crest rises once from the promoted unit's actual ground contact.
// Reduced motion uses a fixed crest, not a fade or travel animation.
export function promotionEventFrame(elapsed,still=false){
 const q=mapEventFrame('promotion',elapsed);if(!q)return null;
 const ease=still?.55:q.ease,fade=still?.88:q.fade;
 return {...q,ease,fade,still,ring:.42+.20*ease,lift:.08+.32*ease};
}

// Only actual research gains create unlock feedback, and only rules-legal
// newly available choices qualify. No forecasts, notifications or save data.
export function researchUnlocks(before,after,map,G){
 const learned=(after.techs??[]).filter(k=>!(before.techs??[]).includes(k))
 if(!learned.length)return null
 const technologies=G.techCatalog(after).filter(t=>t.id!==after.research&&G.availableTech(after,t)&&!G.availableTech(before,t)).map(t=>t.id)
 const projects=[]
 for(const city of after.cities??[]){
  const old=before.cities?.find(c=>c.id===city.id)
  if(!old)continue
  for(const [id,p] of Object.entries(G.PROJECTS))if(learned.includes(p.req)&&G.availableProject(after,city,id,map)&&!G.availableProject(before,old,id,map))projects.push(city.id+':'+id)
 }
 return {learned,technologies,projects}
}
