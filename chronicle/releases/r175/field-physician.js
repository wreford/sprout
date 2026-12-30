// Abstract support rules inspired by Renaissance military medicine, not a
// medical simulation. The Wellcome catalog documents sixteenth-century
// military surgeon Ambroise Paré: https://wellcomecollection.org/works/f8jbzwub
export const FIELD_PHYSICIAN=Object.freeze({name:'Field physician',cost:32,type:'unit',icon:'✚',req:'medicine',fieldCare:true,desc:'Noncombat · standing care heals one wounded friendly soldier within 2 hexes, up to 8 HP per turn. Stay still on safe friendly land.'});
export const FIELD_CARE_MAX=8;
const physician=u=>u?.type==='field-physician';
export const fieldCareEnabled=s=>s?.fieldCare===1;
// Build the index only when a real physician can use it. Each treatment
// examines the at-most-19 hexes in range rather than every unit in the world.
function careContext(G,s,map,own){
 const geo=G.geometryOf(s),seen=new Set(s.explored),threats=new Set(),patients=new Map();
 for(const r of s.rivals)if(r.war&&!r.defeated)for(const u of r.units||[])if(G.isMilitary(u)&&seen.has(u.tile))for(const tile of geo.around(u.tile,2))threats.add(tile);
 const safe=u=>own[u.tile]===0&&!['water','mountain'].includes(map[u.tile]?.terrain)&&!threats.has(u.tile);
 for(const u of s.units)if(u.type!=='traveler'&&G.isMilitary(u)&&G.health(u)>0&&G.health(u)<100&&safe(u)){
  if(!patients.has(u.tile))patients.set(u.tile,[]);patients.get(u.tile).push(u)
 }
 return {safe,near:u=>geo.around(u.tile,2).flatMap(tile=>patients.get(tile)||[]).sort((a,b)=>G.health(a)-G.health(b)||geo.distance(a.tile,u.tile)-geo.distance(b.tile,u.tile)||a.id-b.id)};
}
function quote(G,u,ctx,used,engine=null){
 if(!ctx.safe(u))return {target:null,reason:'Care needs safe friendly land.'};
 if(u.mp!==G.movement(u))return {target:null,reason:'Moved this turn · care resumes when stationary.'};
 const target=ctx.near(u).find(q=>!used.has(q.id)&&G.health(q)<100);
 if(!target)return {target:null,reason:'Standing care · no wounded soldiers nearby.'};
 const gain=Math.max(0,Math.min(FIELD_CARE_MAX,100-G.health(target),engine?Math.floor(engine.runPolicy('field-care-recovery',G.health(target))):FIELD_CARE_MAX));
 return gain?{target,reason:'',gain}:{target:null,reason:'Standing care · no recovery available.'};
}
export function physicianOffer(G,s,map,u,own=null,engine=null){
 if(!fieldCareEnabled(s)||!physician(u))return {target:null,reason:'Care needs safe friendly land.'};
 const ctx=careContext(G,s,map,own||G.owners(s)),used=new Set();
 for(const earlier of s.units.filter(q=>physician(q)&&q.id<u.id).sort((a,b)=>a.id-b.id)){const {target}=quote(G,earlier,ctx,used,engine);if(target)used.add(target.id)}
 return quote(G,u,ctx,used,engine);
}
export function applyFieldCare(G,engine,s,map,own){
 if(!fieldCareEnabled(s))return [];
 const medics=s.units.filter(u=>physician(u)&&u.mp===G.movement(u));if(!medics.length)return [];
 const used=new Set(),receipts=[],ctx=careContext(G,s,map,own);
 for(const u of medics.sort((a,b)=>a.id-b.id)){
  const {target,gain}=quote(G,u,ctx,used,engine);if(!target)continue;
  target.hp=G.health(target)+gain;used.add(target.id);receipts.push({physician:u.id,target:target.id,gain});
 }
 return receipts;
}
// One physician already trained or queued is sufficient for automated care;
// players can deliberately train more. Don't recruit one just for idle peace.
export function physicianDemand(G,s,map,c,own=null){
 if(!fieldCareEnabled(s)||!s.techs.includes('medicine')||s.units.some(physician)||s.cities.some(q=>[q.project,...(q.queue||[])].includes('field-physician')))return null;
 if(!s.units.some(u=>u.type!=='traveler'&&G.isMilitary(u)&&G.health(u)>0&&G.health(u)<=85))return null;
 const tile={tile:c.tile},ctx=careContext(G,s,map,own||G.owners(s));
 if(!ctx.safe(tile))return null;
 const nearby=ctx.near(tile).filter(u=>G.health(u)<=85);
 if(!nearby.length)return null;
 return {count:nearby.length,missing:nearby.reduce((n,u)=>n+100-G.health(u),0)};
}
