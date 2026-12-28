// The spectator runs the actual immutable campaign, not a canned story.
// No storage, timers, DOM or rendering in this module.
import {ATLAS_SCENES,projectChapters,PROJECT_CHAPTERS} from './atlas-scenes.js?v=52-golden-ages-20261227';
import * as G from './game-model.js?v=52-golden-ages-20261227';
import {planAutomation,DEFAULT_AUTO,knownReachable} from './automation.js?v=52-golden-ages-20261227';
export const WATCH_FOCI=['balanced','growth','industry','science','expansion','commerce','wonders','military'];
const settings=focus=>({...DEFAULT_AUTO,focus,research:true,production:true,scouts:true,builders:true,settlers:true,envoys:true,allowTrade:true,train:true,military:true,attack:true,patrol:true,heal:true,trainMilitary:true,horizon:8});
export function watchStart(engine,seed,{story=false,scenario=null}={}){
 const initial=G.newLanding(seed,scenario),landing=story?G.freeze({...initial,campaign:{...initial.campaign,rivalGrace:40}}):initial,map=G.makeMap(seed,landing.arrival.region),settler=landing.units.find(u=>u.type==='settler');
 const out=G.transition(engine,landing,map,{type:'settle',unit:settler.id});if(out.error)throw Error(out.error);
 return {state:out.state,map,events:collectWatchEvents(landing,out.state,map,[])}
}
function heroOrder(engine,s,map,focus){
 const hero=s.units.find(u=>u.type==='traveler');if(!hero?.mp)return null;
 const routes=G.expeditionOptions(s,map);
 if(routes.length){
  let best=null,score=-Infinity;
  for(const g of routes)for(let i=0;i<g.world.choices.length;i++){
   const p=g.world.choices[i];if(G.health(hero)<=p.hp+20)continue;
   const value=engine.runPolicy('expedition-value',[p.science,p.gold,p.hp,p.legacy||'',focus]);
   if(value>score){score=value;best={type:'expedition',tile:g.tile,choice:i,unit:hero.id}}
  }
  if(best)return best
 }
 const seek=G.heroJourneyOrder(engine,s,map);if(seek)return seek;
 // Bring Atlas toward a known awakened but unvisited gate, or reveal more land.
 const shown=new Set(s.explored),claimed=new Set((s.expeditions||[]).map(e=>e.world)),targets=G.knownGates(s,map).filter(g=>g.attuned&&!claimed.has(G.dimensionFor(s,g.tile)?.id));
 const reachable=knownReachable(engine,s,map,hero);
 if(targets.length&&G.travelerStatus(s).charge>0){
  const plan=G.travelPlan(engine,s,map,hero.tile,{knownOnly:true});
  const candidates=targets.flatMap(g=>G.around(g.tile,1).filter(k=>plan.dist.has(k)&&k!==hero.tile).map(k=>({tile:k,cost:plan.dist.get(k)}))).sort((a,b)=>a.cost-b.cost||a.tile-b.tile);
  for(const c of candidates){const route=plan.route(c.tile),step=route?.filter(k=>reachable.has(k)).at(-1);if(step!==undefined)return {type:'move',unit:hero.id,tile:step,knownOnly:true}}
 }
 const ranked=[...reachable].map(([tile,cost])=>({tile,score:engine.runPolicy('scout-priority',[G.around(tile,2).filter(k=>!shown.has(k)).length,cost,!!map[tile].site])})).filter(q=>q.score>0).sort((a,b)=>b.score-a.score||a.tile-b.tile);
 return ranked.length?{type:'move',unit:hero.id,tile:ranked[0].tile,knownOnly:true}:null
}
export function watchStep(engine,initial,map,focus='balanced'){
 if(initial.victory)return {state:initial,events:[],motions:[],rivalMotions:[],battles:[]};
 const style=WATCH_FOCI.includes(focus)?focus:'balanced',motions=[],battles=[];let s=initial;
 for(let n=0;n<3;n++){const order=heroOrder(engine,s,map,style);if(!order)break;const r=G.transition(engine,s,map,order);if(r.error||r.state===s)break;s=r.state;if(r.motion)motions.push(r.motion);if(r.battle)battles.push(r.battle)}
 const plan=planAutomation(engine,s,map,settings(style),new Set(),{},96);
 s=plan.state;motions.push(...plan.motions);battles.push(...plan.battles);
 // The spectator also makes diplomatic choices instead of fighting forever.
 // This is independent of the player's manual campaign and settings.
 if(style!=='military')for(let j=0;j<s.rivals.length;j++){
  const offer=G.armisticeOffer(engine,s,s.rivals[j]);
  if(offer?.ready&&offer.duration>=8&&(offer.cost===0||offer.cost<=20&&s.gold>=offer.cost+30)){
   const peace=G.transition(engine,s,map,{type:'peace',rival:j});if(!peace.error)s=peace.state;
  }
 }
 const result=G.transition(engine,s,map,{type:'turn'});if(result.error)throw Error(result.error);if(result.battles)battles.push(...result.battles);
 return {state:result.state,events:collectWatchEvents(initial,result.state,map,battles),motions,rivalMotions:result.rivalMotions||[],battles}
}
const names=s=>new Map(s.cities.map(c=>[c.id,c]));
export function collectWatchEvents(before,after,map,battles=[]){
 const events=[],add=(kind,title,detail,tile,priority,extra={})=>events.push({kind,title,detail,tile,priority,turn:after.turn,...extra});
 const oldCities=names(before),capital=G.originTile(after);
 if(after.victory&&!before.victory)add('legacy',after.victory,'The journey reaches a defining moment.',capital,100);
 const oldAge=G.goldenAgeStatus(before),nextAge=G.goldenAgeStatus(after);
 if(!oldAge.remaining&&nextAge.remaining){const milestone=nextAge.earned.filter(q=>q.turn!==null&&!oldAge.known.includes(q.id)).map(q=>G.GOLDEN_MILESTONES[q.id]).join(' · ');add('golden-age','A golden age begins',milestone+' · '+nextAge.remaining+' turns of enhanced production and science.',capital,92)}
 for(const c of after.cities)if(!oldCities.has(c.id))add('foundation',c.name+' founded',after.cities.length+' cities in the civilization.',c.tile,90);
 for(const e of after.expeditions||[])if(!(before.expeditions||[]).some(p=>p.world===e.world)){
  const world=G.DIMENSIONS.find(w=>w.id===e.world);if(world)add('dimension',world.name,e.artifact+' recovered by Atlas.'+(world.choices[e.choice]?.legacy?' '+G.LEGACY_LABELS[world.choices[e.choice].legacy]+' each turn in the capital.':''),e.tile,94,{world:e.world})
 }
 for(const gate of after.attunedGates||[])if(!(before.attunedGates||[]).includes(gate))add('gate','An ancient gate awakens','Atlas has opened a doorway beyond history.',gate,87)
 for(const t of after.techs)if(!before.techs.includes(t)){const tech=G.TECHS.find(x=>x.id===t);if(tech)add('research',tech.name+' discovered',tech.desc,capital,74,{tech:t})}
 const previousChapters=new Set(projectChapters(before).map(q=>q.key));
 for(const chapter of projectChapters(after))if(!previousChapters.has(chapter.key)&&chapter.turn===after.turn){
  const art=ATLAS_SCENES[chapter.key];add('chapter',art.title,chapter.city+' · '+art.caption,chapter.tile,['gardens','pyramid'].includes(chapter.key)?91:88,{chapter:chapter.key})
 }
 for(const c of after.cities){const old=oldCities.get(c.id);for(const b of c.buildings)if(!old?.buildings.includes(b)&&G.PROJECTS[b]?.type==='megaproject'&&!PROJECT_CHAPTERS[b])add('wonder',G.PROJECTS[b].name+' completed',c.name+' · '+G.PROJECTS[b].desc,c.tile,88,{wonder:b})}
 for(let j=0;j<after.rivals.length;j++){
  const r=after.rivals[j],old=before.rivals[j];if(!old)continue;
  const oldWonders=new Set([before.cities,...before.rivals.map(q=>q.cities)].flatMap(cs=>cs.flatMap(c=>c.buildings||[])));
  for(const c of r.cities)for(const k of c.buildings||[])if(G.PROJECTS[k]?.worldWonder&&!oldWonders.has(k))add('rival',r.name+' completes '+G.PROJECTS[k].name,'One world wonder · no other civilization can build it now.',c.tile,89,{leader:r.leaderId});
  if(r.treaty&&(!old.treaty||G.treatyKind(r)!==G.treatyKind(old)))add('trade',G.TREATY_TYPES[G.treatyKind(r)].name+' with '+r.name,G.TREATY_TYPES[G.treatyKind(r)].description,r.cities[0]?.tile??capital,81,{leader:r.leaderId})
  if(!r.war&&old.war&&!r.defeated)add('peace','Armistice with '+r.name,'Both sides have agreed to 15 turns of peace.',r.cities[0]?.tile??capital,85,{leader:r.leaderId});
  if(r.war&&!old.war)add('rival',r.name+' declares war','The two civilizations are now at war.',r.cities[0]?.tile??capital,85,{leader:r.leaderId})
  if(r.cities.length>old.cities.length){const c=r.cities.find(c=>!old.cities.some(o=>o.id===c.id));if(c)add('rival',r.name+' expands',c.name+' · '+r.cities.length+' cities.',c.tile,68,{leader:r.leaderId})}
 }
 if(battles.length){const b=battles.at(-1);add('battle','Clash of civilizations',b.damage+' damage · '+b.counter+' counterattack.',b.to,79)}
 if(!events.length&&after.turn%3===0)add('survey','The world at turn '+after.turn,after.cities.length+' cities · '+after.techs.length+' discoveries · '+after.score+' prestige.',capital,30)
 return events.sort((a,b)=>b.priority-a.priority||a.tile-b.tile||a.title.localeCompare(b.title)).slice(0,2)
}
// Render-only composition data: these combinations are derived, never random claims.
export function sceneRecipe(event,state){
 const regional=G.ARRIVAL_STORIES[state.arrival?.region]?.art??0,variant=['peace','golden-age'].includes(event.kind)?3:event.kind==='chapter'&&['gardens','pyramid'].includes(event.chapter)?3:event.kind==='chapter'&&event.chapter==='library'?2:(state.seed+event.turn+event.tile)%3;
 const art=event.kind==='dimension'?G.dimensionImage(G.DIMENSIONS.find(w=>w.id===event.world)):
 ['rival','battle','survey'].includes(event.kind)?{file:'arrival-landscapes-v24.webp',index:regional,cols:2,rows:3}:null;
 return {art,variant,leader:event.leader||null,atlas:event.kind==='chapter'?event.chapter:event.kind==='dimension'?'gate':(['rival','battle','survey'].includes(event.kind)?null:event.kind),mapTile:event.tile}
}
