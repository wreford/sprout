import {firstHourRaiderTile} from './first-hour.js';
import {riverChannel} from './rivers.js';
import {closingGatePlan,initializeClosingGate,closingGateEnabled} from './closing-gate.js';
// Small, finite territorial encounters. They are not civilizations, never
// take a turn, and never respawn. A defeat receipt survives every snapshot.
export const FRONTIER_TYPES=Object.freeze({
 'frontier-wolves':Object.freeze({name:'Wolf pack',file:'frontier-wolves-v190.webp',maxHP:30,attack:17,defense:6,range:1,gold:8,food:4,marker:'W',bounds:[36,70,440,335]}),
 'frontier-boar':Object.freeze({name:'Wild boar',file:'frontier-boar-v190.webp',maxHP:40,attack:24,defense:12,range:1,gold:4,food:8,marker:'B',bounds:[39,36,433,369]}),
 'frontier-raider':Object.freeze({name:'Raider camp',file:'frontier-raider-v190.webp',maxHP:60,attack:34,defense:19,range:1,gold:16,food:0,marker:'R',bounds:[69,34,373,371]})
});
const GATE_RAIDERS=Object.freeze({...FRONTIER_TYPES['frontier-raider'],name:'Gate raiders'});
const VAULT_BOAR=Object.freeze({...FRONTIER_TYPES['frontier-boar'],name:'Vault boar'});
export const frontierType=u=>u?.type==='frontier-raider'&&u.closingGateGuardian===1?GATE_RAIDERS:u?.type==='frontier-boar'&&u.vaultGuardian===1?VAULT_BOAR:Object.hasOwn(FRONTIER_TYPES,u?.type)?FRONTIER_TYPES[u.type]:null;
export const frontierLiving=s=>s.frontierEncounters===1?(s.frontierSites||[]).filter(u=>u.hp>0):[];
export const frontierVisible=(s,seen=null)=>{const sites=frontierLiving(s);if(!sites.length)return sites;return sites.filter(u=>seen?seen.has(u.tile):s.explored.includes(u.tile))};
export const frontierTarget=u=>({...u,kind:'hostile',rival:-1});
export function seedFrontier(s,map,geo,capital,rnd){
 if(s.frontierEncounters!==1||s.frontierSites)return;
 const cities=[...s.rivals.flatMap(r=>r.cities),...(s.cityStates||[])],units=[...s.units,...s.rivals.flatMap(r=>r.units||[])],used=new Set(units.map(u=>u.tile));
 const eligible=geo.around(capital,6).filter(k=>geo.distance(capital,k)>=3&&!['water','mountain'].includes(map[k].terrain)&&!riverChannel(map[k])&&!map[k].resource&&!map[k].site&&!map[k].ruin&&!s.improvements[k]&&!used.has(k)&&cities.every(c=>geo.distance(c.tile,k)>=3));
 const stories=s.frontierStories===1,sites=[],count=stories?3+Math.floor(rnd(s.seed+17431)*2):2+Math.floor(rnd(s.seed+17431)*3);
 const plan=closingGatePlan(s,map,geo,capital,eligible,rnd);
 if(plan){const guard={id:s.nextId++,type:'frontier-raider',tile:plan.camp,hp:FRONTIER_TYPES['frontier-raider'].maxHP,closingGateGuardian:1};sites.push(guard);initializeClosingGate(s,plan,guard,s.cities.find(c=>c.tile===capital));}
 else if(closingGateEnabled(s))initializeClosingGate(s,null,null,s.cities.find(c=>c.tile===capital));
 for(let i=0;i<count;i++){
  if(plan&&i===1)continue;
  const type=i===0?'frontier-wolves':i===1?'frontier-raider':'frontier-boar';
  const valid=eligible.filter(k=>sites.every(q=>geo.distance(q.tile,k)>=2));
  valid.sort((a,b)=>(i===0?geo.distance(capital,a)-geo.distance(capital,b):0)||rnd(s.seed+a*173+i*919)-rnd(s.seed+b*173+i*919)||a-b);
  if(!valid.length)break;
  const tile=i===1?(firstHourRaiderTile(s,map,geo,capital,valid)??valid[0]):valid[0];sites.push({id:s.nextId++,type,tile,hp:FRONTIER_TYPES[type].maxHP});
 }
 // A fresh story world gets a finite, sparse set of further opportunities.
 // No spawn checks on movement or each turn: all sites are part of the real
 // seeded geography from founding onward. The older marker stays exact.
 if(stories){
  const cap=geo.n<=285?6:geo.n<=1280?12:geo.n<=2880?18:24;
  const dry=k=>!['water','mountain'].includes(map[k].terrain)&&!riverChannel(map[k]);
  const remote=map.map(t=>t.i).filter(k=>geo.distance(capital,k)>=7&&dry(k)&&!map[k].resource&&!map[k].site&&!map[k].ruin&&!s.improvements[k]&&!used.has(k)&&cities.every(c=>geo.distance(c.tile,k)>=3)&&geo.adjacent(k).filter(dry).length>=2)
   .sort((a,b)=>rnd(s.seed+a*9151+5227)-rnd(s.seed+b*9151+5227)||a-b);
  const kinds=['frontier-wolves','frontier-boar','frontier-raider'];
  for(const tile of remote){
   if(sites.length>=cap)break;
   if(sites.some(q=>geo.distance(q.tile,tile)<(geo.n<=285?3:5)))continue;
   const type=kinds[Math.floor(rnd(s.seed+tile*719+3863)*kinds.length)];
   sites.push({id:s.nextId++,type,tile,hp:FRONTIER_TYPES[type].maxHP});
  }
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
