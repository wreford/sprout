import {urbanSitesEnabled,firstBuildingDeeds} from './urban-sites.js';
import {unityText} from './cohesion-view.js';
// Errands: what a journey leaves to do at home. One for each ordinary choice in
// expedition-worlds.js. It is shown before the choice, counts by itself through ordinary
// play, never runs out and pays once. Nothing is asked twice and nothing is lost by waiting.
// The record sits in its own expedition, so older saves need no change:
//   expeditions[i].boon.errand = {kind,need,done,pays,amount,turn?,seen?}
const adj=n=>n===1?'':'s';
// `text` says what to do. `deed` reads how much was done between two snapshots, `spot` marks
// the places where Atlas must stop, and `room` says how much of it this world still holds.
export const ERRANDS=Object.freeze({
 heights:{text:n=>'stop Atlas on '+n+' hills or slopes',spot:(F,s,map,k)=>map[k].terrain==='hill'||F.adjacent(k).some(q=>map[q].terrain==='mountain')},
 shores:{text:n=>'stop Atlas on '+n+' coast hexes',spot:(F,s,map,k)=>map[k].terrain!=='water'&&F.adjacent(k).some(q=>map[q].terrain==='water')},
 chart:{text:n=>'chart '+n+' new hexes',deed:(F,old,s)=>s.explored.length-old.explored.length,room:(F,s)=>F.hexes-(s.explored||[]).length},
 farm:{text:n=>'build '+n+' farm'+adj(n),deed:(F,old,s,map,a)=>{if(a.type==='improve')return +(s.improvements[old.units.find(u=>u.id===a.unit)?.tile]==='farm');const tile=old.units.find(u=>u.type==='traveler')?.tile;return +(a.type==='gear-use'&&!old.improvements[tile]&&s.improvements[tile]==='farm')}},
 build:{text:n=>'finish '+n+' building'+adj(n),deed:(F,old,s,map,a)=>{if(a.type!=='turn'&&a.type!=='buy-buildings')return 0;const was=new Map(old.cities.map(c=>[c.id,c]));return s.cities.reduce((n,c)=>n+(was.has(c.id)?urbanSitesEnabled(s)?firstBuildingDeeds(was.get(c.id),c):Math.max(0,c.buildings.length-was.get(c.id).buildings.length):0),0)}},
 sign:{text:n=>n===1?'sign a new treaty':'sign '+n+' new treaties',deed:(F,old,s)=>s.rivals.filter((r,j)=>F.treaty(r)&&!F.treaty(old.rivals[j])).length,room:(F,s)=>(s.rivals||[]).filter(r=>!r.defeated&&!r.unavailable&&!F.treaty(r)).length},
 vigil:{text:n=>'keep anyone beside this gate for '+n+' turns',deed:(F,old,s,map,a,e)=>+(a.type==='turn'&&s.units.some(u=>F.distance(u.tile,e.tile)<=1))},
 roam:{text:n=>'take Atlas '+n+' hexes away from this gate',reach:(F,s,map,k,e)=>F.distance(k,e.tile)}
});
const NAMES={food:'capital food',production:'capital production',gold:'gold',science:'science',charge:'relic charge',cohesion:'cohesion'};
export const errandReward=q=>'+'+q.amount+' '+NAMES[q.pays]+(q.pays==='charge'?adj(q.amount):'');
// One line for every screen: the choice, the journal, Watch and the history.
// Save files retain their historical receipt text and the errand field.
export const questLogText=text=>unityText(String(text??'').replace(/^Errand done(?= ·|$)/,'Quest completed'));
export function errandText(q,past=false){
 if(!q||!ERRANDS[q.kind])return '';const what=ERRANDS[q.kind].text(q.need),pay=unityText(errandReward(q));
 return q.turn!==undefined?'Quest completed on turn '+q.turn+': '+pay:'Quest'+(past?' '+q.done+'/'+q.need:'')+': '+what+' for '+pay
}
// The errand a choice would leave, cut down to what the world still holds. When nothing of it
// is left, as with a chart that is already whole, the choice's spare errand takes its place.
export function errandOffer(engine,F,s,pick,scale){
 for(const errand of [pick?.errand,pick?.spare]){
  if(!errand)continue;const [kind,count,pays,amount]=errand,room=ERRANDS[kind].room,need=room?Math.min(count,room(F,s)):count;if(need<1)continue;
  return {kind,need,done:0,pays,amount:pays==='charge'?amount:engine.runPolicy('errand-pay',[amount,scale])}
 }
 return null
}
export const openErrands=s=>(s.expeditions||[]).filter(e=>e.boon?.errand&&e.boon.errand.turn===undefined);
// Called on the draft after a real order. pay(q) gives the reward, tell(text) logs it.
export function advanceErrands(F,old,s,map,action,{pay,tell,name}){
 if(!openErrands(s).length)return;
 const hero=s.units.find(u=>u.type==='traveler'),stood=old.units.find(u=>u.id===hero?.id)?.tile,before=new Set((old.expeditions||[]).map(e=>e.world));
 s.expeditions=s.expeditions.map(e=>{
  const q=e.boon?.errand;if(!q||q.turn!==undefined||!before.has(e.world))return e;
  const rule=ERRANDS[q.kind];if(!rule)return e;let done=q.done,need=q.need,seen=q.seen;
  if(rule.spot){if(hero&&hero.tile!==stood&&!seen?.includes(hero.tile)&&rule.spot(F,s,map,hero.tile)){seen=[...(seen||[]),hero.tile];done++}}
  else if(rule.reach){if(hero)done=Math.max(done,rule.reach(F,s,map,hero.tile,e))}
  else done+=Math.max(0,rule.deed(F,old,s,map,action,e));
  // What the world can no longer give is not asked for, and the rest counts as done.
  if(rule.room&&done<need)need=Math.min(need,done+rule.room(F,s));
  done=Math.min(done,need);if(done===q.done&&need===q.need)return e;
  const next={...q,need,done,...(seen?{seen}:{})};
  if(done>=need){next.turn=s.turn;delete next.seen;pay(next);tell('Errand done · '+name(e.world)+' · '+errandReward(next)+'.')}
  return {...e,boon:{...e.boon,errand:next}}
 })
}
