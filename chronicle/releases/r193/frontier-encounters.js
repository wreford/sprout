import {riverChannel} from './rivers.js';
// Small, finite territorial encounters. They are not civilizations, never
// take a turn, and never respawn. A defeat receipt survives every snapshot.
export const FRONTIER_TYPES=Object.freeze({
 'frontier-wolves':Object.freeze({name:'Wolf pack',file:'frontier-wolves-v190.webp',maxHP:30,attack:17,defense:6,range:1,gold:8,food:4,marker:'W',bounds:[36,70,440,335]}),
 'frontier-boar':Object.freeze({name:'Wild boar',file:'frontier-boar-v190.webp',maxHP:40,attack:24,defense:12,range:1,gold:4,food:8,marker:'B',bounds:[39,36,433,369]}),
 'frontier-raider':Object.freeze({name:'Raider camp',file:'frontier-raider-v190.webp',maxHP:60,attack:34,defense:19,range:1,gold:16,food:0,marker:'R',bounds:[69,34,373,371]})
});
export const frontierType=u=>FRONTIER_TYPES[u?.type]||null;
export const frontierLiving=s=>s.frontierEncounters===1?(s.frontierSites||[]).filter(u=>u.hp>0):[];
export const frontierVisible=(s,seen=null)=>{const sites=frontierLiving(s);if(!sites.length)return sites;seen??=new Set(s.explored);return sites.filter(u=>seen.has(u.tile))};
export const frontierTarget=u=>({...u,kind:'hostile',rival:-1});
export function seedFrontier(s,map,geo,capital,rnd){
 if(s.frontierEncounters!==1||s.frontierSites)return;
 const cities=[...s.rivals.flatMap(r=>r.cities),...(s.cityStates||[])],units=[...s.units,...s.rivals.flatMap(r=>r.units||[])],used=new Set(units.map(u=>u.tile));
 const eligible=geo.around(capital,6).filter(k=>geo.distance(capital,k)>=3&&!['water','mountain'].includes(map[k].terrain)&&!riverChannel(map[k])&&!map[k].resource&&!map[k].site&&!s.improvements[k]&&!used.has(k)&&cities.every(c=>geo.distance(c.tile,k)>=3));
 const sites=[],count=2+Math.floor(rnd(s.seed+17431)*3);
 for(let i=0;i<count;i++){
  const type=i===0?'frontier-wolves':i===1?'frontier-raider':'frontier-boar';
  const valid=eligible.filter(k=>sites.every(q=>geo.distance(q.tile,k)>=2));
  valid.sort((a,b)=>(i===0?geo.distance(capital,a)-geo.distance(capital,b):0)||rnd(s.seed+a*173+i*919)-rnd(s.seed+b*173+i*919)||a-b);
  if(!valid.length)break;
  const tile=valid[0];sites.push({id:s.nextId++,type,tile,hp:FRONTIER_TYPES[type].maxHP});
 }
 s.frontierSites=sites;
}
export function clearFrontier(s,u,target){
 if(target.hp!==0||target.cleared)return null;
 const d=frontierType(target),home=s.cities.find(c=>c.id===u.home)||s.cities[0];
 const food=home?d.food:0;
 s.gold+=d.gold;if(food)home.food+=food;
 target.cleared={turn:s.turn,by:s.factionName||'player',unit:u.id,gold:d.gold,food};
 return target.cleared;
}
