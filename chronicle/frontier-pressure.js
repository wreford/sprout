// Stationary danger, never a spawning army. All attacks are telegraphed for
// an entire turn and depend on the exact same visible threat in the next one.
import {frontierType,frontierLiving} from './frontier-encounters.js';
export function pressureRisk(engine,s,map,u,{geo,own,owner=0,known,sites=frontierLiving(s)}){
 if(s.frontierPressure!==1||!u||s.landing||s.victory||own[u.tile]===owner||map[u.tile]?.terrain==='water')return null;
 const threats=sites.filter(t=>known.has(t.tile)&&geo.distance(t.tile,u.tile)===1).sort((a,b)=>Number(b.id===u.frontierWarned?.id)-Number(a.id===u.frontierWarned?.id)||frontierType(b).attack-frontierType(a).attack||a.id-b.id);
 const site=threats[0];if(!site)return null;
 const d=frontierType(site);let damage;
 try{damage=engine.runPolicy('frontier-pressure',[d.attack,site.hp,d.maxHP,!!u.fortified])}catch{return null}
 if(!Number.isFinite(damage)||damage<=0)return null;
 const hp=u.hp??100;damage=Math.min(hp,Math.min(18,Math.floor(damage)));
 return {id:site.id,name:d.name,tile:site.tile,damage,hp,armed:u.frontierWarned?.id===site.id&&u.frontierWarned.turn===s.turn}
}
export function applyFrontierPressure(engine,s,map,{geo,own,unitTitle,log}){
 const events=[];
 if(s.frontierPressure!==1)return events;
 const sites=frontierLiving(s);if(!sites.length){
  for(const faction of [s,...s.rivals])for(const u of faction.units||[])delete u.frontierWarned;
  return events;
 }
 const before={...s,turn:s.turn-1};
 for(const [owner,faction] of [s,...s.rivals].entries()){
  if(faction.defeated)continue;
  const known=new Set(faction.explored||[]),hits=[];
  for(const u of faction.units||[]){
   // s.turn has advanced exactly once. A prior warning is not an attack
   // until the exposed unit has had this entire intervening turn to retreat.
   const risk=pressureRisk(engine,before,map,u,{geo,own,owner,known,sites});
   if(!risk){delete u.frontierWarned;continue}
   if(risk.armed){u.hp=risk.hp-risk.damage;hits.push({u,risk})}
   // Only committed player pressure is an audiovisual receipt. Each new
   // warning happens once; rivals' private warning and damage stay private.
   if(owner===0)events.push({kind:risk.armed?'strike':'warning',unitId:u.id,unitName:unitTitle(u),tile:u.tile,siteId:risk.id,siteTile:risk.tile,name:risk.name,damage:risk.damage,lost:risk.armed&&u.hp===0});
   u.frontierWarned={id:risk.id,turn:s.turn};
  }
  if(hits.length){faction.units=faction.units.filter(u=>(u.hp??100)>0);
   if(owner===0)for(const {u,risk} of hits)log(risk.name+' strikes '+unitTitle(u)+' · '+risk.damage+' HP lost'+(!u.hp?' · unit lost':'')+'.');
  }
 }
 return events;
}
